/* Lumi website: the big scroll scenes on the home page.
   One scroll listener, one requestAnimationFrame; only transforms and opacity change, so it stays light. */
(function () {
  const L = window.Lumi;
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const ease = t => t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
  const mobile = matchMedia('(max-width:860px)');
  const still = L.reduce;
  // progress 0..1 of a pinned section: 0 when it reaches the top, 1 when its end leaves
  const prog = el => { const r = el.getBoundingClientRect(), H = el.offsetHeight - innerHeight; return H > 0 ? clamp(-r.top / H) : 0; };
  const onScreen = el => { const r = el.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight; };

  /* ===== 1. the standee ===== */
  const hero = $('.sc-hero'), standee = $('.standee'), edge = $('.edge'), orbitEls = $$('.orbit i'), shadow = $('.shadow'), big = $('.bigword');
  for (let i = -7; i <= 7; i++) { const b = document.createElement('b'); b.style.transform = `translateZ(${i * 1.2}px)`; edge.appendChild(b); }
  let drag = 0, dragV = 0, dragging = false, lastX = 0, t0 = performance.now(), heroVisible = true;
  standee.addEventListener('pointerdown', e => { dragging = true; lastX = e.clientX; standee.setPointerCapture(e.pointerId); dragV = 0; });
  standee.addEventListener('pointermove', e => { if (!dragging) return; const dx = e.clientX - lastX; lastX = e.clientX; drag += dx * .6; dragV = dx * .6; kick(); });
  const endDrag = () => { dragging = false; };
  standee.addEventListener('pointerup', endDrag); standee.addEventListener('pointercancel', endDrag);
  standee.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') { drag -= 30; kick(); } if (e.key === 'ArrowRight') { drag += 30; kick(); } if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); drag += 180; kick(); } });
  standee.addEventListener('dblclick', () => { drag += 180; kick(); });
  let mx = 0, my = 0;
  if (matchMedia('(hover:hover)').matches) hero.addEventListener('pointermove', e => { mx = e.clientX / innerWidth * 2 - 1; my = e.clientY / innerHeight * 2 - 1; kick(); });
  if ('IntersectionObserver' in window) new IntersectionObserver(es => { heroVisible = es[0].isIntersecting; if (heroVisible) kick(); }).observe(hero);

  function drawHero(now) {
    const p = prog(hero);
    if (!dragging) { dragV *= .94; drag += dragV; }
    const t = (now - t0) / 1000;
    const sway = still ? 0 : Math.sin(t * .8) * 10;
    const ry = drag + sway + mx * 14 + ease(clamp(p / .8)) * 180;      // scrolling turns her around: the boy is on the back
    standee.style.setProperty('--ry', ry.toFixed(1) + 'deg');
    standee.style.setProperty('--rx', (-my * 8).toFixed(1) + 'deg');
    standee.style.setProperty('--fy', (still ? 0 : Math.sin(t * 1.6) * 8).toFixed(1) + 'px');
    shadow.style.setProperty('--ss', (1 - (still ? 0 : Math.sin(t * 1.6)) * .06).toFixed(3));
    big.style.setProperty('--bw', p.toFixed(3));
    const rot = still ? 0 : t * 22 + p * 160, R = mobile.matches ? 130 : 230;
    orbitEls.forEach(o => {
      const a = (+o.style.getPropertyValue('--a') + rot) * Math.PI / 180;
      const x = Math.cos(a) * R, z = Math.sin(a) * R, y = Math.sin(a) * R * .16 - (mobile.matches ? 10 : 20);
      o.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,${z.toFixed(1)}px)`;
      o.style.opacity = (.55 + .45 * (z / R + 1) / 2).toFixed(2);
    });
    return !still && (heroVisible || dragging || Math.abs(dragV) > .05);
  }

  /* ===== 2. the exploding home panel ===== */
  const ex = $('.sc-explode'), panel = $('.expanel');
  // [label, x, y, w, h] on the 372 x 552 screenshot of her home
  const PIECES = [
    ['name, age and mood', 24, 22, 324, 62], ['tummy · mood · friendship · battery', 34, 86, 304, 118], ['Feed · Play · Photo · Chat', 34, 216, 306, 36],
    ['Food & care', 34, 258, 90, 80], ['Wardrobe', 133, 258, 90, 80], ['Play', 232, 258, 90, 80],
    ['Mochi', 34, 348, 90, 80], ['Photos', 133, 348, 90, 80], ['Reminders', 232, 348, 90, 80],
    ['To-do & notes', 34, 438, 90, 80], ['Exams', 133, 438, 90, 80], ['Water', 232, 438, 90, 80],
  ];
  PIECES.forEach(([lab, x, y, w, hh], i) => {
    const cx = x + w / 2 - 186, cy = y + hh / 2 - 276;
    const d = document.createElement('div'); d.className = 'piece';
    d.style.cssText = `left:${x}px;top:${y}px;width:${w}px;height:${hh}px;--dx:${(cx * .55).toFixed(0)};--dy:${(cy * .5).toFixed(0)};--z:${i < 3 ? 40 + i * 35 : 150 + (i % 3) * 25 + Math.floor((i - 3) / 3) * 20}`;
    d.innerHTML = `<div class="cut"><img src="img/tour/home.webp" alt="" width="372" height="552" style="left:${-x}px;top:${-y}px"></div><span class="lab">${lab}</span>`;
    panel.appendChild(d);
  });
  function fitPanel() {
    const st = $('.exstage'); const h = st.clientHeight || innerHeight * .6, w = st.clientWidth || innerWidth;
    panel.style.setProperty('--k', Math.min(1, (h * .92) / 552, (w * (mobile.matches ? .62 : .8)) / 372).toFixed(3));
  }
  function drawExplode() {
    const p = prog(ex);
    const e = still ? 1 : p < .12 ? 0 : p < .45 ? ease((p - .12) / .33) : p < .78 ? 1 : ease(1 - (p - .78) / .2);
    panel.style.setProperty('--e', clamp(e).toFixed(3));
  }

  /* ===== 3. growing up ===== */
  const gr = $('.sc-grow'), gi = $('[data-gi]'), gw = $('[data-gw]'), gs = $('[data-gs]'), gsteps = $$('.grsteps i'), gpin = $('.sc-grow .pin');
  const STAGES = [
    ['baby', 'baby', '#FFE3EC', 'A stork brings baby Lumi in a basket. She crawls and needs warm milk and a lullaby.'],
    ['kid', 'kid', '#FFF1C9', 'A kid with pigtails and big feelings, ready to play.'],
    ['kidg', 'glasses!', '#D3F2E4', 'Her round glasses arrive, and more games and outfits open up.'],
    ['grown', 'grown-up', '#FFE3D3', 'All grown up: she picks a hobby that fits her personality.'],
    ['old', 'wise & old', '#E4DEFF', 'After about a year together she grows wise and old, and her little one carries on.'],
  ];
  let gIdx = -1;
  function drawGrow(force) {
    const p = prog(gr), i = Math.min(4, Math.floor(p * 5.2));
    gpin.style.setProperty('--gt', ((p * 5.2 % 1) * 16 - 8).toFixed(1));
    if (i === gIdx && !force) return;
    gIdx = i; const s = STAGES[i], boy = L.gender === 'boy';
    gi.src = `img/tour/${boy ? 'b' : 'g'}-${s[0]}.webp`; gi.alt = `${s[1]} Lumi`;
    gi.classList.remove('pop'); void gi.offsetWidth; gi.classList.add('pop');
    gw.textContent = s[1]; gs.textContent = boy ? L.boyify(s[3]) : s[3];
    gpin.style.setProperty('--gbg', s[2]);
    gsteps.forEach((d, j) => d.classList.toggle('on', j <= i));
  }
  L.onGender(() => drawGrow(true));

  /* ===== 4. the sideways menu ===== */
  const menu = $('.sc-menu'), track = $('[data-track]'), cards = $$('.mcard'), mi = $('[data-mi]'), mbar = $('[data-mbar]');
  menu.style.setProperty('--n', cards.length);
  function drawMenu() {
    if (mobile.matches || still) { track.style.removeProperty('--mx'); cards.forEach(c => c.style.removeProperty('--par')); return; }
    const p = prog(menu), W = innerWidth, n = cards.length;
    // hold each card a moment, then slide: a stepped ease between cards
    const f = p * (n - 1), k = Math.floor(f), t = f - k, st = k + ease(clamp((t - .25) / .5));
    track.style.setProperty('--mx', (Math.min(n - 1, st) * W).toFixed(1));
    cards.forEach((c, j) => c.style.setProperty('--par', clamp(st - j, -1, 1).toFixed(3)));
    mi.textContent = String(Math.min(n, Math.round(st) + 1)).padStart(2, '0');
    mbar.style.width = (p * 100).toFixed(1) + '%';
  }

  /* ===== the loop ===== */
  let queued = false;
  function frame(now) {
    queued = false;
    let again = false;
    if (onScreen(hero) || dragging) again = drawHero(now) || again;
    if (onScreen(ex)) drawExplode();
    if (onScreen(gr)) drawGrow();
    if (onScreen(menu)) drawMenu();
    if (again) kick();
  }
  function kick() { if (!queued) { queued = true; requestAnimationFrame(frame); } }
  addEventListener('scroll', kick, { passive: true });
  addEventListener('resize', () => { fitPanel(); kick(); });
  document.addEventListener('visibilitychange', () => { if (!document.hidden) kick(); });
  fitPanel(); drawGrow(true); drawExplode(); drawMenu(); drawHero(performance.now()); kick();
})();
