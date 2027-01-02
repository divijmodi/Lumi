/* Lumi website, home page: Lumi stays in focus while the world around her changes as you scroll.
   One scroll listener and one requestAnimationFrame; only colours, transforms and opacity change. */
(function () {
  const L = window.Lumi;
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const still = L.reduce;
  const phone = matchMedia('(max-width:900px)');

  /* ---------- the chapters: colour, word behind her, her picture, and little glass cards of what she does ---------- */
  const I = id => '<svg class="i" aria-hidden="true"><use href="assets/icons.svg#' + id + '"/></svg>';
  const bar = (label, pct, col) => `<div class="gc-bar"><span>${label}</span><i><b style="width:${pct}%;background:${col}"></b></i><em>${pct}%</em></div>`;
  const row = (ic, t, s) => `<div class="gc-row">${I(ic)}<div><b>${t}</b>${s ? '<small>' + s + '</small>' : ''}</div></div>`;
  const CH = [
    { c: '#E4572E', ink: '#fff', w: 'LUMI', img: 'excited', cards: [bar('Tummy', 80, '#FFB35C') + bar('Mood', 92, '#F0779E'), row('heartf', 'Friendship', 'level 6 · 152 hearts'), '<div class="gc-say">hi! i&#39;m Lumi :)</div>', row('shield', 'Free', 'no account · no ads'), row('laptop', 'Windows &amp; Mac', '')] },
    { c: '#F4A63A', ink: '#3B1D00', w: 'YUM', img: 'eating', cards: [row('cookie', 'Maggi', 'tummy +40'), bar('Tummy', 90, '#FFB35C'), row('heartf', 'Head pats', 'friendship +1'), row('pill', 'Caught a cold?', 'medicine + blanket'), row('cup', 'Chai', 'her favourite')] },
    { c: '#E8466F', ink: '#fff', w: 'EXAMS', img: 'exam', cards: ['<div class="gc-big"><b>12</b><span>days to<br>Physics</span></div>', '<div class="gc-tab"><span>Instagram</span><i>' + I('x') + '</i></div>', row('list', 'Today', 'Waves · Optics'), row('check', 'YouTube', 'allowed for study'), row('timer', 'Exam mode', '2h · on')] },
    { c: '#0C8C69', ink: '#fff', w: 'FOCUS', img: 'breathe', cards: ['<div class="gc-ring"><svg viewBox="0 0 44 44"><circle cx="22" cy="22" r="18"/><circle class="fg" cx="22" cy="22" r="18"/></svg><b>25:00</b></div>', row('leaf', 'Breathe', '48 calm seconds'), '<div class="gc-glasses">' + '<i class="on"></i>'.repeat(6) + '<i></i><i></i><span>6 / 8 glasses</span></div>', row('flame', '5-day streak', 'keep going'), row('eye', 'Eye rest', '20 · 20 · 20')] },
    { c: '#6A4CF0', ink: '#fff', w: 'VIBES', img: 'music', cards: ['<div class="gc-eq"><i></i><i></i><i></i><i></i><i></i><span>a song is playing</span></div>', row('mouse', 'Middle-click her', 'play / pause'), row('chev', 'Scroll on her', 'next song'), row('headphones', 'Headphones on', ''), row('heartf', 'this one&#39;s a bop!', '')] },
    { c: '#1F74E8', ink: '#fff', w: 'FRIENDS', img: 'dance', cards: ['<div class="gc-chat"><small>Sam</small>tic-tac-toe after dinner?</div>', '<div class="gc-visit"><b>Pari&#39;s Lumi wants to visit</b><span><em>let her in</em><em>not now</em></span></div>', row('trophy', 'You 2 – 0 Sam', 'tic-tac-toe'), row('heartf', 'Missing you', 'a visit from a friend'), row('lock', 'End-to-end encrypted', '')] },
    { c: '#26245E', ink: '#fff', w: 'ZZZ', img: 'late', cards: [row('moon', 'Bedtime', '11:00 pm · wind down'), '<div class="gc-say">dreaming about the cookie you gave me</div>', row('cup', 'Stay active', 'keeps your PC awake'), row('alarm', 'Quiet hours', 'no pings at night'), row('heartf', 'good night', '')] },
  ];
  // where the cards float: x%, y%, depth (near = big and sharp, far = small and soft)
  const SLOTS = [{ x: 76, y: 22, d: 'near' }, { x: 80, y: 66, d: 'near' }, { x: 36, y: 84, d: 'mid' }, { x: 35, y: 14, d: 'far' }, { x: 64, y: 91, d: 'far' }];
  const PHONE_SLOTS = [{ x: 74, y: 12, d: 'near' }, { x: 26, y: 52, d: 'mid' }, { x: 26, y: 12, d: 'far' }, { x: 78, y: 52, d: 'far' }, { x: 0, y: 0, d: 'hide' }];
  const DEPTH = { far: .3, mid: .6, near: 1, hide: 0 };
  const journey = $('.journey'), pin = $('.jpin'), word = $('[data-word]'), lumi = $('.jlumi'), img = $('[data-lumi]'), propsBox = $('.jprops');
  const copies = $$('.jc'), menu = $$('.jmenu button'), top = $('[data-top]');
  const props = SLOTS.map((s, i) => {
    const d = document.createElement('div');
    d.className = 'prop ' + s.d;
    d.innerHTML = '<div class="gc"></div>';
    d.style.setProperty('--dur', (5 + i * .7).toFixed(1) + 's'); d.style.setProperty('--dl', (-i * .9).toFixed(1) + 's');
    propsBox.appendChild(d); return d;
  });
  function placeProps() {
    const S = phone.matches ? PHONE_SLOTS : SLOTS;
    props.forEach((p, i) => { const s = S[i]; p.style.setProperty('--x', s.x + '%'); p.style.setProperty('--y', s.y + '%'); p.className = 'prop ' + s.d; p.hidden = s.d === 'hide'; });
  }
  placeProps(); phone.addEventListener?.('change', () => { placeProps(); kick(); });

  // preload her pictures so the spins never wait
  L.onGender(g => CH.forEach(c => { const i = new Image(); i.src = `img/lumi/${g === 'boy' ? 'b' : 'g'}-${c.img}.webp`; }));

  let cur = -1, swapT;
  function picFor(i) { return `img/lumi/${L.gender === 'boy' ? 'b' : 'g'}-${CH[i].img}.webp`; }
  function setChapter(i, first) {
    if (i === cur) return;
    const prev = cur; cur = i; const c = CH[i];
    journey.style.setProperty('--jc', c.c); journey.style.setProperty('--ink', c.ink);
    word.textContent = c.w; word.classList.remove('swap'); void word.offsetWidth; word.classList.add('swap');
    copies.forEach(el => el.classList.toggle('on', +el.dataset.c === i));
    menu.forEach(b => { const on = +b.dataset.go === i; b.classList.toggle('on', on); b.setAttribute('aria-current', on ? 'step' : 'false'); });
    // her things fly out, the new ones pop in one after another
    props.forEach((p, k) => {
      const box = p.querySelector('.gc'), html = L.gender === 'boy' ? c.cards[k].replace('let her in', 'let him in') : c.cards[k];
      if (first || still) { box.innerHTML = html; return; }
      setTimeout(() => p.classList.add('bye'), k * 30);
      setTimeout(() => { box.innerHTML = html; p.classList.remove('bye'); }, 320 + k * 70);
    });
    // she spins round into the next look
    if (first || still) { img.src = picFor(i); return; }
    clearTimeout(swapT);
    lumi.classList.remove('in'); lumi.classList.add('out');
    swapT = setTimeout(() => { img.src = picFor(i); lumi.classList.remove('out'); lumi.classList.add('in'); setTimeout(() => lumi.classList.remove('in'), 520); }, 340);
    if (prev === -1) return;
  }
  L.onGender(() => { if (cur >= 0) img.src = picFor(cur); });

  let mx = 0, my = 0;
  if (!still && matchMedia('(hover:hover)').matches) pin.addEventListener('pointermove', e => { mx = e.clientX / innerWidth * 2 - 1; my = e.clientY / innerHeight * 2 - 1; kick(); });

  function drawJourney() {
    const r = journey.getBoundingClientRect(), H = journey.offsetHeight - innerHeight;
    const p = clamp(-r.top / H), n = CH.length;
    const f = p * n, i = Math.min(n - 1, Math.floor(f)), t = f - i;
    setChapter(i);
    if (!still) {
      props.forEach((el, k) => {
        const d = DEPTH[(phone.matches ? PHONE_SLOTS : SLOTS)[k].d];
        el.style.setProperty('--px', (mx * -30 * d).toFixed(0));
        el.style.setProperty('--py', (my * -24 * d + (t - .5) * -90 * d).toFixed(0));
      });
      word.style.setProperty('--wx', ((t - .5) * -80).toFixed(0));
    }
  }
  $$('.jmenu button').forEach(b => b.addEventListener('click', () => {
    const H = journey.offsetHeight - innerHeight, topY = journey.getBoundingClientRect().top + scrollY;
    scrollTo({ top: topY + (+b.dataset.go + .35) / CH.length * H, behavior: still ? 'auto' : 'smooth' });
  }));
  // head pats: click her
  lumi.addEventListener('click', () => { L.heartsOn(lumi, 8); });
  lumi.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); L.heartsOn(lumi, 8); } });

  /* ---------- looks: like picking a flavour ---------- */
  const LOOKS = {
    girl: [['g-bow', 'Pink hoodie + bow', 'HOODIE', '#FF9EBB'], ['g-cat', 'Cat-ear hoodie', 'MEOW', '#C2AEFF'], ['g-kurti', 'Kurti + flower crown', 'KURTI', '#FFCB52'], ['g-pajamas', 'Sleepy pajamas', 'SLEEPY', '#8EC0F5'], ['g-plain', 'Everyday look', 'HELLO', '#FF9E80'], ['g-navratri', 'Navratri chaniya', 'GARBA', '#FF8A5C'], ['g-diwali', 'Diwali kurti', 'DIWALI', '#FFC94A'], ['g-winter', 'Winter', 'SNOW', '#A6DDF7'], ['g-birthday', 'Party hat', 'PARTY', '#FF86A8']],
    boy: [['b-cap', 'Blue hoodie + cap', 'CAP', '#8CB9FF'], ['b-kurta', 'Kurta', 'KURTA', '#FFCB52'], ['b-beanie', 'Tee + beanie', 'BEANIE', '#7ED6B5'], ['b-sweater', 'Christmas sweater', 'XMAS', '#FF8A8A'], ['b-pajamas', 'Sleepy pajamas', 'SLEEPY', '#8EC0F5'], ['b-plain', 'Everyday look', 'HELLO', '#FF9E80'], ['b-birthday', 'Party hat', 'PARTY', '#FF86A8'], ['b-uttarayan', 'Uttarayan', 'KITE', '#8FD6F2']],
  };
  const looks = $('.looks'), limg = $('[data-limg]'), lbox = $('.llumi'), lword = $('[data-lword]'), lname = $('[data-lname]'), thumbs = $('[data-lthumbs]');
  let li = 0, lt;
  function lookList() { return LOOKS[L.gender]; }
  function showLook(i, instant) {
    const list = lookList(); li = (i + list.length) % list.length; const [f, n, w, c] = list[li];
    looks.style.setProperty('--lc', c); lword.textContent = w; lname.textContent = n;
    $$('button', thumbs).forEach((b, k) => b.setAttribute('aria-selected', k === li));
    if (instant || still) { limg.src = `img/lumi/${f}.webp`; limg.alt = `Lumi wearing ${n}`; return; }
    clearTimeout(lt); lbox.classList.remove('in'); lbox.classList.add('out');
    lt = setTimeout(() => { limg.src = `img/lumi/${f}.webp`; limg.alt = `Lumi wearing ${n}`; lbox.classList.remove('out'); lbox.classList.add('in'); }, 330);
  }
  function buildThumbs() {
    thumbs.innerHTML = '';
    lookList().forEach(([f, n], k) => {
      const b = document.createElement('button'); b.setAttribute('role', 'tab'); b.setAttribute('aria-label', n);
      b.innerHTML = `<img src="img/lumi/${f}.webp" alt="" loading="lazy">`;
      b.onclick = () => showLook(k); thumbs.appendChild(b);
    });
    showLook(0, true);
  }
  $('.larrow.prev').onclick = () => showLook(li - 1);
  $('.larrow.next').onclick = () => showLook(li + 1);
  looks.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') showLook(li - 1); if (e.key === 'ArrowRight') showLook(li + 1); });
  let sx = null; looks.addEventListener('touchstart', e => sx = e.touches[0].clientX, { passive: true });
  looks.addEventListener('touchend', e => { if (sx === null) return; const dx = e.changedTouches[0].clientX - sx; if (Math.abs(dx) > 50) showLook(li + (dx < 0 ? 1 : -1)); sx = null; });
  L.onGender(buildThumbs);

  /* ---------- life lineup ---------- */
  $$('[data-lineup] .stage').forEach(s => s.addEventListener('click', () => { $$('[data-lineup] .stage').forEach(x => x.classList.toggle('on', x === s)); }));

  /* ---------- top bar turns solid after the journey ---------- */
  function drawTop() { top.classList.toggle('solid', journey.getBoundingClientRect().bottom < 110); }

  /* ---------- loop ---------- */
  let queued = false;
  const sp = document.querySelector(".scrollprog");
  function frame() { queued = false; const de = document.documentElement; const jr = journey.getBoundingClientRect(); journey.classList.toggle("off", jr.bottom < 0 || jr.top > innerHeight); sp.style.setProperty("--sp", (de.scrollTop / Math.max(1, de.scrollHeight - innerHeight)).toFixed(4)); const r = journey.getBoundingClientRect(); if (r.bottom > 0 && r.top < innerHeight) drawJourney(); drawTop(); }
  function kick() { if (!queued) { queued = true; requestAnimationFrame(frame); } }
  addEventListener('scroll', kick, { passive: true });
  addEventListener('resize', kick);
  setChapter(0, true); frame();
})();
