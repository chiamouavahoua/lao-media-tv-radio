/* radio-player.js: Radio Player, Play/Pause, Volume, Now Playing */
function initRadio(box) {
    box.innerHTML = `<div class="card-box radio">
      <div class="box-head"><span>🎙 RADIO LIVE</span><span class="live-badge"><i></i>ON AIR</span></div>
      <h3>${esc(CONFIG.STATION_NAME)} RADIO</h3>
      <div class="rctrl"><button class="pp" aria-label="Play/Pause">▶</button>
        <div class="rbar"><span class="eq"><i></i><i></i><i></i><i></i></span><span>LIVE</span></div>
        <span>🔊</span><input type="range" class="vol" min="0" max="1" step="0.05" value="1" aria-label="Volume"></div>
      <div class="perr" hidden>⚠️ Radio Stream Offline ກະລຸນາລໍຖ້າ...</div>
      <div class="np-box"><small>NOW PLAYING</small><div class="np">-</div><small class="host"></small></div></div>`;
    const a = new Audio(), url = CONFIG.radioUrl(), card = $('.card-box', box), pp = $('.pp', box);
    a.preload = 'none';
    let loaded = false, hls;
    const fail = () => { $('.perr', box).hidden = false; card.classList.remove('playing'); pp.textContent = '▶'; };
    const invalid = !url || url.startsWith('YOUR_');
    function load() {
        loaded = true; $('.perr', box).hidden = true;
        if (/\.m3u8/i.test(url) && !a.canPlayType('application/vnd.apple.mpegurl') && window.Hls && Hls.isSupported()) { hls = new Hls(); hls.loadSource(url); hls.attachMedia(a); }
        else a.src = url;
    }
    pp.onclick = () => {
        if (invalid) return fail();
        if (!loaded) load();
        a.paused ? a.play().catch(fail) : a.pause();
    };
    a.onplaying = () => { card.classList.add('playing'); pp.textContent = '⏸'; };
    a.onpause = () => { card.classList.remove('playing'); pp.textContent = '▶'; };
    a.onerror = () => { loaded = false; fail(); };
    $('.vol', box).oninput = e => a.volume = e.target.value;
    if (invalid) $('.perr', box).hidden = false;

    async function nowPlaying() {
        let t, h;
        if (CONFIG.NOWPLAYING_URL) { try { const d = await (await fetch(CONFIG.NOWPLAYING_URL, {cache:'no-store'})).json(); t = d.title; h = d.host; } catch (e) {} }
        if (!t) { const p = await getNowProgram('Radio'); if (p) { t = p.title; h = p.host; } }
        $('.np', box).textContent = t || CONFIG.STATION_NAME;
        $('.host', box).textContent = h ? 'ຜູ້ຈັດ: ' + h : '';
    }
    nowPlaying(); setInterval(nowPlaying, 30000);
}
$$('[data-radio]').forEach(initRadio);
