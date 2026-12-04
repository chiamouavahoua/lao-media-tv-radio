/* tv-player.js: TV Player, HLS, Play/Pause, Volume, Fullscreen */
function initTV(box) {
    box.innerHTML = `<div class="card-box">
      <div class="box-head"><span class="live-badge"><i></i>LIVE TV</span><span class="mu">${esc(CONFIG.STATION_NAME)} TV</span></div>
      <div class="player"><video playsinline preload="none"></video><div class="spin" hidden></div>
        <div class="perr" hidden>⚠️ TV Stream Offline<small>ກະລຸນາລໍຖ້າ...</small></div>
        <button class="big-play" aria-label="Play">▶</button>
        <div class="ctrl"><button class="pp" aria-label="Play/Pause">▶</button><span class="live-badge"><i></i>LIVE</span>
          <input type="range" class="vol" min="0" max="1" step="0.05" value="1" aria-label="Volume"><button class="fs" aria-label="Fullscreen">⛶</button></div></div>
      <label class="tv-quality-row">ຄຸນນະພາບ <select class="tv-quality" aria-label="ຄຸນນະພາບວິດີໂອ" title="ຄຸນນະພາບວິດີໂອ" disabled><option value="-1">Auto</option></select></label>
      <div class="now"><span class="live-badge"><i></i>LIVE</span> ລາຍການ: <b class="np">-</b></div></div>`;
    const v = $('video', box), url = CONFIG.tvUrl(), pl = $('.player', box);
    const show = (s, f) => { const element = $(s, box); if (element) element.hidden = !f; };
    const quality = $('.tv-quality', box);
    let hls, loaded = false;
    function updateQualities() {
        const levels = hls.levels.map((level, index) => ({ level, index }));
        levels.sort((a, b) => b.level.height - a.level.height || b.level.bitrate - a.level.bitrate);
        const selected = hls.manualLevel;
        quality.replaceChildren(new Option('Auto', '-1'));
        for (const { level, index } of levels) {
            const bitrate = Math.round(level.bitrate / 1000) + ' kbps';
            let label = level.height ? level.height + 'p' : bitrate;
            if (level.height && levels.some(entry => entry.index !== index && entry.level.height === level.height)) {
                label += ' · ' + bitrate;
            }
            quality.add(new Option(label, String(index)));
        }
        quality.value = levels.some(entry => entry.index === selected) ? String(selected) : '-1';
        quality.disabled = levels.length === 0;
    }
    quality.onchange = () => {
        if (hls) hls.nextLevel = Number(quality.value);
    };
    v.onloadedmetadata = () => {
        if (!hls && v.videoHeight) quality.options[0].text = 'Auto · ' + v.videoHeight + 'p';
    };
    let embedded = false;
    const tunnelPlaylist = /^https:\/\/[^/]+\.trycloudflare\.com\/.+\/index\.m3u8$/i.test(url);
    const fail = () => {
        if (embedded) return;
        if (tunnelPlaylist) {
            embedded = true;
            if (hls) hls.destroy();
            hls = null;
            quality.replaceChildren(new Option('Auto · MediaMTX', '-1'));
            quality.disabled = true;
            v.pause();

            const frame = document.createElement('iframe');
            frame.src = url.replace(/\/index\.m3u8$/i, '');
            frame.title = `${CONFIG.STATION_NAME} TV Live`;
            frame.allow = 'autoplay; fullscreen';
            frame.allowFullscreen = true;
            frame.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;border:0';
            pl.replaceChildren(frame);
            return;
        }
        show('.spin', false);
        show('.perr', true);
        show('.big-play', true);
    };
    const invalid = !url || url.startsWith('YOUR_');
    function load() {
        loaded = true; show('.perr', false); show('.spin', true);
        if (!/\.m3u8/i.test(url)) { v.src = url; return; }
        if (window.Hls && Hls.isSupported()) {
            hls = new Hls({ lowLatencyMode: false, liveSyncDurationCount: 4 });
            hls.on(Hls.Events.MANIFEST_PARSED, () => {
                updateQualities();
                playVideo();
            });
            hls.on(Hls.Events.LEVELS_UPDATED, updateQualities);
            hls.loadSource(url);
            hls.attachMedia(v);
            hls.on(Hls.Events.ERROR, (e, d) => { if (d.fatal) { hls.destroy(); hls = null; loaded = false; fail(); } });
        } else if (v.canPlayType('application/vnd.apple.mpegurl')) v.src = url;
        else fail();
    }
    function playVideo() {
        v.play().catch(error => {
            if (error.name === 'NotAllowedError' || error.name === 'AbortError') {
                show('.spin', false);
                show('.big-play', true);
            } else fail();
        });
    }
    function toggle() {
        if (invalid) return fail();
        if (!loaded) {
            load();
            if (hls || embedded) return;
        }
        if (v.paused) playVideo();
        else v.pause();
    }
    v.onplaying = () => { if (embedded) return; show('.spin', false); show('.big-play', false); $('.pp', box).textContent = '⏸'; };
    v.onpause = () => { if (embedded) return; show('.big-play', true); $('.pp', box).textContent = '▶'; };
    v.onwaiting = () => show('.spin', true);
    v.oncanplay = () => show('.spin', false);
    v.onerror = fail;
    $('.pp', box).onclick = $('.big-play', box).onclick = v.onclick = toggle;
    $('.vol', box).oninput = e => v.volume = e.target.value;
    $('.fs', box).onclick = () => document.fullscreenElement ? document.exitFullscreen() : (pl.requestFullscreen ? pl.requestFullscreen() : v.webkitEnterFullscreen && v.webkitEnterFullscreen());
    if (invalid) show('.perr', true);
    const upd = () => getNowProgram('TV').then(p => $('.np', box).textContent = p ? p.title : '-');
    upd(); setInterval(upd, 60000);
}
$$('[data-tv]').forEach(initTV);
