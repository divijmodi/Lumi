/* Lumi website, home page: Lumi stays in focus while the world around her changes as you scroll.
   One scroll listener and one requestAnimationFrame; only colours, transforms and opacity change. */
(function () {
  const L = window.Lumi;
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const still = L.reduce;
  const phone = matchMedia('(max-width:900px)');

  /* ---------- the chapters: colour, word behind her, her picture, her things around her ---------- */
  const CH = [
    { c: '#E4572E', ink: '#fff', w: 'LUMI', g: 'girl-excited', b: 'boy-excited', p: ['heart', 'cookie', 'note', 'drop', 'gift', 'mango', 'chat'] },
    { c: '#F4A63A', ink: '#3B1D00', w: 'YUM', g: 'eating', b: 'boy-excited', p: ['cookie', 'mango', 'chai', 'heart', 'pill', 'cookie', 'mango'] },
    { c: '#E8466F', ink: '#fff', w: 'EXAMS', g: 'exam', b: 'boy-plain', p: ['book', 'pencil', 'book2', 'clock', 'pencil', 'book', 'heart'] },
    { c: '#0C8C69', ink: '#fff', w: 'FOCUS', g: 'breathe-in', b: 'boy-plain', p: ['leaf', 'drop', 'clock', 'leaf', 'drop', 'chai', 'leaf'] },
    { c: '#6A4CF0', ink: '#fff', w: 'VIBES', g: 'music', b: 'boy-cap', p: ['note', 'headphones', 'note', 'heart', 'note', 'headphones', 'note'] },
    { c: '#1F74E8', ink: '#fff', w: 'FRIENDS', g: 'dance', b: 'boy-excited', p: ['chat', 'pad', 'heart', 'gift', 'chat', 'heart', 'pad'] },
    { c: '#26245E', ink: '#fff', w: 'ZZZ', g: 'late', b: 'boy-plain', p: ['moon', 'zzz', 'chai', 'moon', 'drop', 'zzz', 'heart'] },
  ];
  // where her things float: x%, y%, size px, depth (near things are big and in front, far things small and soft)
  const SLOTS = [
    { x: 38, y: 20, s: 76, d: 'far' }, { x: 64, y: 13, s: 104, d: 'mid' }, { x: 80, y: 32, s: 150, d: 'near' },
    { x: 36, y: 66, s: 112, d: 'mid' }, { x: 78, y: 74, s: 136, d: 'near' }, { x: 63, y: 90, s: 70, d: 'far' }, { x: 45, y: 86, s: 60, d: 'far' },
  ];
  const PHONE_SLOTS = [
    { x: 12, y: 14, s: 76, d: 'far' }, { x: 84, y: 12, s: 96, d: 'mid' }, { x: 86, y: 40, s: 130, d: 'near' },
    { x: 12, y: 42, s: 110, d: 'mid' }, { x: 70, y: 52, s: 80, d: 'far' }, { x: 30, y: 8, s: 60, d: 'far' }, { x: 50, y: 56, s: 0, d: 'far' },
  ];
  const DEPTH = { far: .25, mid: .6, near: 1 };

  const journey = $('.journey'), pin = $('.jpin'), word = $('[data-word]'), lumi = $('.jlumi'), img = $('[data-lumi]'), propsBox = $('.jprops');
  const copies = $$('.jc'), menu = $$('.jmenu button'), top = $('[data-top]');
  const props = SLOTS.map((s, i) => {
    const d = document.createElement('div');
    d.className = 'prop ' + s.d;
    d.innerHTML = '<svg viewBox="0 0 100 100"><use href="#p-heart"/></svg>';
    d.style.setProperty('--dur', (5 + i * .7).toFixed(1) + 's'); d.style.setProperty('--dl', (-i * .9).toFixed(1) + 's');
    propsBox.appendChild(d); return d;
  });
  function placeProps() {
    const S = phone.matches ? PHONE_SLOTS : SLOTS;
    props.forEach((p, i) => {
      const s = S[i];
      p.style.setProperty('--x', s.x + '%'); p.style.setProperty('--y', s.y + '%');
      p.style.setProperty('--s', s.s + 'px'); p.style.setProperty('--s0', s.s + 'px');
      p.style.setProperty('--zi', s.d === 'near' ? 4 : 1);
      p.className = 'prop ' + s.d; p.hidden = !s.s;
    });
  }
  placeProps(); phone.addEventListener?.('change', () => { placeProps(); kick(); });

  // preload her pictures so the spins never wait
  CH.forEach(c => [c.g, c.b].forEach(n => { const i = new Image(); i.src = `img/lumi/${n}.webp`; }));

  let cur = -1, swapT;
  function picFor(i) { return `img/lumi/${CH[i][L.gender === 'boy' ? 'b' : 'g']}.webp`; }
  function setChapter(i, first) {
    if (i === cur) return;
    const prev = cur; cur = i; const c = CH[i];
    journey.style.setProperty('--jc', c.c); journey.style.setProperty('--ink', c.ink);
    word.textContent = c.w; word.classList.remove('swap'); void word.offsetWidth; word.classList.add('swap');
    copies.forEach(el => el.classList.toggle('on', +el.dataset.c === i));
    menu.forEach(b => { const on = +b.dataset.go === i; b.classList.toggle('on', on); b.setAttribute('aria-current', on ? 'step' : 'false'); });
    // her things fly out, the new ones pop in one after another
    props.forEach((p, k) => {
      const use = p.querySelector('use');
      if (first || still) { use.setAttribute('href', '#p-' + c.p[k]); return; }
      setTimeout(() => p.classList.add('bye'), k * 25);
      setTimeout(() => { use.setAttribute('href', '#p-' + c.p[k]); p.classList.remove('bye'); }, 320 + k * 55);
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
        el.style.setProperty('--px', (mx * -30 * d).toFixed(1));
        el.style.setProperty('--py', (my * -24 * d + (t - .5) * -90 * d).toFixed(1));
      });
      word.style.setProperty('--wx', ((t - .5) * -80).toFixed(1));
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
    girl: [['girl-bow', 'Pink hoodie + bow', 'HOODIE', '#FF9EBB'], ['hoodie', 'Cat-ear hoodie', 'MEOW', '#C2AEFF'], ['kurti', 'Kurti + flower crown', 'KURTI', '#FFCB52'], ['pajamas', 'Sleepy pajamas', 'SLEEPY', '#8EC0F5'], ['girl-plain', 'Everyday look', 'HELLO', '#FF9E80'], ['navratri', 'Navratri garba', 'GARBA', '#FF8A5C'], ['diwali', 'Diwali diya', 'DIWALI', '#FFC94A'], ['winter', 'First snow', 'SNOW', '#A6DDF7'], ['birthday', 'Your birthday', 'PARTY', '#FF86A8']],
    boy: [['boy-cap', 'Blue hoodie + cap', 'CAP', '#8CB9FF'], ['boy-kurta', 'Kurta', 'KURTA', '#FFCB52'], ['beanie', 'Tee + beanie', 'BEANIE', '#7ED6B5'], ['sweater', 'Christmas sweater', 'XMAS', '#FF8A8A'], ['boy-plain', 'Everyday look', 'HELLO', '#FF9E80'], ['uttarayan', 'Uttarayan kite', 'KITE', '#8FD6F2']],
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
  function frame() { queued = false; const r = journey.getBoundingClientRect(); if (r.bottom > 0 && r.top < innerHeight) drawJourney(); drawTop(); }
  function kick() { if (!queued) { queued = true; requestAnimationFrame(frame); } }
  addEventListener('scroll', kick, { passive: true });
  addEventListener('resize', kick);
  setChapter(0, true); frame();
})();
