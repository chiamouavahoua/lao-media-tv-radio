/* news.js: Load News, Render News, Filter Category, Article page */
const CATS = ['ຂ່າວລ່າສຸດ', 'ການເມືອງ', 'ເສດຖະກິດ', 'ສັງຄົມ', 'ກິລາ', 'ຕ່າງປະເທດ'];
const newsCard = n => `<a class="card" href="article.html?id=${n.id}">${img(n.image, n.title)}<div class="cb"><span class="tag">${esc(n.category)}</span><h3>${esc(n.title)}</h3><small>${fmtDate(n.date)}</small><span class="more">ອ່ານຕໍ່ →</span></div></a>`;

function renderArticle(news) {
    const id = new URLSearchParams(location.search).get('id');
    const n = news.find(x => x.id == id) || news[0];
    if (!n) return;
    document.title = n.title + ' | LAO MEDIA TV & RADIO';
    $('meta[property="og:title"]').content = n.title;
    $('meta[property="og:description"]').content = n.summary;
    $('meta[name="description"]').content = n.summary;
    const u = encodeURIComponent(location.href);
    $('#article').innerHTML = `<span class="tag">${esc(n.category)}</span><h1>${esc(n.title)}</h1>
      <p class="meta">📅 ${fmtDate(n.date)} &nbsp; ✍️ ${esc(n.author || 'LAO MEDIA')}</p>${img(n.image, n.title)}
      <div class="body">${n.content.split('\n').map(p => `<p>${esc(p)}</p>`).join('')}</div>
      <div class="share">ແບ່ງປັນ:
        <a target="_blank" rel="noopener" href="https://www.facebook.com/sharer/sharer.php?u=${u}">Facebook</a>
        <a target="_blank" rel="noopener" href="https://twitter.com/intent/tweet?url=${u}&text=${encodeURIComponent(n.title)}">X</a>
        <button class="chip" id="copy">ຄັດລອກລິ້ງ</button></div>`;
    $('#copy').onclick = e => { navigator.clipboard && navigator.clipboard.writeText(location.href); e.target.textContent = '✅ ຄັດລອກແລ້ວ'; };
    const rest = news.filter(x => x.id != n.id);
    $('#news-grid').innerHTML = [...rest.filter(x => x.category === n.category), ...rest.filter(x => x.category !== n.category)].slice(0, 3).map(newsCard).join('');
}

(async () => {
    const grid = $('#news-grid');
    if (!grid) return;
    const news = (await loadData('news')).sort((a, b) => b.date.localeCompare(a.date));
    if ($('#article')) return renderArticle(news);
    const lim = +grid.dataset.limit || 999;
    const draw = c => { grid.innerHTML = news.filter(n => c === CATS[0] || n.category === c).slice(0, lim).map(newsCard).join('') || '<p class="mu">ບໍ່ມີຂ່າວໃນໝວດນີ້</p>'; };
    const f = $('#news-filters');
    if (f) {
        f.innerHTML = CATS.map((c, i) => `<button class="chip${i ? '' : ' on'}">${c}</button>`).join('');
        f.onclick = e => { if (!e.target.matches('.chip')) return; $$('.chip', f).forEach(x => x.classList.toggle('on', x === e.target)); draw(e.target.textContent); };
    }
    draw(CATS[0]);
})();
