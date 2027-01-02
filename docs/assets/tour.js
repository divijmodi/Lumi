/* Lumi website: guided tour (chapter list, progress, explored chapters, prev / next) */
(function () {
  const L = window.Lumi, ic = L.ic;
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const chs = $$('.ch');
  const list = $('#toclist'), toc = $('.toc'), btn = $('.tocbtn'), now = $('#tocnow'), bar = $('.tprog i'), explored = $('#explored');
  let seen = new Set((L.store.get('seen', '') || '').split(',').filter(Boolean));

  // chapter list
  chs.forEach((c, i) => {
    const li = document.createElement('li');
    li.innerHTML = `<a href="#${c.id}"><span class="n">${i + 1}</span><span>${c.dataset.t}</span></a>`;
    list.appendChild(li);
  });
  const links = $$('a', list);

  // previous / next at the end of every chapter
  chs.forEach((c, i) => {
    const nav = document.createElement('div'); nav.className = 'chnav';
    nav.innerHTML = (i > 0 ? `<a class="btn ghost sm" href="#${chs[i - 1].id}">${ic('back')}${chs[i - 1].dataset.t}</a>` : '<span></span>') +
      (i < chs.length - 1 ? `<a class="btn sm" href="#${chs[i + 1].id}">Next: ${chs[i + 1].dataset.t}${ic('chev')}</a>` : `<a class="btn ghost sm" href="#start">${ic('refresh')}Back to the start</a>`);
    c.appendChild(nav);
  });

  // a boy Lumi has the same faces as the girl pictures shown
  $$('.faces').forEach(f => { const p = document.createElement('p'); p.className = 'note'; p.dataset.only = 'boy'; p.hidden = L.gender !== 'boy'; p.textContent = 'Pictured as a girl: a boy Lumi has all the same moments and faces.'; f.after(p); });

  function drawSeen() {
    links.forEach((a, i) => a.classList.toggle('seen', seen.has(chs[i].id)));
    explored.textContent = `${seen.size} of ${chs.length} explored`;
  }
  $('#resetTour').addEventListener('click', () => { seen.clear(); L.store.set('seen', ''); drawSeen(); location.hash = '#start'; });

  // which chapter is on screen
  let active = -1;
  function onScroll() {
    const mid = innerHeight * .35;
    let idx = 0;
    chs.forEach((c, i) => { if (c.getBoundingClientRect().top < mid) idx = i; });
    if (idx !== active) {
      active = idx;
      links.forEach((a, i) => { a.classList.toggle('on', i === idx); if (i === idx) a.setAttribute('aria-current', 'step'); else a.removeAttribute('aria-current'); });
      now.textContent = `${idx + 1} · ${chs[idx].dataset.t}`;
      if (innerWidth > 900) { const a = links[idx], r = a.getBoundingClientRect(), tr = toc.getBoundingClientRect(); if (r.top < tr.top || r.bottom > tr.bottom) toc.scrollTop += r.top - tr.top - 80; }
    }
    // a chapter counts as explored once you've scrolled through most of it
    chs.forEach(c => { const r = c.getBoundingClientRect(); if (r.top < innerHeight * .5 && r.bottom < innerHeight * 1.15 && !seen.has(c.id)) { seen.add(c.id); L.store.set('seen', [...seen].join(',')); drawSeen(); } });
    const d = document.documentElement, p = d.scrollTop / Math.max(1, d.scrollHeight - innerHeight);
    bar.style.width = (p * 100).toFixed(1) + '%';
  }
  let tick = false;
  addEventListener('scroll', () => { if (!tick) { tick = true; requestAnimationFrame(() => { tick = false; onScroll(); }); } }, { passive: true });
  addEventListener('resize', onScroll);

  // mobile chapter menu
  btn.addEventListener('click', () => { const o = !toc.classList.contains('open'); toc.classList.toggle('open', o); btn.setAttribute('aria-expanded', o); });
  list.addEventListener('click', e => { if (e.target.closest('a')) { toc.classList.remove('open'); btn.setAttribute('aria-expanded', false); } });
  document.addEventListener('click', e => { if (!toc.contains(e.target)) { toc.classList.remove('open'); btn.setAttribute('aria-expanded', false); } });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') toc.classList.remove('open'); });

  drawSeen(); onScroll();
  // pictures and demos change the page height while loading: land on the chapter in the link again
  addEventListener('load', () => { if (location.hash.length > 1) { const t = document.getElementById(location.hash.slice(1)); if (t) t.scrollIntoView(); } });
})();
