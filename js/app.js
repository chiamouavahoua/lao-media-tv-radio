/* app.js: Navigation, Mobile Menu, Clock, Date, Global UI + helpers */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const PLACEHOLDER = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="640" height="360"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#0a2a6b"/><stop offset="1" stop-color="#1e6bff"/></linearGradient></defs><rect width="640" height="360" fill="url(#g)"/><text x="320" y="190" font-size="34" fill="#fff" text-anchor="middle" font-family="sans-serif">LAO MEDIA</text></svg>');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const img = (src, alt) => `<img src="${esc(src)}" alt="${esc(alt)}" loading="lazy" onerror="this.onerror=null;this.src=PLACEHOLDER">`;
const TZ = 'Asia/Vientiane';
const fmtDate = d => new Date(d).toLocaleDateString('lo-LA-u-ca-gregory', {year:'numeric', month:'long', day:'numeric'});
const nowHM = () => new Date().toLocaleTimeString('en-GB', {timeZone: TZ, hour:'2-digit', minute:'2-digit'});

async function loadData(name) {
    try { const r = await fetch(`data/${name}.json`); if (!r.ok) throw 0; return await r.json(); }
    catch (e) { return (window.FALLBACK || {})[name] || []; }   // file:// fallback
}
async function getNowProgram(type) {
    const l = (await loadData('programs')).filter(p => !type || p.type === type).sort((a, b) => a.time.localeCompare(b.time));
    const n = nowHM();
    return [...l].reverse().find(p => p.time <= n) || l[l.length - 1];
}

(function () {
    const page = document.body.dataset.page;
    const nav = [['index.html','HOME','home'],['tv.html','TV','tv'],['radio.html','RADIO','radio'],['news.html','NEWS','news'],['program.html','PROGRAM','program'],['video.html','VIDEO','video'],['about.html','ABOUT','about'],['contact.html','CONTACT','contact']];
    const soc = `<a href="${CONFIG.FACEBOOK_URL}" target="_blank" rel="noopener">Facebook</a><a href="${CONFIG.YOUTUBE_URL}" target="_blank" rel="noopener">YouTube</a><a href="${CONFIG.TIKTOK_URL}" target="_blank" rel="noopener">TikTok</a>`;
    $('#app-header').innerHTML = `
    <div class="topbar"><div class="in"><span><span id="clock-date"></span> | <b id="clock-time"></b></span><span>${esc(CONFIG.STATION_NAME)} TV &amp; RADIO</span><span class="soc">${soc}</span></div></div>
    <header class="nav"><div class="in">
      <a class="brand" href="index.html"><img src="${CONFIG.LOGO}" alt="logo" onerror="this.style.display='none'"><span>${esc(CONFIG.STATION_NAME)}</span></a>
      <nav class="menu" id="menu">${nav.map(n => `<a href="${n[0]}" class="${n[2] === page ? 'active' : ''}">${n[1]}</a>`).join('')}</nav>
      <div class="right"><button class="theme" id="theme" aria-label="ປ່ຽນໂໝດສີ">🌓</button><button class="burger" id="burger" aria-label="ເມນູ">☰</button></div>
    </div></header>`;
    $('#app-footer').innerHTML = `<footer><div class="in">
      <div><h4>${esc(CONFIG.STATION_NAME)} TV &amp; RADIO</h4><p>ຊົມ TV ແລະ ຟັງ Radio ສົດ ພ້ອມຂ່າວສານທັນເຫດການ.</p></div>
      <div><h4>ເມນູ</h4><a href="about.html">ກ່ຽວກັບເຮົາ</a><a href="contact.html">ຕິດຕໍ່ເຮົາ</a><a href="program.html">ຕາຕະລາງລາຍການ</a></div>
      <div><h4>Social Media</h4>${soc}</div></div>
      <div class="copy">© ${new Date().getFullYear()} ${esc(CONFIG.STATION_NAME)} TV &amp; RADIO. All rights reserved.</div></footer>`;

    $('#burger').onclick = () => $('#menu').classList.toggle('open');
    const root = document.documentElement;
    try { root.dataset.theme = localStorage.getItem('theme') || 'dark'; } catch (e) { root.dataset.theme = 'dark'; }
    $('#theme').onclick = () => { root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark'; try { localStorage.setItem('theme', root.dataset.theme); } catch (e) {} };

    const tick = () => {
        const d = new Date();
        $('#clock-date').textContent = d.toLocaleDateString('lo-LA-u-ca-gregory', {timeZone: TZ, weekday:'long', year:'numeric', month:'long', day:'numeric'});
        $('#clock-time').textContent = d.toLocaleTimeString('en-GB', {timeZone: TZ});
    };
    tick(); setInterval(tick, 1000);

    $$('[data-cfg]').forEach(e => e.textContent = CONFIG[e.dataset.cfg]);
    $$('[data-href]').forEach(e => { e.href = CONFIG[e.dataset.href]; e.target = '_blank'; e.rel = 'noopener'; });
    const f = $('#contact-form');
    if (f) f.onsubmit = e => { e.preventDefault(); $('#cmsg').textContent = f.checkValidity() ? '✅ ຂອບໃຈ! ເຮົາໄດ້ຮັບຂໍ້ຄວາມຂອງທ່ານແລ້ວ (ແບບຟອມຕົວຢ່າງ V1.0)' : '⚠️ ກະລຸນາຕື່ມຂໍ້ມູນໃຫ້ຄົບ'; if (f.checkValidity()) f.reset(); };
})();
