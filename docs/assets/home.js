/* Lumi website: home page (3D scroll story, feature finder, demo tabs) */
(function () {
  const L = window.Lumi, ic = L.ic;
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const ease = t => t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;

  /* ============ feature finder ============ */
  const CATS = [['all', 'Everything', 'list'], ['care', 'Care', 'cookie'], ['life', 'Life & feelings', 'sprout'], ['style', 'Wardrobe', 'shirt'], ['games', 'Games', 'gamepad'], ['friends', 'Friends & chat', 'users'], ['study', 'Study & focus', 'book'], ['helpers', 'Daily helpers', 'alarm'], ['desktop', 'On your desktop', 'pc'], ['settings', 'Settings & privacy', 'gear']];
  const CC = { care: 'var(--c-peach)', life: 'var(--c-mint)', style: 'var(--c-pink)', games: 'var(--c-sun)', friends: 'var(--c-blue)', study: 'var(--c-lav)', helpers: 'var(--c-peach)', desktop: 'var(--c-mint)', settings: 'var(--c-lav)' };
  // [topic, icon, name, what it is, where (steps), tour chapter, extra search words]
  const F = [
    ['care', 'cookie', 'Feed her', 'Cookie, apple, Maggi, chai, chocolate or mango. Snacks fill her tummy and lift her mood.', ['Right-click her', 'Feed'], 'care', 'food snack hungry eat tummy'],
    ['care', 'heart', 'Tummy, mood & friendship', 'Her bars at the top of her home. Friendship grows with care, games and pats, and never resets.', ['Right-click her', 'top of her home'], 'care', 'level hearts stats battery'],
    ['care', 'heartf', 'Head pats', 'Rub the mouse over her hair for hearts. Sometimes she blushes, and too many make her squeal.', ['Rub your mouse on her hair'], 'care', 'pat cuddle touch'],
    ['care', 'pill', 'Sickness & medicine', 'Forget her for a while and she can catch a cold. Medicine and a blanket make her better.', ['Food & care', 'Medicine'], 'care', 'sick cold ill doctor blanket'],
    ['care', 'bottle', 'Baby care', 'Baby Lumi needs a warm milk bottle, and you can rock her to sleep with a lullaby.', ['Food & care', 'Baby care'], 'care', 'milk lullaby infant'],
    ['care', 'shield', 'Real life mode', 'On: feed her every day or she can pass away (only while your PC is on). Off: her tummy stops at 5%.', ['Settings', 'Care & health', 'Life'], 'care', 'starve die hunger 5%'],
    ['care', 'paw', 'Mochi, her buddy', 'A bunny, puppy or kitten with its own tummy and mood. Teach it to sit, spin and jump.', ['Right-click her', 'Mochi'], 'care', 'pet bunny puppy kitten cat dog tricks'],
    ['care', 'gift', 'Daily gift & quests', 'A little gift every day and 3 tiny goals for extra friendship.', ['Right-click her', 'Me', "Today's quests"], 'care', 'quest reward coins'],
    ['life', 'sprout', 'Grow up or stay grown-up', 'Baby, kid, grown-up, then wise old Lumi. Or keep a grown-up Lumi who never ages.', ['Settings', 'Care & health', 'Life cycle'], 'life', 'age baby kid old stork choice'],
    ['life', 'tree', 'Family tree & memories', 'Every Lumi you have raised is remembered.', ['Right-click her', 'Me', 'Memories'], 'life', 'family past generations'],
    ['life', 'camera', 'Photos & life album', 'She snaps big moments at every stage. Set one as wallpaper or share it with a friend.', ['Right-click her', 'Photo or Life album'], 'life', 'picture album wallpaper'],
    ['life', 'heart', 'Feelings', 'Proud, touched, cheeky, shy, bored, hurt. Moods carry over from yesterday. If she is hurt, only a sorry helps.', ['Right-click her', 'How I feel'], 'feelings', 'emotion mood sad happy sorry'],
    ['life', 'brush', 'Personality & hobbies', 'Two traits that change real things (foodie, sleepy, bookworm...). Grown-up her picks a hobby.', ['Right-click her', 'Me', 'Personality'], 'feelings', 'traits hobby painting'],
    ['life', 'question', 'Mood check-ins', 'Rate your day 1 to 5 and see a private weekly mood chart. She is kind on hard days.', ['Right-click her', 'Me', 'How are you?'], 'feelings', 'feel wellbeing chart'],
    ['life', 'cake', 'Birthdays', 'A surprise party on your birthday, and her own birthday every year.', ['Settings', 'Weather & birthday'], 'seasons', 'party cake'],
    ['style', 'shirt', 'Outfits & accessories', '20 outfits and 17 accessories, each in a girl and a boy version.', ['Right-click her', 'Wardrobe'], 'wardrobe', 'clothes dress hat bow cap'],
    ['style', 'snow', 'Weather & festival looks', 'Raincoat in the rain, puffer when cold, plus Diwali, Holi, Uttarayan, Navratri, Christmas and more.', ['Settings', 'Moods, diary & seasons', 'Seasons'], 'seasons', 'diwali holi christmas halloween festival rain snow'],
    ['style', 'key', 'Unlock codes & coins', 'Carrot coins unlock locked looks early; codes open extra packs.', ['Settings', 'Friends & gifts', 'enter a code'], 'wardrobe', 'code pack coins unlock shop'],
    ['style', 'brush', 'Hair colour & size', 'Pick her hair colour and how big she is on screen.', ['Settings', 'Name, look & language'], 'settings', 'resize big small colour color'],
    ['games', 'gamepad', '11 games', 'Snack catch, memory, tic-tac-toe, quiz, Whack-a-Mochi and more, each with easy / normal / hard and stars.', ['Right-click her', 'Play'], 'games', 'play fun break'],
    ['games', 'eye', 'Hide & seek, for real', 'Hiding spots pop up all over your screen, and she says warmer or colder.', ['Play', 'Hide & seek'], 'games', 'seek hide'],
    ['games', 'bell', 'Surprise games', 'Now and then she asks "play with me?".', ['Settings', 'Care & health'], 'games', 'surprise ask'],
    ['friends', 'chat', 'Lumi Chat', 'Optional, 13+, end-to-end encrypted chat with friends you add by a one-time code. Off until you turn it on.', ['Right-click her', 'Chat'], 'chat', 'message friends encrypted'],
    ['friends', 'image', 'Groups, photos, files & voice notes', 'Sent straight from PC to PC; nothing is kept on a server.', ['Chat', 'a chat', 'attach'], 'chat', 'group photo file voice mic'],
    ['friends', 'gamepad', 'Live games & duels', 'Tic-tac-toe, Rock Paper Scissors, Guess my snack, Quick quiz, Lumi says and Hide & seek race.', ['Play', 'play live with a friend'], 'chat', 'multiplayer live duel quiz'],
    ['friends', 'wave', 'Visits', 'Send your Lumi to a friend\'s screen to wave, high-five, dance and swap gifts (only if they let her in).', ['Settings', 'Friends & gifts', 'invite & visit'], 'chat', 'visit friend screen'],
    ['friends', 'heart', 'Missing you', 'A friend\'s Lumi pops over to say they miss you. You choose if and how often.', ['Settings', 'Friends & gifts'], 'chat', 'miss friend'],
    ['study', 'book', 'Exam countdown & planner', 'Add exams: she counts down, spreads your topics over the days and asks how it went.', ['Right-click her', 'Exams', '+ add exam'], 'exam', 'exam test study planner countdown'],
    ['study', 'shield', 'Exam mode guard', 'She closes the distracting sites and apps you pick. YouTube stays allowed for study videos.', ['Exams', '1h / 2h / 3h / until i stop'], 'exam', 'instagram distraction block focus'],
    ['study', 'timer', 'Focus timer', '25 minutes of focus and a 5-minute break, with focus sounds: rain, waves or lo-fi.', ['Right-click her', 'Breaks & focus', 'Focus'], 'focus', 'pomodoro timer sounds'],
    ['study', 'flame', 'Focus streak', 'Days in a row with a focus session. From 2.2, weekends neither break it nor add to it.', ['Breaks & focus', 'Focus stats'], 'focus', 'streak days'],
    ['study', 'leaf', 'Breaks, stretch & breathing', 'Posture at 40 min, stretch at 1 h, a break at 90 min, and a strike at 2 h. Guided breathing too.', ['Right-click her', 'Breaks & focus'], 'focus', 'break stretch breathe posture'],
    ['helpers', 'alarm', 'Reminders', 'Tap a quick tag or pick a day and time. Daily repeats too.', ['Right-click her', 'Reminders'], 'helpers', 'remind alarm calendar date'],
    ['helpers', 'list', 'To-do list', 'Tick things off and she cheers. Finish the list for a little party.', ['Right-click her', 'To-do & notes'], 'helpers', 'todo tasks checklist'],
    ['helpers', 'sticky', 'Sticky notes', 'See-through until you point at them. Resize and save as text.', ['To-do & notes', '+ sticky note'], 'helpers', 'notes'],
    ['helpers', 'calendar', 'Class timetable', 'Add your lectures and she reminds you 10 minutes before each class.', ['To-do & notes', 'timetable'], 'helpers', 'college school lecture schedule'],
    ['helpers', 'drop', 'Water', 'Hourly sip nudges and a daily glass goal. She drinks with you.', ['Right-click her', 'Water'], 'helpers', 'drink hydrate'],
    ['helpers', 'eye', 'Eye rest 20-20-20', 'Look 20 feet away for 20 seconds while she rests her eyes with you. Pick every 1, 1.5 or 2 hours.', ['Settings', 'Moods, diary & seasons', 'Water & eyes'], 'helpers', 'eyes screen'],
    ['helpers', 'book', 'Your diary', 'Write your day with photos, lock it with a PIN or Windows Hello, export a page as PDF.', ['Right-click her', 'My diary'], 'helpers', 'journal diary pin lock pdf'],
    ['helpers', 'moon', 'Bedtime & plan your day', 'Tell her your top 3 in the morning; pick a bedtime and she helps you wind down.', ['Settings', 'Care & health', 'Bedtime'], 'helpers', 'sleep night morning plan'],
    ['desktop', 'note', 'Music reactions', 'Headphones on, vibing to whatever you play. Middle-click her to pause, scroll to skip.', ['Right-click her', 'Music'], 'music', 'song spotify play pause'],
    ['desktop', 'cup', 'Stay active', 'Keeps your PC awake while you\'re away. Taps F15 (a key nothing uses), never arrow keys.', ['Settings', 'Care & health', 'Stay active'], 'stay', 'awake sleep keep mouse'],
    ['desktop', 'bell', 'Notification bubbles', 'Your Windows notifications in a cute bubble (optional).', ['Settings', 'How she behaves'], 'desktop', 'notifications'],
    ['desktop', 'home', 'Wanders & climbs windows', 'She walks around, perches on window edges and naps when you step away.', ['Settings', 'How she behaves'], 'desktop', 'walk climb wander'],
    ['desktop', 'eyeoff', 'Quiet on calls', 'Silent during Teams, Zoom or Meet calls and your quiet hours.', ['Settings', 'How she behaves', 'Quiet & comfort'], 'desktop', 'meeting call quiet hours'],
    ['desktop', 'sun', 'Weather', 'Optional: she knows when it rains or gets hot where you are.', ['Settings', 'Weather & birthday'], 'seasons', 'rain hot city'],
    ['settings', 'globe', 'Languages', 'English, Hinglish and Gujarati, plus a panel in हिन्दी, मराठी and தமிழ்.', ['Settings', 'Name, look & language', 'Language'], 'languages', 'hindi gujarati marathi tamil hinglish language'],
    ['settings', 'save', 'Backups', 'Back up and restore any time. A weekly copy goes to Documents\\Lumi\\Backups.', ['Settings', 'Backup & help'], 'settings', 'backup restore new pc'],
    ['settings', 'eyeoff', 'Hidden in screen share', 'She is invisible in screenshots, recordings and calls by default.', ['Settings', 'Privacy & Windows'], 'settings', 'privacy screenshot share record'],
    ['settings', 'keyboard', 'Hide her: Ctrl+Alt+L', 'Hide or bring her back any time, or use the tray icon by the clock.', ['Ctrl + Alt + L'], 'settings', 'hide shortcut tray'],
    ['settings', 'refresh', 'Updates & the tour', 'Downloaded from this site? One-click updates. Replay the first-day tour any time.', ['Settings', 'Backup & help'], 'settings', 'update tour help'],
    ['settings', 'bolt', 'Light mode & battery saver', 'The lightest setup for older PCs, and less movement when unplugged.', ['Settings', 'Moods, diary & seasons'], 'settings', 'slow pc performance battery'],
  ];
  function finder() {
    const q = $('#q'), grid = $('#fgrid'), cats = $('#cats'), count = $('#count');
    if (!grid) return;
    let cat = 'all', expanded = false;
    CATS.forEach(([k, n, i]) => {
      const b = document.createElement('button'); b.className = 'chip' + (k === 'all' ? ' on' : ''); b.innerHTML = ic(i) + n; b.setAttribute('aria-pressed', k === 'all');
      b.onclick = () => { cat = k; expanded = true; $$('.chip', cats).forEach(x => { x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', x === b); }); draw(); };
      cats.appendChild(b);
    });
    const esc = s => s.replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c]);
    const OBJ = /\b(Feed|feed|Forget|make|rock|Tell|Hide|bring|Right-click|let|pats make|too many make) his\b/g;
    const boyify = s => L.gender !== 'boy' ? s : s.replace(/\bshe\b/g, 'he').replace(/\bShe\b/g, 'He').replace(/\bherself\b/g, 'himself').replace(/\bher\b/g, 'his').replace(/\bHer\b/g, 'His').replace(OBJ, '$1 him').replace('Grown-up his picks', 'Grown-up, he picks');
    function draw() {
      const words = q.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
      const hits = F.filter(f => (cat === 'all' || f[0] === cat) && words.every(w => (f[2] + ' ' + f[3] + ' ' + f[4].join(' ') + ' ' + f[6]).toLowerCase().includes(w)));
      const limit = expanded || words.length || cat !== 'all' ? hits.length : 12;
      const mark = s => { let out = esc(s); words.forEach(w => { if (w.length > 1) out = out.replace(new RegExp('(' + w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')', 'ig'), '<mark>$1</mark>'); }); return out; };
      grid.innerHTML = hits.slice(0, limit).map(f => `
        <a class="fc" href="tour/#${f[5]}" style="--fcc:${CC[f[0]]}">
          <div class="top"><i>${ic(f[1])}</i><h3>${mark(boyify(f[2]))}</h3></div>
          <p>${mark(boyify(f[3]))}</p>
          <p class="path">${f[4].map(s => `<span>${esc(boyify(s))}</span>`).join('<span class="arr">›</span>')}</p>
          <span class="more">How to use it ${ic('chev')}</span>
        </a>`).join('') || `<p class="count">Nothing found for "${esc(q.value)}". Try another word, or take the <a href="tour/">guided tour</a>.</p>`;
      count.textContent = words.length || cat !== 'all' ? `${hits.length} feature${hits.length === 1 ? '' : 's'} found` : `${F.length} features · showing ${limit}`;
      let more = $('.showall');
      if (limit < hits.length) { if (!more) { more = document.createElement('button'); more.className = 'btn ghost showall'; more.textContent = `Show all ${F.length} features`; more.onclick = () => { expanded = true; draw(); }; grid.after(more); } }
      else more?.remove();
    }
    q.addEventListener('input', draw);
    L.onGender(draw);
  }

  /* ============ demo tabs ============ */
  function tabs() {
    const ts = $$('.ptabs [role=tab]');
    ts.forEach((t, i) => {
      t.addEventListener('click', () => select(t));
      t.addEventListener('keydown', e => {
        if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
        const n = ts[(i + (e.key === 'ArrowRight' ? 1 : ts.length - 1)) % ts.length]; n.focus(); select(n);
      });
      t.tabIndex = t.getAttribute('aria-selected') === 'true' ? 0 : -1;
    });
    function select(t) {
      ts.forEach(x => { const on = x === t; x.setAttribute('aria-selected', on); x.tabIndex = on ? 0 : -1; $('#' + x.getAttribute('aria-controls')).hidden = !on; });
      const ex = $('#' + t.getAttribute('aria-controls') + ' .explorer'); if (ex) ex.classList.add('pulse');
    }
  }

  document.addEventListener('DOMContentLoaded', () => {
    const track = $('#track'); if (track) track.innerHTML += track.innerHTML;
    finder(); tabs();
  });
})();
