# Run on the MediaMTX Windows PC while vMix publishes mystream.
[CmdletBinding()]
param([string]$InputUrl = 'rtsp://127.0.0.1:8554/mystream', [int]$Port = 8895)

$ErrorActionPreference = 'Stop'
$ffmpeg = (Get-Command ffmpeg.exe -ErrorAction Stop).Source
$caddy = (Get-Command caddy.exe -ErrorAction Stop).Source
$tunnel = (Get-Command cloudflared.exe -ErrorAction Stop).Source
$session = Join-Path $env:TEMP ('VTE9-HLS-' + [guid]::NewGuid().ToString('N'))
$media = Join-Path $session 'media'
New-Item -ItemType Directory -Path $media -Force | Out-Null
$httpConfig = Join-Path $session 'Caddyfile'
@"
{
    admin off
    auto_https off
}
http://:$Port {
    bind 127.0.0.1
    header Access-Control-Allow-Origin "*"
    header Cache-Control "no-store"
    file_server
}
"@ | Set-Content -Encoding ascii $httpConfig

$heights = @(1080, 720, 480, 360)
$rates = @(4200, 1800, 900, 480)
$encode = @('-hide_banner','-nostdin','-loglevel','warning','-rtsp_transport','tcp','-i',$InputUrl)
$variants = @()
for ($i = 0; $i -lt $heights.Count; $i++) {
    $encode += @('-map','0:v:0','-map','0:a:0',"-filter:v:$i","fps=25,scale=-2:$($heights[$i]),setsar=1",
        "-b:v:$i","$($rates[$i])k","-maxrate:v:$i","$($rates[$i])k","-bufsize:v:$i","$(2 * $rates[$i])k")
    $variants += "v:$i,a:$i"
}
$encode += @('-c:v','libx264','-preset','veryfast','-pix_fmt','yuv420p','-g','50','-keyint_min','50','-sc_threshold','0','-flags','+cgop',
    '-c:a','aac','-b:a','96k','-ar','48000','-ac','2','-f','hls','-hls_time','2','-hls_list_size','8',
    '-hls_flags','independent_segments+delete_segments+temp_file','-master_pl_name','master.m3u8',
    '-var_stream_map',($variants -join ' '),'-hls_segment_filename','segment_%v_%09d.ts','stream_%v.m3u8')
# Windows PowerShell Start-Process joins its arguments into one command line.
function Join-Arguments([string[]]$Items) {
    foreach ($item in $Items) {
        if ($item.Contains('"')) { throw 'Unexpected quote in process argument.' }
    }
    return (($Items | ForEach-Object { '"' + $_ + '"' }) -join ' ')
}
$server = $null
$encoder = $null
try {
    $server = Start-Process $caddy -ArgumentList (Join-Arguments @('run','--config',$httpConfig,'--adapter','caddyfile')) -WorkingDirectory $media -WindowStyle Hidden -PassThru -RedirectStandardError (Join-Path $session 'server.log')
    $encoder = Start-Process $ffmpeg -ArgumentList (Join-Arguments $encode) -WorkingDirectory $media -WindowStyle Hidden -PassThru -RedirectStandardError (Join-Path $session 'encoder.log')
    $origin = "http://127.0.0.1:$Port"
    $ready = $false
    for ($attempt = 0; $attempt -lt 90; $attempt++) {
        Start-Sleep 1
        if ($encoder.HasExited -or $server.HasExited) { throw "Encoder or HTTP server stopped. Logs: $session" }
        if (!(Test-Path (Join-Path $media 'master.m3u8'))) { continue }
        $master = (Invoke-WebRequest "$origin/master.m3u8" -UseBasicParsing).Content
        if ($master -is [byte[]]) { $master = [Text.Encoding]::UTF8.GetString($master) }
        $missing = @($heights | Where-Object { $master -notmatch "RESOLUTION=\d+x$($_)(?!\d)" })
        if (!$missing.Count) {
            foreach ($i in 0..3) {
                $variant = Get-Content (Join-Path $media "stream_$i.m3u8")
                $segment = $variant | Where-Object { $_ -match '^segment_\d+_\d+\.ts$' } | Select-Object -Last 1
                if (!$segment -or !(Test-Path (Join-Path $media $segment))) { throw "Missing segment for variant $i" }
            }
            $ready = $true
            break
        }
    }
    if (!$ready) { throw "Four qualities were not ready within 90 seconds. Logs: $session" }
    Write-Host "Local HLS ready: $origin/master.m3u8"
    Write-Host 'Append /master.m3u8 to the HTTPS URL printed below. Keep this window open.'
    & $tunnel tunnel --url $origin
} finally {
    foreach ($child in @($encoder,$server)) {
        if ($child -and !$child.HasExited) { $child.Kill(); $child.WaitForExit() }
    }
}
