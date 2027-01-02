/* Lumi website: hands-on demos. Each one mounts into an element with data-demo="name".
   They are small imitations of what the real app does, built from the app's own pictures. */
(function () {
  const L = window.Lumi, ic = L.ic, img = L.img;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const h = (html) => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };
  const pick = a => a[Math.floor(Math.random() * a.length)];

  /* pictures of her (the app only ships some moods as boy pictures; the rest fall back to his plain/excited look) */
  const PIC = {
    girl: { plain: 'lumi/g-plain.webp', happy: 'lumi/g-excited.webp', eat: 'lumi/g-eating.webp', sad: 'sad.png', shy: 'shy.png', sleep: 'sleep.png', music: 'lumi/g-music.webp', study: 'lumi/g-exam.webp', water: 'lumi/g-excited.webp', focus: 'lumi/g-breathe.webp', pout: 'pout.png' },
    boy: { plain: 'lumi/b-plain.webp', happy: 'lumi/b-excited.webp', eat: 'lumi/b-eating.webp', sad: 'lumi/b-plain.webp', shy: 'lumi/b-excited.webp', sleep: 'lumi/b-pajamas.webp', music: 'lumi/b-music.webp', study: 'lumi/b-exam.webp', water: 'lumi/b-excited.webp', focus: 'lumi/b-breathe.webp', pout: 'lumi/b-plain.webp' },
  };
  const pic = k => img(PIC[L.gender][k] || PIC[L.gender].plain);

  const demos = {};

  /* ============ 1. Care: feed, tummy, mood, friendship, sickness, pats ============ */
  demos.care = el => {
    el.innerHTML = `
      <div class="stage-pet"><img class="pet" alt="" draggable="false"><div class="blanket" hidden></div></div>
      <div class="bars">
        <div class="bar"><span>Tummy</span><div class="t"><div class="f" data-k="tummy"></div></div><b data-v="tummy"></b></div>
        <div class="bar mood"><span>Mood</span><div class="t"><div class="f" data-k="mood"></div></div><b data-v="mood"></b></div>
        <div class="bar fr"><span>Friendship</span><div class="t"><div class="f" data-k="fr"></div></div><b data-v="fr"></b></div>
      </div>
      <div class="row snacks"></div>
      <div class="row sickrow" hidden style="margin-top:10px">
        <button class="chip" data-cure="med">${ic('pill')}Medicine</button>
        <button class="chip" data-cure="blanket">${ic('blanket')}Blanket</button>
      </div>
      <div class="row" style="margin-top:10px">
        <button class="chip" data-act="forget">${ic('calendar')}Forget <span class="g" data-boy="him">her</span> for 3 days</button>
        <label class="chip" style="cursor:pointer"><input type="checkbox" data-act="real" style="accent-color:var(--coral)"> Real life mode</label>
      </div>
      <p class="note" data-msg>Tip: rub your mouse over <span class="g" data-boy="his">her</span> hair for head pats.</p>`;
    const S = { tummy: 62, mood: 70, fr: 20, sick: 0, cures: new Set(), real: false, eating: 0, shy: 0, pats: 0 };
    const pet = $('.pet', el), stage = $('.stage-pet', el), msg = $('[data-msg]', el), blanket = $('.blanket', el);
    const SNACKS = [['Cookie', 20, 'cookie'], ['Apple', 25, 'leaf'], ['Maggi', 40, 'cup'], ['Chai', 15, 'cup'], ['Chocolate', 20, 'gift'], ['Mango', 30, 'leaf']];
    const snacks = $('.snacks', el);
    SNACKS.forEach(([n, v, i]) => {
      const b = h(`<button class="chip">${ic(i)}${n}</button>`);
      b.onclick = () => {
        if (S.sick) { L.bubble(stage, 'i feel too sick to eat...'); return; }
        if (S.tummy >= 100) { L.bubble(stage, "i'm so full!"); return; }
        S.tummy = Math.min(100, S.tummy + v); S.mood = Math.min(100, S.mood + 6); S.fr = Math.min(100, S.fr + 2); S.eating = 3;
        L.bubble(stage, pick([`yum, ${n.toLowerCase()}!`, 'thank you!', 'nom nom nom', 'my favourite!'])); L.heartsOn(pet, 4); draw();
      };
      snacks.appendChild(b);
    });
    $$('[data-cure]', el).forEach(b => b.onclick = () => {
      S.cures.add(b.dataset.cure); b.classList.add('on');
      if (b.dataset.cure === 'blanket') blanket.hidden = false;
      if (S.cures.size === 2) { S.sick = 0; S.cures.clear(); S.mood = 60; blanket.hidden = true; $$('[data-cure]', el).forEach(x => x.classList.remove('on')); L.bubble(stage, "i feel better! thank you"); L.heartsOn(pet, 7); }
      else L.bubble(stage, b.dataset.cure === 'med' ? 'yuck... but thanks' : 'so warm...');
      draw();
    });
    $('[data-act="forget"]', el).onclick = () => {
      S.tummy = S.real ? 3 : 5; S.mood = 18; S.sick = 1;
      L.bubble(stage, 'achoo! i caught a cold...', 3200); draw();
    };
    $('[data-act="real"]', el).onchange = e => { S.real = e.target.checked; draw(); };
    // head pats: rub the mouse over the top of her head
    let lastPat = 0;
    pet.addEventListener('pointermove', e => {
      const r = pet.getBoundingClientRect(); if (e.clientY - r.top > r.height * .42) return;
      const now = performance.now(); if (now - lastPat < 160) return; lastPat = now;
      S.pats++; if (S.pats % 4 === 0) { L.heartsOn(pet, 3); S.fr = Math.min(100, S.fr + 1); S.mood = Math.min(100, S.mood + 2); }
      if (S.pats === 14) { S.shy = 4; L.bubble(stage, '>///< hehe'); }
      if (S.pats > 40) { S.pats = 0; L.bubble(stage, 'eee! too many pats!'); }
      draw();
    });
    function draw() {
      ['tummy', 'mood', 'fr'].forEach(k => { $(`[data-k="${k}"]`, el).style.width = Math.max(2, S[k]) + '%'; $(`[data-v="${k}"]`, el).textContent = Math.round(S[k]) + '%'; });
      $('.sickrow', el).hidden = !S.sick;
      blanket.classList.toggle('boy', L.gender === 'boy');
      const k = S.sick ? 'sad' : S.eating > 0 ? 'eat' : S.shy > 0 ? 'shy' : S.tummy < 20 ? 'sad' : S.mood > 85 ? 'happy' : 'plain';
      const src = pic(k); if (!pet.src.endsWith(src.replace(/^.*\//, ''))) pet.src = src;
      pet.alt = S.sick ? 'Lumi with a cold' : 'Lumi';
      if (!S.real && S.tummy <= 5 && !S.sick) msg.innerHTML = `With Real life off, ${L.her()} tummy stops at 5% and ${L.she()} tells you why.`;
      else if (S.real && S.tummy <= 5) msg.innerHTML = `Real life mode: feed ${L.herObj()} every day, or ${L.she()} can pass away if ${L.she()} goes hungry too long (only while your PC is on).`;
      else if (S.sick) msg.innerHTML = `${L.she(1)} caught a cold. Give medicine <b>and</b> a blanket (Food &amp; care) and ${L.she()} gets better.`;
      else msg.innerHTML = `Tip: rub your mouse over ${L.her()} hair for head pats.`;
    }
    setInterval(() => {
      if (document.hidden || !el.isConnected) return;
      const floor = S.real ? 0 : 5;
      S.tummy = Math.max(floor, S.tummy - .6); if (S.tummy < 30) S.mood = Math.max(5, S.mood - .5);
      if (S.eating > 0) S.eating--; if (S.shy > 0) S.shy--;
      draw();
    }, 1000);
    L.onGender(draw);
  };

  /* ============ 2. Grow up (and the grown-up choice) ============ */
  demos.grow = el => {
    const ST = [
      ['baby', 'Baby', 'The stork brings her in a basket. She crawls, needs warm milk and a lullaby to fall asleep (Food & care).'],
      ['kid', 'Kid', 'Pigtails and big feelings. She starts to walk, play and chat with you.'],
      ['kidg', 'Kid with glasses', 'Her round glasses arrive. More games and more outfits open up.'],
      ['grown', 'Grown-up', 'Picks a hobby that fits her personality: painting, gardening, reading, cooking, knitting or music.'],
      ['old', 'Wise old Lumi', 'After about a year together she grows very old. One day she falls asleep peacefully, and her little one keeps her wardrobe, some coins and your level.'],
    ];
    const boyText = t => t.replace(/\bShe\b/g, 'He').replace(/\bshe\b/g, 'he').replace(/\bher little one\b/g, 'his little one').replace(/\bHer\b/g, 'His').replace(/\bher\b/g, 'his').replace(/his to fall/, 'him to fall');
    el.innerHTML = `
      <div class="row choice" role="radiogroup" aria-label="How should Lumi live?">
        <button class="chip on" data-m="grow" role="radio" aria-checked="true">${ic('sprout')}Grow up together</button>
        <button class="chip" data-m="keep" role="radio" aria-checked="false">${ic('heart')}Keep grown-up Lumi</button>
      </div>
      <div class="growstage"><img class="stork" src="${img('tour/stork.webp')}" alt="" aria-hidden="true"><img class="who" alt=""></div>
      <input type="range" min="0" max="4" step="1" value="0" aria-label="Lumi's age" class="ages">
      <div class="agelabels">${ST.map((s, i) => `<button data-i="${i}">${s[1]}</button>`).join('')}</div>
      <p class="hint" data-t style="margin-top:12px"></p>`;
    const r = $('.ages', el), who = $('.who', el), t = $('[data-t]', el), stork = $('.stork', el);
    let mode = 'grow';
    function draw() {
      const i = mode === 'keep' ? 3 : +r.value, s = ST[i];
      who.src = img(`tour/${L.gender === 'boy' ? 'b' : 'g'}-${s[0]}.webp`); who.alt = `${s[1]} Lumi`;
      $$('.agelabels button', el).forEach((b, j) => b.classList.toggle('on', j === i));
      let text = mode === 'keep' ? 'She stays a grown-up and doesn\'t age. Switch any time in Settings → Care & health → Life cycle; she picks up right where she left off.' : s[2];
      t.textContent = L.gender === 'boy' ? boyText(text) : text;
      stork.classList.toggle('fly', mode === 'grow' && i === 0 && !L.reduce);
      r.disabled = mode === 'keep';
    }
    r.oninput = draw;
    $$('.agelabels button', el).forEach(b => b.onclick = () => { if (mode === 'keep') return; r.value = b.dataset.i; draw(); });
    $$('.choice button', el).forEach(b => b.onclick = () => {
      mode = b.dataset.m; $$('.choice button', el).forEach(x => { x.classList.toggle('on', x === b); x.setAttribute('aria-checked', x === b); }); draw();
    });
    L.onGender(draw);
  };

  /* ============ 3. Dress up ============ */
  demos.dress = el => {
    const LOOKS = {
      girl: [['lumi/g-bow.webp', 'Pink hoodie + bow'], ['lumi/g-cat.webp', 'Cat ears'], ['lumi/g-kurti.webp', 'Kurti + flower crown'], ['lumi/g-pajamas.webp', 'Sleepy pajamas'], ['lumi/g-plain.webp', 'Everyday look']],
      boy: [['lumi/b-cap.webp', 'Blue hoodie + cap'], ['lumi/b-kurta.webp', 'Kurta'], ['lumi/b-beanie.webp', 'Tee + beanie'], ['lumi/b-sweater.webp', 'Christmas sweater'], ['lumi/b-plain.webp', 'Everyday look']],
    };
    const FEST = {
      girl: [['navratri.png', 'Navratri garba'], ['diwali.png', 'Diwali diya'], ['winter.png', 'First snow'], ['birthday.png', 'Your birthday']],
      boy: [['uttarayan.png', 'Uttarayan kite'], ['sweater.png', 'Christmas']],
    };
    el.innerHTML = `
      <div class="dress">
        <div class="stage-pet mirror"><img class="pet" alt=""><span class="tag"></span></div>
        <div>
          <p class="hint"><b>Outfits</b> (tap one)</p><div class="row" data-looks></div>
          <p class="hint" style="margin-top:14px"><b>Festival surprises</b> (she dresses up by herself on the day)</p><div class="row" data-fest></div>
          <p class="note">In the app: 20 outfits and 17 accessories, each in a girl and a boy version, plus weather outfits (raincoat and umbrella in the rain, a puffer when it's cold). Locked looks open with friendship, or early with carrot coins.</p>
        </div>
      </div>`;
    const pet = $('.pet', el), tag = $('.tag', el);
    function build() {
      const g = L.gender;
      [['[data-looks]', LOOKS[g]], ['[data-fest]', FEST[g]]].forEach(([sel, list]) => {
        const row = $(sel, el); row.innerHTML = '';
        list.forEach(([f, n], i) => {
          const b = h(`<button class="chip">${n}</button>`);
          b.onclick = () => { $$('.dress .chip', el).forEach(x => x.classList.remove('on')); b.classList.add('on'); pet.src = img(f); pet.alt = `Lumi wearing: ${n}`; tag.textContent = n; pet.classList.remove('spin'); void pet.offsetWidth; pet.classList.add('spin'); L.heartsOn(pet, 3); };
          row.appendChild(b);
          if (sel === '[data-looks]' && i === 0) b.click();
        });
      });
    }
    L.onGender(build);
  };

  /* ============ 4. Tic-tac-toe against Lumi ============ */
  demos.ttt = el => {
    el.innerHTML = `
      <div class="ttt">
        <div class="stage-pet small"><img class="pet" alt=""></div>
        <div>
          <div class="row" role="radiogroup" aria-label="Level">
            <button class="chip" data-lv="easy">easy</button><button class="chip on" data-lv="normal">normal</button><button class="chip" data-lv="hard">hard</button>
          </div>
          <div class="board" role="grid" aria-label="Tic-tac-toe board">${Array.from({ length: 9 }, (_, i) => `<button class="cell" data-i="${i}" aria-label="square ${i + 1}"></button>`).join('')}</div>
          <p class="hint" data-score style="margin-top:10px">You are X. Keys <kbd>1</kbd>–<kbd>9</kbd> work too.</p>
          <button class="chip" data-new>${ic('refresh')}New game</button>
        </div>
      </div>`;
    const cells = $$('.cell', el), stage = $('.stage-pet', el), pet = $('.pet', el);
    let B, over, lv = 'normal', score = { you: 0, lumi: 0, draw: 0 };
    const W = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];
    const win = b => { for (const [a, c, d] of W) if (b[a] && b[a] === b[c] && b[a] === b[d]) return [b[a], [a, c, d]]; return b.every(Boolean) ? ['draw', []] : null; };
    function mm(b, me) {
      const w = win(b); if (w) return { s: w[0] === 'O' ? 1 : w[0] === 'X' ? -1 : 0 };
      let best = { s: me === 'O' ? -2 : 2 };
      b.forEach((v, i) => { if (v) return; b[i] = me; const r = mm(b, me === 'O' ? 'X' : 'O'); b[i] = ''; if (me === 'O' ? r.s > best.s : r.s < best.s) best = { s: r.s, i }; });
      return best;
    }
    function lumiMove() {
      const free = B.map((v, i) => v ? -1 : i).filter(i => i >= 0);
      const smart = lv === 'hard' || (lv === 'normal' && Math.random() < .6);
      const i = smart ? mm(B.slice(), 'O').i : pick(free);
      B[i] = 'O'; draw(); check();
    }
    function check() {
      const w = win(B); if (!w) return false;
      over = true; w[1].forEach(i => cells[i].classList.add('w'));
      if (w[0] === 'X') { score.you++; pet.src = pic('happy'); L.bubble(stage, pick(['you won! rematch?', 'no fair... again!', 'wow, you\'re good!']), 3000); L.heartsOn(pet, 6); }
      else if (w[0] === 'O') { score.lumi++; pet.src = pic('happy'); L.bubble(stage, pick(['i win! hehe', 'yay! three in a row!', 'beat you!']), 3000); }
      else { score.draw++; L.bubble(stage, 'a draw! one more?', 3000); }
      $('[data-score]', el).innerHTML = `You ${score.you} · Lumi ${score.lumi} · draws ${score.draw}`;
      return true;
    }
    function draw() { cells.forEach((c, i) => { c.textContent = B[i]; c.disabled = !!B[i] || over; c.classList.toggle('o', B[i] === 'O'); }); }
    function reset() { B = Array(9).fill(''); over = false; cells.forEach(c => c.classList.remove('w')); pet.src = pic('plain'); draw(); }
    cells.forEach(c => c.onclick = () => {
      const i = +c.dataset.i; if (B[i] || over) return;
      B[i] = 'X'; draw(); if (check()) return;
      cells.forEach(x => x.disabled = true); L.bubble(stage, pick(['hmm...', 'let me think', 'ooh, tricky']), 900);
      setTimeout(() => { lumiMove(); if (!over) draw(); }, 600);
    });
    el.addEventListener('keydown', e => { if (/^[1-9]$/.test(e.key)) { cells[+e.key - 1].click(); } });
    $$('[data-lv]', el).forEach(b => b.onclick = () => { lv = b.dataset.lv; $$('[data-lv]', el).forEach(x => x.classList.toggle('on', x === b)); reset(); });
    $('[data-new]', el).onclick = reset;
    reset(); L.onGender(() => { if (!over) pet.src = pic('plain'); });
  };

  /* ============ 5. Exam mode: the distraction guard ============ */
  demos.exam = el => {
    const TABS = [['Physics notes', 0], ['Lecture 4: waves - YouTube', 'yt'], ['Instagram', 1], ['Netflix', 1], ['Online exam portal', 0]];
    el.innerHTML = `
      <div class="exam">
        <div class="browser">
          <div class="tabs"></div>
          <div class="page"><div class="url"></div><div class="lines"><i></i><i></i><i class="s"></i><i></i></div></div>
          <img class="runner" alt="" aria-hidden="true">
          <div class="stamp" aria-hidden="true">${ic('x')}</div>
          <div class="warn" hidden><span data-wt></span> <button class="chip sm" data-need>I need it</button></div>
        </div>
        <div class="examside">
          <div class="row" style="margin-bottom:10px"><button class="btn sm" data-start>${ic('book')}Start exam mode · 1h</button></div>
          <label class="tog"><input type="checkbox" data-warnonly> Warning only (don't close anything)</label>
          <label class="tog"><input type="checkbox" data-yt> Close YouTube too (allowed by default for study videos)</label>
          <p class="hint" style="margin:10px 0 0" data-status>Exam mode is off. Tap a tab to switch to it.</p>
          <p class="note">What counts as a distraction is your choice (Exams → edit distractions). She only reads the title of the window in front, during exam mode. Nothing is saved or sent.</p>
        </div>
      </div>`;
    const tabsEl = $('.tabs', el), url = $('.url', el), runner = $('.runner', el), stamp = $('.stamp', el), warn = $('.warn', el), status = $('[data-status]', el), browser = $('.browser', el);
    let tabs = TABS.map(t => ({ name: t[0], bad: t[1] })), active = 0, on = false, closed = 0, kept = 0, pending = null;
    function render() {
      tabsEl.innerHTML = '';
      tabs.forEach((t, i) => {
        const b = h(`<button class="tab${i === active ? ' on' : ''}"><span>${t.name}</span><i>${ic('x')}</i></button>`);
        b.onclick = () => go(i); tabsEl.appendChild(b);
      });
      url.textContent = tabs[active] ? tabs[active].name : '';
    }
    function isBad(t) { return t.bad === 1 || (t.bad === 'yt' && $('[data-yt]', el).checked); }
    function go(i) {
      clearTimeout(pending?.t); warn.hidden = true;
      active = i; render();
      const t = tabs[i];
      if (!on || !isBad(t) || t.kept) return;
      if ($('[data-warnonly]', el).checked) { status.textContent = `"${t.name}" is a distraction: ${L.she()} just reminds you to get back to studying.`; L.bubble(browser, 'back to studying?', 2200); return; }
      $('[data-wt]', el).textContent = `${t.name}? closing it in a moment...`;
      warn.hidden = false;
      pending = { i, t: setTimeout(() => closeTab(i), 1800) };
    }
    function closeTab(i) {
      warn.hidden = true;
      const tabBtn = tabsEl.children[i]; if (!tabBtn) return;
      const br = browser.getBoundingClientRect(), tr = tabBtn.querySelector('i').getBoundingClientRect();
      const x = tr.left - br.left - 40, y = tr.top - br.top - 10;
      runner.src = pic('study'); runner.style.opacity = 1;
      runner.style.transform = `translate(${x}px, ${y}px)`;
      setTimeout(() => {
        stamp.style.left = (tr.left - br.left - 18) + 'px'; stamp.style.top = (tr.top - br.top - 22) + 'px';
        stamp.classList.remove('go'); void stamp.offsetWidth; stamp.classList.add('go');
        tabs.splice(i, 1); closed++; active = Math.max(0, Math.min(active, tabs.length - 1)); if (active === i) active = 0; render();
        status.textContent = `Closed ${closed} distraction${closed === 1 ? '' : 's'}. Back to studying!`;
        setTimeout(() => { runner.style.transform = ''; runner.style.opacity = 0; }, 700);
      }, L.reduce ? 50 : 750);
    }
    $('[data-need]', el).onclick = () => { if (!pending) return; clearTimeout(pending.t); tabs[pending.i].kept = true; kept++; warn.hidden = true; status.textContent = `Okay, "${tabs[pending.i].name}" stays open this time.`; pending = null; };
    $('[data-start]', el).onclick = e => {
      on = !on;
      e.currentTarget.innerHTML = on ? `${ic('x')}Stop exam mode` : `${ic('book')}Start exam mode · 1h`;
      if (on) { status.textContent = `Exam mode is on. ${L.she(1)} sits quietly with a book. Now try opening Instagram.`; closed = kept = 0; }
      else { status.textContent = `Exam mode ended. Summary: ${closed} closed, ${kept} you kept. Tabs are back so you can try again.`; tabs = TABS.map(t => ({ name: t[0], bad: t[1] })); active = 0; render(); }
    };
    render();
  };

  /* ============ 6. Focus timer, break ladder and the streak ============ */
  demos.focus = el => {
    const today = new Date();
    el.innerHTML = `
      <div class="focusd">
        <div class="timer card">
          <div class="ring"><svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="52" class="bg"/><circle cx="60" cy="60" r="52" class="fg"/></svg><div><b data-clock>25:00</b><span data-phase>focus</span></div></div>
          <div class="row" style="justify-content:center"><button class="btn sm" data-go>${ic('play')}Start focus</button><button class="chip" data-reset>${ic('refresh')}Reset</button></div>
          <p class="note" style="text-align:center">Sped up for the demo: one second here is one minute.</p>
        </div>
        <div class="card ladder">
          <h4>Long session? ${'<span class="g" data-boy="He">She</span>'} gets louder, gently</h4>
          <input type="range" min="0" max="150" value="30" step="5" data-pc aria-label="Minutes at the PC without a break">
          <div class="steps"><span data-at="40">40 min<br>posture</span><span data-at="60">1 h<br>stretch</span><span data-at="90">90 min<br>break</span><span data-at="120">2 h<br>strike!</span></div>
          <p class="hint" data-pcmsg style="margin-top:8px"></p>
        </div>
        <div class="card streak">
          <h4>${ic('flame')} Focus streak <span class="badge soon">weekends skipped: coming in 2.2</span></h4>
          <p class="hint">Tap days to mark a focus session. Saturday and Sunday never break the streak or add to it, so Friday then Monday is two in a row.</p>
          <div class="days" data-days></div>
          <p class="hint" data-streak style="margin:8px 0 0"></p>
        </div>
      </div>`;
    const fg = $('.fg', el), clock = $('[data-clock]', el), phase = $('[data-phase]', el), go = $('[data-go]', el);
    const C = 2 * Math.PI * 52; fg.style.strokeDasharray = C;
    let left = 25, total = 25, mode = 'focus', timer = null;
    function drawT() { clock.textContent = `${String(Math.floor(left)).padStart(2, '0')}:00`; fg.style.strokeDashoffset = C * (1 - left / total); phase.textContent = mode === 'focus' ? 'focus' : 'break'; el.querySelector('.ring').classList.toggle('brk', mode !== 'focus'); }
    go.onclick = () => {
      if (timer) { clearInterval(timer); timer = null; go.innerHTML = `${ic('play')}Start focus`; return; }
      go.innerHTML = `${ic('pause')}Pause`;
      timer = setInterval(() => {
        left--; if (left <= 0) {
          if (mode === 'focus') { mode = 'break'; left = total = 5; markToday(); L.heartsOn(go, 6); }
          else { mode = 'focus'; left = total = 25; clearInterval(timer); timer = null; go.innerHTML = `${ic('play')}Start focus`; }
        }
        drawT();
      }, 1000);
    };
    $('[data-reset]', el).onclick = () => { clearInterval(timer); timer = null; mode = 'focus'; left = total = 25; go.innerHTML = `${ic('play')}Start focus`; drawT(); };
    // break ladder
    const pc = $('[data-pc]', el), pcmsg = $('[data-pcmsg]', el);
    function drawPc() {
      const m = +pc.value;
      $$('.steps span', el).forEach(s => s.classList.toggle('on', m >= +s.dataset.at));
      const she = L.she(1);
      pcmsg.textContent = m < 40 ? `${m} min: all good. ${she} just keeps you company.` : m < 60 ? `${she} reminds you to sit up straight.` : m < 90 ? `Time for a 30-second stretch: arms, shoulders, neck, hands.` : m < 120 ? `${she} asks you to take a real break.` : `${she} goes on strike until you rest! Breaks are paused during focus, exam mode and calls.`;
    }
    pc.oninput = drawPc;
    // streak (weekdays only)
    const days = $('[data-days]', el), done = new Set();
    const list = [];
    for (let i = 20; i >= 0; i--) { const d = new Date(today); d.setDate(today.getDate() - i); list.push(d); }
    const key = d => d.toDateString();
    list.forEach((d, i) => { const wd = d.getDay(); if (wd !== 0 && wd !== 6 && i < 19 && i > 6) done.add(key(d)); });
    function markToday() { done.add(key(today)); drawS(); }
    function streak() {
      let n = 0; const d = new Date(today);
      if (!done.has(key(d))) d.setDate(d.getDate() - 1);     // today still counts as "not broken yet"
      for (let k = 0; k < 60; k++) {
        const wd = d.getDay();
        if (wd === 0 || wd === 6) { d.setDate(d.getDate() - 1); continue; }
        if (!done.has(key(d))) break;
        n++; d.setDate(d.getDate() - 1);
      }
      return n;
    }
    function drawS() {
      days.innerHTML = '';
      ['M', 'T', 'W', 'T', 'F', 'S', 'S'].forEach(x => days.appendChild(h(`<span class="dh">${x}</span>`)));
      const pad = (list[0].getDay() + 6) % 7; for (let i = 0; i < pad; i++) days.appendChild(h('<span></span>'));
      list.forEach(d => {
        const wd = d.getDay(), we = wd === 0 || wd === 6;
        const b = h(`<button class="day${we ? ' we' : ''}${done.has(key(d)) ? ' on' : ''}${key(d) === key(today) ? ' today' : ''}" ${we ? 'disabled title="weekend: skipped"' : ''} aria-label="${d.toDateString()}${we ? ', weekend, skipped' : ''}">${d.getDate()}</button>`);
        if (!we) b.onclick = () => { done.has(key(d)) ? done.delete(key(d)) : done.add(key(d)); drawS(); };
        days.appendChild(b);
      });
      const n = streak();
      $('[data-streak]', el).innerHTML = n >= 1 ? `<b>${n}-day focus streak</b> (shown on ${L.her()} home and the Me page)` : 'No streak yet: do a focus session today!';
    }
    drawT(); drawPc(); drawS(); L.onGender(drawPc);
  };

  /* ============ 7. Water and to-do ============ */
  demos.water = el => {
    el.innerHTML = `
      <div class="waterd">
        <div class="card">
          <h4>${ic('drop')} Water today</h4>
          <div class="glasses" data-g></div>
          <div class="row"><button class="btn sm" data-add>${ic('plus')}1 glass</button><button class="chip" data-m>goal ${ic('minus')}</button><button class="chip" data-p>goal ${ic('plus')}</button></div>
          <p class="hint" data-w style="margin:10px 0 0"></p>
        </div>
        <div class="card hearthost" style="position:relative">
          <h4>${ic('list')} To-do</h4>
          <form class="todoform"><input type="text" maxlength="60" placeholder="add something..." aria-label="New to-do"><button class="chip" type="submit">${ic('plus')}add</button></form>
          <ul class="todos"></ul>
          <p class="hint" data-td style="margin:6px 0 0"></p>
        </div>
      </div>`;
    let n = 2, goal = 8;
    const g = $('[data-g]', el), w = $('[data-w]', el);
    function drawW() {
      g.innerHTML = Array.from({ length: goal }, (_, i) => `<span class="gl${i < n ? ' full' : ''}">${ic('cup')}</span>`).join('');
      w.textContent = n >= goal ? `All ${goal} glasses! ${L.she(1)} drinks with you and cheers.` : `${n}/${goal} glasses. Hourly sip nudges help you get there (Settings → Moods, diary & seasons → Water & eyes).`;
    }
    $('[data-add]', el).onclick = e => { n = Math.min(14, n + 1); drawW(); L.heartsOn(e.currentTarget, n >= goal ? 8 : 2); };
    $('[data-m]', el).onclick = () => { goal = Math.max(4, goal - 1); drawW(); };
    $('[data-p]', el).onclick = () => { goal = Math.min(14, goal + 1); drawW(); };
    const items = [['finish maths homework', false], ['call grandma', false], ['water the plants', true]];
    const ul = $('.todos', el), td = $('[data-td]', el), form = $('.todoform', el);
    function drawT() {
      ul.innerHTML = '';
      items.forEach((it, i) => {
        const li = h(`<li><label><input type="checkbox" ${it[1] ? 'checked' : ''}> <span></span></label><button class="x" aria-label="remove">${ic('x')}</button></li>`);
        li.querySelector('span').textContent = it[0];
        li.querySelector('input').onchange = e => {
          it[1] = e.target.checked;
          if (it[1]) { L.heartsOn(li, 3); if (items.every(x => x[1])) { td.textContent = `List done! ${L.she(1)} throws a little party.`; L.heartsOn(ul, 10); return; } td.textContent = pick(['nice one!', 'yay, ticked!', 'look at you go!']); }
          else td.textContent = '';
        };
        li.querySelector('.x').onclick = () => { items.splice(i, 1); drawT(); };
        ul.appendChild(li);
      });
      if (!items.length) td.textContent = 'Empty! Add something and she cheers when you tick it off.';
    }
    form.onsubmit = e => { e.preventDefault(); const v = form.querySelector('input').value.trim(); if (!v) return; items.push([v, false]); form.querySelector('input').value = ''; drawT(); };
    drawW(); drawT(); L.onGender(drawW);
  };

  /* ============ 8. Music reactions ============ */
  demos.music = el => {
    el.innerHTML = `
      <div class="stage-pet musicst"><img class="pet" alt=""><div class="notes" aria-hidden="true"></div></div>
      <div class="player card">
        <button class="iconbtn" data-prev aria-label="previous song">${ic('back')}</button>
        <button class="btn sm" data-play>${ic('play')}play</button>
        <button class="iconbtn" data-next aria-label="next song">${ic('chev')}</button>
        <span class="hint" data-now style="margin:0">nothing is playing</span>
      </div>
      <p class="note">In the app: middle-click ${'<span class="g" data-boy="him">her</span>'} to play or pause, and scroll on ${'<span class="g" data-boy="him">her</span>'} for the next or previous song. Works with the music and video apps Windows knows about.</p>`;
    const pet = $('.pet', el), st = $('.musicst', el), notes = $('.notes', el), now = $('[data-now]', el), play = $('[data-play]', el);
    let on = false, n = 1, iv;
    function draw() {
      pet.src = pic(on ? 'music' : 'plain'); st.classList.toggle('on', on);
      play.innerHTML = on ? `${ic('pause')}pause` : `${ic('play')}play`;
      now.textContent = on ? `song ${n} is playing` : 'nothing is playing';
    }
    function toggle() {
      on = !on; draw(); clearInterval(iv);
      if (on) { L.bubble(st, pick(['this song is a bop!', 'ooh, i like this one', 'dance break!']), 2400); if (!L.reduce) iv = setInterval(() => { const s = h(`<span style="left:${20 + Math.random() * 60}%">${ic('note')}</span>`); notes.appendChild(s); setTimeout(() => s.remove(), 2000); }, 500); }
    }
    play.onclick = toggle;
    pet.addEventListener('auxclick', e => { if (e.button === 1) { e.preventDefault(); toggle(); } });
    pet.addEventListener('mousedown', e => { if (e.button === 1) e.preventDefault(); });
    pet.addEventListener('wheel', e => { if (!on) return; e.preventDefault(); n = Math.max(1, n + (e.deltaY > 0 ? 1 : -1)); draw(); L.bubble(st, e.deltaY > 0 ? 'next song!' : 'going back!', 1200); }, { passive: false });
    $('[data-next]', el).onclick = () => { n++; draw(); };
    $('[data-prev]', el).onclick = () => { n = Math.max(1, n - 1); draw(); };
    L.onGender(draw);
  };

  /* ============ 9. Stay active (keeps your PC awake) ============ */
  demos.stay = el => {
    el.innerHTML = `
      <div class="stayd">
        <div class="screenbox">
          <div class="doc"><span>My essay: the water cycle. Water evaporates from oceans and </span><mark>rises as vapour</mark><span class="caret"></span></div>
          <div class="cursor" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M5 3l14 8-6 1.5L10 19z" fill="#fff" stroke="#3A2418" stroke-width="1.6" stroke-linejoin="round"/></svg></div>
          <div class="sleepveil" hidden>${ic('moon')} the screen went to sleep</div>
        </div>
        <div>
          <label class="tog big"><input type="checkbox" data-on> Stay active</label>
          <div class="row" role="radiogroup" aria-label="How" style="margin:10px 0"><button class="chip on" data-how="both">glide + key taps</button><button class="chip" data-how="glide">glide only</button><button class="chip" data-how="keys">key taps only</button></div>
          <div class="keys" aria-hidden="true"><kbd>F13</kbd><kbd>F14</kbd><kbd class="f15">F15</kbd><kbd class="arrow">&larr;</kbd><kbd class="arrow">&rarr;</kbd></div>
          <button class="chip" data-away>${ic('timer')}Step away from the PC</button>
          <p class="hint" data-s style="margin:10px 0 0"></p>
        </div>
      </div>`;
    const on = $('[data-on]', el), cur = $('.cursor', el), f15 = $('.f15', el), s = $('[data-s]', el), veil = $('.sleepveil', el);
    let how = 'both', away = false, t1, t2, ang = 0, raf;
    function stop() { clearTimeout(t1); clearInterval(t2); cancelAnimationFrame(raf); cur.style.transform = ''; f15.classList.remove('tap'); }
    function run() {
      stop(); veil.hidden = true;
      if (!away) { s.textContent = on.checked ? 'On. While you are here, nothing moves. Step away to see what happens.' : 'Off. Your PC sleeps on its usual timer.'; return; }
      if (!on.checked) { s.textContent = 'You stepped away... and the PC went to sleep.'; t1 = setTimeout(() => veil.hidden = false, 1500); return; }
      s.textContent = 'You are away. After 15 s (you pick 15 s to 5 min) it keeps the PC awake. Your text and selection stay exactly as they were.';
      t1 = setTimeout(() => {
        if (how !== 'keys' && !L.reduce) { const loop = () => { ang += .03; cur.style.transform = `translate(${Math.cos(ang) * 40}px, ${Math.sin(ang) * 22}px)`; raf = requestAnimationFrame(loop); }; loop(); }
        if (how !== 'glide') t2 = setInterval(() => { f15.classList.remove('tap'); void f15.offsetWidth; f15.classList.add('tap'); }, 1400);
      }, 1200);
    }
    on.onchange = run;
    $$('[data-how]', el).forEach(b => b.onclick = () => { how = b.dataset.how; $$('[data-how]', el).forEach(x => x.classList.toggle('on', x === b)); run(); });
    const awayBtn = $('[data-away]', el);
    awayBtn.onclick = () => { away = !away; awayBtn.innerHTML = away ? `${ic('wave')}I'm back` : `${ic('timer')}Step away from the PC`; run(); };
    run();
  };

  /* ============ 10. Languages ============ */
  demos.lang = el => {
    const LANGS = [['English', 'home'], ['Hinglish', 'lang-hinglish'], ['Gujarati', 'lang-gujarati'], ['हिन्दी', 'lang-hindi'], ['मराठी', 'lang-marathi'], ['தமிழ்', 'lang-tamil']];
    el.innerHTML = `<div class="row" role="tablist" style="justify-content:center;margin-bottom:12px">${LANGS.map((l, i) => `<button class="chip${i ? '' : ' on'}" role="tab" aria-selected="${!i}" data-f="${l[1]}" lang="${['en', 'hi-Latn', 'gu-Latn', 'hi', 'mr', 'ta'][i]}">${l[0]}</button>`).join('')}</div>
      <div class="shotwrap"><img class="shot" src="${img('tour/home.webp')}" alt="Lumi's home panel in English" width="372" height="552" loading="lazy"></div>`;
    const im = $('.shot', el);
    LANGS.forEach(l => { const p = new Image(); p.src = img(`tour/${l[1]}.webp`); });
    $$('[data-f]', el).forEach(b => b.onclick = () => {
      $$('[data-f]', el).forEach(x => { x.classList.toggle('on', x === b); x.setAttribute('aria-selected', x === b); });
      im.src = img(`tour/${b.dataset.f}.webp`); im.alt = `Lumi's home panel in ${b.textContent}`;
    });
  };

  /* ============ 11. Her home: click the real panel ============ */
  demos.panel = el => {
    // hot spots over the real home screenshot (372 x 552), in percent
    const Q = [['Feed', 9.7, 39.5, 18.3, 'food', 'care'], ['Play', 29.6, 39.5, 18.3, 'play', 'games'], ['Photo', 49.5, 39.5, 18.3, null, 'life'], ['Chat', 69.6, 39.5, 21, 'chat', 'chat']];
    const T = [['Food & care', 'food', 'care'], ['Wardrobe', 'wardrobe', 'wardrobe'], ['Play', 'play', 'games'], ['Mochi', 'mochi', 'mochi'], ['Photos', 'photos', 'life'], ['Reminders', 'reminders', 'helpers'], ['To-do & notes', 'todo', 'helpers'], ['Exams', 'exams', 'exam'], ['Water', 'water', 'helpers']];
    const MORE = [['Breaks & focus', 'focus', 'focus'], ['Music', 'music', 'music'], ['Me', 'me', 'feelings'], ['My diary', 'd-diary', 'helpers'], ['Settings', 'settings', 'settings']];
    const col = [9.1, 35.8, 62.4], rowY = [46.7, 63, 79.3];
    el.innerHTML = `
      <div class="explorer">
        <div class="pv">
          <div class="shotwrap"><div class="pvbox"><img class="shot" data-main src="${img('tour/home.webp')}" alt="Lumi's home panel" width="372" height="552"><div class="hots"></div></div></div>
          <button class="chip backb" data-back hidden>${ic('back')}Back to her home</button>
        </div>
        <div class="pvside">
          <p class="hint"><b>Right-click Lumi</b> (or click the Lumi icon by the clock) and her home opens. Click any tile on the picture to peek inside, just like the app.</p>
          <div class="pvinfo card" data-info><h4>Her home</h4><p>Tummy, mood, friendship and battery at the top. Feed, Play, Photo and Chat are one click away, then a tile for every feature. Scroll the panel for the rest:</p></div>
          <div class="row" data-more style="margin-top:12px"></div>
        </div>
      </div>`;
    const INFO = {
      food: 'Snacks fill her tummy. When she is sick, Medicine and a blanket appear here; for baby Lumi, a warm milk bottle and a lullaby.',
      wardrobe: 'Outfits and Hats & accessories. Locked looks open with friendship or early with carrot coins.',
      play: 'Eleven games with easy / normal / hard and up to 3 stars, plus "play live with a friend".',
      mochi: 'Her pet buddy: a bunny, puppy or kitten with its own tummy and mood. Teach it to sit, spin and jump.',
      photos: 'Her photo album: she snaps big moments, or press Take a photo.',
      reminders: 'Turn her reminders on or off, and add your own with a quick tag or a day and time.',
      todo: 'To-do list, sticky notes and your class timetable (she reminds you 10 minutes before a class).',
      exams: 'Add exams for a countdown, a study planner and exam mode with the distraction guard.',
      water: 'Glasses today, your daily goal, and +1 glass.',
      focus: 'Take a break, Focus (25 + 5), Breathe, Stretch with me, focus stats and focus sounds.',
      music: 'Play, pause and skip, and the shortcuts: middle-click her or scroll on her.',
      chat: 'Lumi Chat is optional and off until you turn it on.',
      me: 'Her personality, memories, your week, how you feel today and the family tree.',
      'd-diary': 'Her own little diary about your day. Your private diary (with a PIN or Windows Hello) opens from the My diary tile.',
      room: 'Her room: put out decorations and spend carrot coins in the shop.',
      settings: 'Eight short pages: look & language, behaviour, care & health, weather & birthday, friends & gifts, privacy, moods & seasons, backup & help.',
    };
    const main = $('[data-main]', el), hots = $('.hots', el), back = $('[data-back]', el), info = $('[data-info]', el);
    const tour = el.dataset.tourBase ?? '';
    function open(name, page, ch) {
      if (!page) { info.innerHTML = `<h4>Photo</h4><p>Takes a photo of her right now and saves it to her album.</p>`; L.heartsOn(main, 5); return; }
      main.src = img(`tour/${page}.webp`); main.removeAttribute('width'); main.removeAttribute('height'); main.alt = `Lumi's ${name} page`;
      hots.hidden = true; back.hidden = false;
      info.innerHTML = `<h4>${name}</h4><p>${INFO[page] || ''}</p>${ch ? `<a class="chip" href="${tour}#${ch}">${ic('compass')}How to use it</a>` : ''}`;
      if (L.gender === 'boy') info.querySelector('p').textContent = info.querySelector('p').textContent.replace(/\bshe\b/g, 'he').replace(/\bShe\b/g, 'He').replace(/\bher\b/g, 'his').replace(/\bHer\b/g, 'His');
    }
    back.onclick = () => { main.src = img('tour/home.webp'); main.alt = "Lumi's home panel"; hots.hidden = false; back.hidden = true; info.innerHTML = '<h4>Her home</h4><p>Pick another tile.</p>'; };
    const hs = (name, x, y, w, hh, page, ch) => { const b = h(`<button class="hot" style="left:${x}%;top:${y}%;width:${w}%;height:${hh}%" aria-label="Open ${name}"></button>`); b.onclick = () => open(name, page, ch); hots.appendChild(b); };
    Q.forEach(q => hs(q[0], q[1], q[2], q[3], 5.8, q[4], q[5]));
    T.forEach((t, i) => hs(t[0], col[i % 3], rowY[Math.floor(i / 3)], 24.2, 14.5, t[1], t[2]));
    MORE.forEach(m => { const b = h(`<button class="chip">${m[0]}</button>`); b.onclick = () => open(m[0], m[1], m[2]); $('[data-more]', el).appendChild(b); });
  };

  document.addEventListener('DOMContentLoaded', () => {
    $$('[data-demo]').forEach(el => { const f = demos[el.dataset.demo]; if (f) try { f(el); } catch (e) { console.error('demo', el.dataset.demo, e); } });
    L.setGender(L.gender);   // words inside the demos follow the girl / boy switch too
  });
})();
