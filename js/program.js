/* program.js: Load Programs, Render Schedule */
(async () => {
    const box = $('#schedule');
    if (!box) return;
    const all = (await loadData('programs')).sort((a, b) => a.time.localeCompare(b.time));
    const lim = +box.dataset.limit || 0;
    let type = box.dataset.type || 'ALL';
    const draw = () => {
        let l = all.filter(p => type === 'ALL' || p.type === type);
        const cur = [...l].reverse().find(p => p.time <= nowHM()) || l[l.length - 1];
        if (lim) { const i = Math.max(l.indexOf(cur), 0); l = l.slice(i, i + lim); }
        box.innerHTML = l.map(p => `<div class="row${p === cur ? ' now' : ''}"><time>${p.time}</time>
          <div><b>${esc(p.title)}</b><small>${esc(p.description)}${p.host ? ' · ' + esc(p.host) : ''}</small></div>
          <span class="tag ${p.type}">${p.type}</span>${p === cur ? '<span class="live-badge"><i></i>NOW</span>' : ''}</div>`).join('');
    };
    const tabs = $('#sched-tabs');
    if (tabs) tabs.onclick = e => { if (!e.target.matches('.chip')) return; $$('.chip', tabs).forEach(x => x.classList.toggle('on', x === e.target)); type = e.target.dataset.t; draw(); };
    draw(); setInterval(draw, 60000);
})();
