/* tv-player.js: TV Player, HLS, Play/Pause, Volume, Fullscreen */
function initTV(box) {
    box.innerHTML = `<div class="card-box">
      <div class="box-head"><span class="live-badge"><i></i>LIVE TV</span><span class="mu">${esc(CONFIG.STATION_NAME)} TV</span></div>
      <div class="player"><video playsinline preload="none"></video><div class="spin" hidden></div>
        <div class="perr" hidden>⚠️ TV Stream Offline<small>ກະລຸນາລໍຖ້າ...</small></div>
        <button class="big-play" aria-label="Play">▶</button>
        <div class="ctrl"><button class="pp" aria-label="Play/Pause">▶</button><span class="live-badge"><i></i>LIVE</span>
          <input type="range" class="vol" min="0" max="1" step="0.05" value="1" aria-label="Volume"><button class="fs" aria-label="Fullscreen">⛶</button></div></div>
      <div class="now"><span class="live-badge"><i></i>LIVE</span> ລາຍການ: <b class="np">-</b></div></div>`;
    const v = $('video', box), url = CONFIG.tvUrl(), pl = $('.player', box);
    const show = (s, f) => { const element = $(s, box); if (element) element.hidden = !f; };
    let hls, loaded = false, retry;
    let embedded = false;
    const tunnelPlaylist = /^https:\/\/[^/]+\.trycloudflare\.com\/.+\/index\.m3u8$/i.test(url);
    const fail = () => {
        if (embedded) return;
        if (tunnelPlaylist) {
            embedded = true;
            if (hls) hls.destroy();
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
        if (v.canPlayType('application/vnd.apple.mpegurl')) v.src = url;           // native HLS
        else if (window.Hls && Hls.isSupported()) {                                  // hls.js
            hls = new Hls({ lowLatencyMode: false, liveSyncDurationCount: 4 });
            hls.loadSource(url);
            hls.attachMedia(v);
            hls.on(Hls.Events.ERROR, (e, d) => { if (d.fatal) { hls.destroy(); hls = null; loaded = false; fail(); } });
        } else fail();
    }
    function toggle() {
        if (invalid) return fail();
        if (!loaded) load();
        v.paused ? v.play().catch(fail) : v.pause();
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
