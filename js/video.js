/* video.js: Video archive grid + modal player (MP4 / HLS) */
(async () => {
    const grid = $('#video-grid');
    if (!grid) return;
    const vids = await loadData('videos');
    const cats = ['ທັງໝົດ', ...new Set(vids.map(v => v.category))];
    const draw = c => { grid.innerHTML = vids.filter(v => c === cats[0] || v.category === c).map(v => `<a class="card" href="#" data-id="${v.id}"><div class="vthumb">${img(v.thumb, v.title)}</div><div class="cb"><span class="tag">${esc(v.category)}</span><h3>${esc(v.title)}</h3><small>${fmtDate(v.date)}</small></div></a>`).join(''); };
    const f = $('#video-filters');
    f.innerHTML = cats.map((c, i) => `<button class="chip${i ? '' : ' on'}">${esc(c)}</button>`).join('');
    f.onclick = e => { if (!e.target.matches('.chip')) return; $$('.chip', f).forEach(x => x.classList.toggle('on', x === e.target)); draw(e.target.textContent); };
    draw(cats[0]);
    const m = $('#vmodal'), box = $('.mbox', m);
    const close = () => { m.hidden = true; box.innerHTML = ''; };
    $('.mclose', m).onclick = close;
    m.onclick = e => { if (e.target === m) close(); };
    grid.onclick = e => {
        const a = e.target.closest('[data-id]'); if (!a) return; e.preventDefault();
        const v = vids.find(x => x.id == a.dataset.id);
        box.innerHTML = '<video controls autoplay playsinline></video>';
        const el = $('video', box);
        if (/\.m3u8/i.test(v.src) && !el.canPlayType('application/vnd.apple.mpegurl') && window.Hls && Hls.isSupported()) { const h = new Hls(); h.loadSource(v.src); h.attachMedia(el); } else el.src = v.src;
        m.hidden = false;
    };
})();
