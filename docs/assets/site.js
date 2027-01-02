/* Lumi website: shared behaviour (theme, girl/boy switch, reveal, hearts, the walking Lumi). */
(function () {
  const root = document.documentElement;
  root.classList.add('js');
  const me = document.currentScript;
  const BASE = me ? me.src.replace(/assets\/site\.js.*$/, '') : './';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const store = {
    get(k, d) { try { return localStorage.getItem('lumi-site-' + k) ?? d; } catch { return d; } },
    set(k, v) { try { localStorage.setItem('lumi-site-' + k, v); } catch { } }
  };
  const ic = id => `<svg class="i" aria-hidden="true"><use href="${BASE}assets/icons.svg#${id}"/></svg>`;
  const img = name => `${BASE}img/${name}`;

  /* ---- theme (follows the system until you pick) ---- */
  const sysDark = matchMedia('(prefers-color-scheme: dark)');
  function applyTheme() {
    const t = store.get('theme', '');
    const dark = root.hasAttribute('data-light-only') ? false : t ? t === 'dark' : sysDark.matches;
    root.dataset.theme = dark ? 'dark' : 'light';
    document.querySelectorAll('[data-theme-btn]').forEach(b => {
      b.innerHTML = ic(dark ? 'sun' : 'moon');
      b.setAttribute('aria-label', dark ? 'Switch to light mode' : 'Switch to dark mode');
    });
  }
  sysDark.addEventListener?.('change', applyTheme);

  /* ---- girl / boy: one switch for the whole site ---- */
  const listeners = [];
  let gender = 'girl';   // every visit starts with the girl; the switch changes it for this visit only
  /* she / her -> he / his / him, for any text marked data-gx */
  const OBJ = /\bhis(?=[.,!?;:)]|\s*$|\s+(?:to|for|in|on|up|a|an|the|and|or|when|while|if|with|every|again|back|off|out|over|some|something|medicine|dressed|about|at|by|from|into|once|too|so|anything|everything|yourself|first|right|any|more|less|how|what|that|this)\b)/g;
  function boyify(t) {
    return t.replace(/\bherself\b/g, 'himself').replace(/\bHerself\b/g, 'Himself').replace(/\bshe\b/g, 'he').replace(/\bShe\b/g, 'He')
      .replace(/\bher\b/g, 'his').replace(/\bHer\b/g, 'His').replace(OBJ, 'him').replace(/\bshe's\b/g, "he's").replace(/\bShe's\b/g, "He's");
  }
  const orig = new WeakMap();
  function gx(rootEl, boy) {
    const w = document.createTreeWalker(rootEl, NodeFilter.SHOW_TEXT);
    for (let n = w.nextNode(); n; n = w.nextNode()) {
      if (n.parentElement.closest('.g,[data-nogx],script,style')) continue;
      if (!orig.has(n)) { if (!/\b(she|her|She|Her|herself)\b/.test(n.nodeValue)) continue; orig.set(n, n.nodeValue); }
      n.nodeValue = boy ? boyify(orig.get(n)) : orig.get(n);
    }
  }
  function applyGender() {
    document.querySelectorAll('[data-gx]').forEach(e => gx(e, gender === 'boy'));
    const boy = gender === 'boy';
    root.dataset.gender = gender;
    document.querySelectorAll('.g[data-boy]').forEach(s => {
      if (s.dataset.girl === undefined) s.dataset.girl = s.textContent;
      s.textContent = boy ? s.dataset.boy : s.dataset.girl;
    });
    document.querySelectorAll('img[data-boy-src]').forEach(i => {
      if (!i.dataset.girlSrc) i.dataset.girlSrc = i.getAttribute('src');
      i.src = boy ? i.dataset.boySrc : i.dataset.girlSrc;
    });
    document.querySelectorAll('[data-only]').forEach(e => e.hidden = e.dataset.only !== gender);
    document.querySelectorAll('.gswitch button').forEach(b => b.setAttribute('aria-pressed', b.dataset.g === gender));
    listeners.forEach(f => { try { f(gender); } catch (e) { console.error(e); } });
  }
  function setGender(g) { gender = g === 'boy' ? 'boy' : 'girl'; applyGender(); }

  /* ---- hearts ---- */
  function hearts(x, y, parent = document.body, n = 6) {
    if (reduce) return;
    for (let i = 0; i < n; i++) {
      const h = document.createElement('span');
      h.className = 'heart';
      h.innerHTML = `<svg><use href="${BASE}assets/icons.svg#${i % 3 === 1 ? 'heart' : 'heartf'}"/></svg>`;
      h.style.left = (x + (Math.random() * 30 - 15)) + 'px';
      h.style.top = (y + Math.random() * 10) + 'px';
      h.style.setProperty('--dx', (Math.random() * 60 - 30) + 'px');
      h.style.animationDelay = (i * 60) + 'ms';
      if (parent === document.body) h.style.position = 'fixed';
      parent.appendChild(h);
      setTimeout(() => h.remove(), 1500);
    }
  }
  function heartsOn(el, n = 6) {
    const host = el.closest('.stage-pet, .hearthost') || document.body;
    const r = el.getBoundingClientRect();
    if (host === document.body) return hearts(r.left + r.width / 2, r.top + 10, document.body, n);
    const h = host.getBoundingClientRect();
    hearts(r.left - h.left + r.width / 2, r.top - h.top + 20, host, n);
  }

  /* ---- reveal on scroll ---- */
  function reveal() {
    const els = document.querySelectorAll('.rv');
    if (reduce || !('IntersectionObserver' in window)) { els.forEach(e => e.classList.add('in')); return; }
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
    els.forEach(e => io.observe(e));
  }

  /* ---- a little Lumi walking along the bottom of the page ---- */
  function walker() {
    const w = document.getElementById('walker');
    if (!w || reduce) return;
    const say = w.querySelector('.say');
    let x = -100, dir = 1, pause = 0, last = performance.now(), visible = true;
    const quips = () => gender === 'boy'
      ? ['hi!', 'scrolling with you', 'drink some water!', 'pat me!', 'download me?', 'take the tour!']
      : ['hi!', 'scrolling with you', 'drink some water!', 'pat me!', 'download me?', 'take the tour!'];
    function talk(t, ms = 2000) { say.textContent = t; w.classList.add('talk'); setTimeout(() => w.classList.remove('talk'), ms); }
    document.addEventListener('visibilitychange', () => { visible = !document.hidden; last = performance.now(); });
    function step(now) {
      const dt = Math.min(50, now - last); last = now;
      if (visible) {
        const ww = w.offsetWidth, max = innerWidth - ww * .6;
        if (pause > 0) pause -= dt;
        else {
          x += dir * dt * .05;
          if (x > max) { dir = -1; x = max; } else if (x < -ww * .4) { dir = 1; x = -ww * .4; }
          if (Math.random() < .0012) { pause = 2200; talk(quips()[Math.floor(Math.random() * 6)]); }
        }
        w.style.setProperty('--dir', dir);
        w.classList.toggle('paused', pause > 0);
        w.style.transform = `translateX(${x}px)`;
      }
      requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
    w.addEventListener('click', () => { heartsOn(w, 6); talk('hehe :)', 1500); pause = 1600; });
  }

  /* ---- phone menu: the three-line button opens every link ---- */
  function menu() {
    const bar = document.querySelector('.topbar'), b = bar && bar.querySelector('.menubtn');
    if (!b) return;
    const set = o => { bar.classList.toggle('open', o); b.setAttribute('aria-expanded', o); b.setAttribute('aria-label', o ? 'Close menu' : 'Menu'); };
    b.addEventListener('click', e => { e.stopPropagation(); set(!bar.classList.contains('open')); });
    bar.querySelectorAll('.tlinks a').forEach(a => a.addEventListener('click', () => set(false)));
    document.addEventListener('click', e => { if (!bar.contains(e.target)) set(false); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape') set(false); });
    addEventListener('resize', () => { if (innerWidth > 900) set(false); });
  }

  /* ---- little helpers for demos ---- */
  function bubble(host, text, ms = 2600) {
    let b = host.querySelector(':scope > .bubble');
    if (!b) { b = document.createElement('div'); b.className = 'bubble'; b.setAttribute('aria-live', 'polite'); host.appendChild(b); }
    b.textContent = text; b.style.animation = 'none'; void b.offsetWidth; b.style.animation = '';
    clearTimeout(b._t); if (ms) b._t = setTimeout(() => b.remove(), ms);
    return b;
  }

  window.Lumi = {
    BASE, reduce, ic, img, hearts, heartsOn, bubble, store, boyify, gx,
    get gender() { return gender; }, setGender,
    onGender(f) { listeners.push(f); f(gender); },
    she(cap) { const s = gender === 'boy' ? 'he' : 'she'; return cap ? s[0].toUpperCase() + s.slice(1) : s; },
    her() { return gender === 'boy' ? 'his' : 'her'; },
    herObj() { return gender === 'boy' ? 'him' : 'her'; },
  };

  document.addEventListener('DOMContentLoaded', () => {
    applyTheme();
    document.querySelectorAll('[data-theme-btn]').forEach(b => b.addEventListener('click', () => {
      store.set('theme', root.dataset.theme === 'dark' ? 'light' : 'dark'); applyTheme();
    }));
    document.querySelectorAll('.gswitch button').forEach(b => b.addEventListener('click', () => setGender(b.dataset.g)));
    applyGender();
    menu();
    reveal();
    walker();
  });
  applyTheme();
})();
