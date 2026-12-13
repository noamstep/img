// ===== מסכים =====
const COIN = '<svg class="coin" viewBox="-10 -10 20 20" aria-hidden="true"><circle r="9" fill="#ffc83d"/><circle r="6.4" fill="none" stroke="#e09a00" stroke-width="1.6"/><path d="M-1.5-3.5h3v7h-3z" fill="#e09a00"/></svg>';
const SPK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/><path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round"/></svg>';
const WN = Object.fromEntries(WORLDS.map(w => [w.id, w]));
const app = () => $('#app');
const ymd = d => `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
function starRow(k, big) { return `<span class="stars ${big ? 'big' : ''}" aria-label="${k} כוכבים">${[0, 1, 2].map(i => `<i class="${i < k ? 'on' : ''}" style="--d:${i * .25}s">★</i>`).join('')}</span>`; }
function unlocked(L) { const ws = LEVELS.filter(l => l.w === L.w), k = ws.indexOf(L); if (k <= 0) return true; const p = ws[k - 1]; return (P.stars[p.id] || 0) >= 2 || (P.rounds[p.id] || 0) >= 2; }
function nextLevel(L) { const ws = LEVELS.filter(l => l.w === L.w); return ws[ws.indexOf(L) + 1] || null; }
function zooPrice() { return 15 + 5 * Math.max(0, P.zoo.length - 1); }
function coinsChip() { return `<span class="coins" id="coins">${COIN}<b>${P.coins}</b></span>`; }

function go(s, arg) {
  try { speechSynthesis.cancel(); } catch (e) { }
  clearInput(); RT.waitNext = null; document.body.dataset.screen = s; closeModal();
  SCR[s](arg); window.scrollTo(0, 0);
}
function modal(html) { const m = $('#modal'); m.innerHTML = `<div class="mbox">${html}</div>`; m.classList.add('on'); return m; }
function closeModal() { const m = $('#modal'); if (m) { m.classList.remove('on'); m.innerHTML = ''; } }

const SCR = {};

SCR.welcome = () => {
  let pickB = P.buddy || 'lion';
  app().innerHTML = `<div class="hero">${jungleSvg()}<div class="herofaces">${BUDDIES.map(b => face(b, 'happy')).join('')}</div></div>
  <main class="wrap"><div class="card wcard">
    <h1>גן החיות של החשבון</h1>
    <p class="lead">משחק שמלמד חיסור, חילוק ושברים, צעד אחרי צעד. על כל הצלחה מקבלים מטבעות, ואיתם מאמצים חיות לגן החיות.</p>
    <label for="nm">איך קוראים לך?</label>
    <input id="nm" maxlength="14" autocomplete="off" placeholder="השם שלך" value="${esc(P.name)}">
    <p class="lab2">בחרי חבר שילווה אותך:</p>
    <div class="budpick">${BUDDIES.map(b => `<button class="bp ${b === pickB ? 'on' : ''}" data-b="${b}">${face(b)}<span>${SPECIES[b].name}</span></button>`).join('')}</div>
    <button class="btn main big" id="startb">יוצאים לדרך!</button>
  </div></main>`;
  $('.budpick').onclick = e => { const b = e.target.closest('.bp'); if (!b) return; pickB = b.dataset.b; document.querySelectorAll('.bp').forEach(x => x.classList.toggle('on', x === b)); SFX.tap(); };
  $('#startb').onclick = () => {
    const v = $('#nm').value.trim();
    if (!v) { shake($('#nm')); $('#nm').focus(); return; }
    P.name = v.slice(0, 14); P.buddy = pickB; if (!P.zoo.includes(pickB)) P.zoo.unshift(pickB); saveP(); SFX.great(); go('map');
  };
};

SCR.map = () => {
  const w = P.world || 'sub', dn = P.daily.d === today() ? P.daily.n : 0;
  const ws = LEVELS.filter(l => l.w === w);
  const rec = ws.find(l => unlocked(l) && (P.stars[l.id] || 0) < 2);
  app().innerHTML = `<header class="top">${jungleSvg()}<div class="topin wrap">
      <div class="hello"><div class="bigbud">${face(P.buddy, 'happy')}</div><div><h1>היי ${nm()}!</h1><p>${dn >= 3 ? 'השלמת את היעד של היום. אלופה!' : `היעד של היום: 3 סיבובים. עשית ${dn}.`}</p></div></div>
      <div class="tools">${coinsChip()}<button class="chip" id="snd">${P.sound ? 'צליל: פועל' : 'צליל: כבוי'}</button></div>
    </div></header>
  <main class="wrap">
    <div class="daily"><div class="dg">${[0, 1, 2].map(i => `<span class="${i < dn ? 'on' : ''}"></span>`).join('')}</div><span>יעד יומי</span>${P.days.streak > 1 ? `<span class="days">${P.days.streak} ימים ברצף</span>` : ''}</div>
    <div class="tabs" role="tablist">${WORLDS.map(x => `<button class="tab ${x.id === w ? 'on' : ''} w-${x.id}" data-w="${x.id}" role="tab" aria-selected="${x.id === w}">${face(x.sp)}<b>${x.name}</b><small>${x.d}</small></button>`).join('')}</div>
    <ol class="path w-${w}">${ws.map((l, i) => {
      const u = unlocked(l), s = P.stars[l.id] || 0;
      return `<li><button class="node ${u ? '' : 'lock'} ${l === rec ? 'next' : ''} ${s ? 'played' : ''}" data-l="${l.id}" ${u ? '' : 'aria-disabled="true"'}><span class="num">${i + 1}</span><span class="nt"><b>${l.name}</b><small>${u ? l.goal : 'נפתח אחרי השלב הקודם'}</small></span>${starRow(s)}</button></li>`;
    }).join('')}</ol>
    <div class="foot"><button class="btn" id="zoob">${face(P.zoo[P.zoo.length - 1] || P.buddy)}גן החיות שלי (${P.zoo.length})</button><button class="btn ghost" id="parb">אזור הורים</button></div>
  </main>`;
  $('.tabs').onclick = e => { const t = e.target.closest('.tab'); if (!t) return; P.world = t.dataset.w; saveP(); SFX.tap(); go('map'); };
  $('.path').onclick = e => {
    const n = e.target.closest('.node'); if (!n) return; const L = LV[n.dataset.l];
    if (!unlocked(L)) { shake(n); return; }
    SFX.tap(); go('level', L.id);
  };
  $('#snd').onclick = () => { P.sound = !P.sound; saveP(); go('map'); };
  $('#zoob').onclick = () => go('zoo');
  $('#parb').onclick = () => go('parent');
};

SCR.level = id => {
  const L = LV[id], s = P.stars[id] || 0, seen = P.seen[id];
  app().innerHTML = `<div class="bar0 wrap"><button class="chip" id="back">חזרה למפה</button>${coinsChip()}</div>
  <main class="wrap"><div class="card lvcard w-${L.w}">
    <div class="lvface">${face(WN[L.w].sp, 'happy')}</div>
    <h1>${L.name}</h1><p class="lead">${L.goal}</p>${starRow(s, true)}
    <p class="small">${P.rounds[id] ? `שיחקת ${P.rounds[id]} ${P.rounds[id] === 1 ? 'סיבוב' : 'סיבובים'}.` : 'בכל סיבוב 5 שאלות. אפשר לבקש רמז בכל רגע.'}</p>
    <div class="row">${seen ? `<button class="btn main big" id="playb">לתרגול</button><button class="btn" id="lesb">לראות שוב את השיעור</button>` : `<button class="btn main big" id="lesb">מתחילים בשיעור קצר</button>`}</div>
  </div></main>`;
  $('#back').onclick = () => go('map');
  $('#lesb').onclick = () => go('lesson', { id, i: 0 });
  if (seen) $('#playb').onclick = () => startRound(id);
};

SCR.lesson = ({ id, i }) => {
  const L = LV[id], c = L.lesson[i], last = i === L.lesson.length - 1;
  app().innerHTML = `<div class="bar0 wrap"><button class="chip" id="back">חזרה</button><b class="lt">${L.name}</b><span class="ldots">${L.lesson.map((_, k) => `<span class="${k === i ? 'on' : k < i ? 'done' : ''}"></span>`).join('')}</span></div>
  <main class="wrap"><div class="card lescard">
    <div class="lvis">${(typeof c.v === 'function' ? c.v() : c.v) || ''}</div>
    <div class="ltext"><div class="lbud">${face(P.buddy, 'happy')}</div><p>${mathify(c.x)}</p><button class="spk" id="spk" aria-label="הקראה">${SPK}</button></div>
    <div class="row">${i > 0 ? '<button class="btn" id="prev">הקודם</button>' : ''}<button class="btn main big" id="nextb">${last ? 'בואי נתרגל!' : 'הבא'}</button></div>
  </div></main>`;
  $('#back').onclick = () => go('level', id);
  $('#spk').onclick = () => speakHtml(c.x);
  if (i > 0) $('#prev').onclick = () => go('lesson', { id, i: i - 1 });
  $('#nextb').onclick = () => { SFX.step(); if (last) { P.seen[id] = 1; saveP(); startRound(id); } else go('lesson', { id, i: i + 1 }); };
  RT.waitNext = () => $('#nextb').click();
};

function startRound(id) {
  const L = LV[id], r = P.rounds[id] || 0;
  RT.lv = L; RT.r = r; RT.extra = false; RT.round = [0, 1, 2, 3, 4].map(i => Object.assign(L.gen(i, r), { gi: i })); RT.qi = 0; RT.results = []; RT.coins = 0; RT.streak = 0; RT.t0 = Date.now();
  go('play');
}

SCR.play = () => {
  const L = RT.lv;
  app().innerHTML = `<div class="play w-${L.w}">
    <div class="pbar wrap"><button class="chip x" id="quit" aria-label="יציאה">יציאה</button><div class="trail" id="trail"></div><span class="streak" id="streak"></span>${coinsChip()}</div>
    <div class="wrap pmain">
      <div class="buddyrow"><div class="buddy" id="buddy">${face(P.buddy)}</div><div class="bubble" id="bubble" aria-live="polite"></div><button class="spk" id="spk" aria-label="הקראה">${SPK}</button></div>
      <div class="work" id="work"></div>
    </div>
    <div class="dock"><div class="actsrow"><div class="acts" id="acts"></div><button class="btn hint" id="hintb">רמז</button></div>
    <div class="pad off" id="pad" dir="ltr">${['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'].map(k => `<button data-k="${k}">${k}</button>`).join('')}<button data-k="del" class="del" aria-label="מחיקה">מחק</button><button data-k="ok" class="ok">בדיקה</button></div></div>
  </div>`;
  $('#pad').onclick = e => { const b = e.target.closest('button'); if (b) padKey(b.dataset.k); };
  $('#hintb').onclick = useHint;
  $('#spk').onclick = () => speakHtml($('#bubble').innerHTML + ' ' + ($('#work .part:last-child .qline')?.innerHTML || ''));
  $('#quit').onclick = () => {
    modal(`<p>לצאת מהסיבוב? השאלות של הסיבוב הזה לא יישמרו, אבל המטבעות נשארים.</p><div class="row"><button class="btn main" id="stay">ממשיכים לשחק</button><button class="btn" id="leave">יציאה למפה</button></div>`);
    $('#stay').onclick = closeModal; $('#leave').onclick = () => { saveP(); go('map'); };
  };
  nextQ();
};

function roundDone() {
  const L = RT.lv, total = RT.results.length, clean = RT.results.filter(Boolean).length, miss = total - clean, stars = miss === 0 ? 3 : miss === 1 ? 2 : 1;
  const first = !P.rounds[L.id], before = LEVELS.filter(l => l.w === L.w).map(unlocked);
  const s = P.stats[L.id]; if (s) { s.ms += Date.now() - RT.t0; s.last = today(); }
  P.stars[L.id] = Math.max(P.stars[L.id] || 0, stars); P.rounds[L.id] = (P.rounds[L.id] || 0) + 1;
  let bonus = first ? 10 : 0, daily = false;
  if (P.daily.d !== today()) P.daily = { d: today(), n: 0 };
  P.daily.n++; if (P.daily.n === 3) { bonus += 5; daily = true; }
  if (P.days.last !== today()) { const y = new Date(); y.setDate(y.getDate() - 1); P.days.streak = P.days.last === ymd(y) ? P.days.streak + 1 : 1; P.days.last = today(); }
  P.coins += bonus; P.sinceBreak++; saveP();
  const after = LEVELS.filter(l => l.w === L.w).map(unlocked), newLv = LEVELS.filter(l => l.w === L.w).find((l, i) => after[i] && !before[i]);
  go('done', { clean, total, stars, bonus, daily, newLv, first });
}

SCR.done = ({ clean, total, stars, bonus, daily, newLv, first }) => {
  const L = RT.lv, nx = nextLevel(L), brk = P.sinceBreak >= 2;
  const titles = ['', 'סיימת את הסיבוב!', 'כמעט מושלם!', 'מושלם! שלושה כוכבים!'];
  app().innerHTML = `<main class="wrap"><div class="card donecard w-${L.w}">
    <div class="dbud">${face(P.buddy, 'happy')}</div>
    ${starRow(stars, true)}
    <h1>${titles[stars]}</h1>
    <p class="lead">${nm()}, ענית נכון מהניסיון הראשון על ${clean} מתוך ${total}. ${clean < total ? 'וגם בשאלות שנעזרת בהן, למדת משהו חדש.' : ''}</p>
    <div class="gains"><span>${COIN} +${RT.coins + bonus} מטבעות</span>${first ? '<span>בונוס שלב ראשון: +10</span>' : ''}${daily ? '<span>השלמת את היעד היומי: +5</span>' : ''}${newLv ? `<span class="new">נפתח שלב חדש: ${newLv.name}</span>` : ''}</div>
    ${stars < 3 ? '<p class="small">כדי לקבל שלושה כוכבים: כל התשובות נכונות מהניסיון הראשון, בלי רמזים.</p>' : ''}
    ${P.coins >= zooPrice() ? `<button class="btn zoo" id="toZoo">${face(ZOO_ORDER.find(z => !P.zoo.includes(z)) || 'lion')}יש לך מספיק מטבעות לאמץ חיה!</button>` : ''}
    <div class="row">${brk ? '<button class="btn main big" id="brk">הפסקת תנועה קצרה</button>' : ''}<button class="btn ${brk ? '' : 'main big'}" id="again">עוד סיבוב</button>${nx && unlocked(nx) ? `<button class="btn" id="nextl">לשלב הבא</button>` : ''}<button class="btn ghost" id="tomap">למפה</button></div>
  </div></main>`;
  SFX.win(); confetti(140, .5, .25); setTimeout(() => confetti(80, .2, .35), 400); setTimeout(() => confetti(80, .8, .35), 700);
  $('#again').onclick = () => startRound(L.id);
  $('#tomap').onclick = () => go('map');
  if ($('#nextl')) $('#nextl').onclick = () => go('level', nx.id);
  if ($('#brk')) $('#brk').onclick = () => go('brk', L.id);
  if ($('#toZoo')) $('#toZoo').onclick = () => go('zoo');
};

const MOVES = [
  ['kanga', 'bunny', 'קפצי 5 קפיצות במקום, כמו ארנבת!'], ['giraffe', 'giraffe', 'מתחי את הידיים הכי גבוה שאפשר, כמו ג׳ירפה. ספרי עד 5.'],
  ['bear', 'bear', 'נשמי עמוק 3 פעמים, לאט, כמו דוב ישנוני.'], ['owl', 'owl', 'נפנפי בידיים 10 פעמים, כמו ינשוף שעף.'],
  ['ele', 'elephant', 'רקעי ברגליים 8 פעמים, כמו פיל.'], ['frog', 'frog', 'שבי כמו צפרדע, וקפצי 3 קפיצות קטנות.'], ['cat', 'cat', 'התמתחי כמו חתולה: ידיים קדימה, גב עגול.']
];
SCR.brk = id => {
  const m = pick(MOVES);
  app().innerHTML = `<main class="wrap"><div class="card brkcard">
    <h1>הפסקת חיות!</h1>
    <div class="ring"><svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="54" fill="none" stroke="var(--line)" stroke-width="8"/><circle class="rg" cx="60" cy="60" r="54" fill="none" stroke="var(--acc)" stroke-width="8" stroke-linecap="round" pathLength="100" stroke-dasharray="100" transform="rotate(-90 60 60)"/></svg><div class="rface">${face(m[1], 'happy')}</div></div>
    <p class="lead">${m[2]}</p>
    <p class="small">הפסקה קטנה עוזרת למוח להתרכז אחר כך.</p>
    <div class="row"><button class="btn main big" id="did">סיימתי!</button></div>
  </div></main>`;
  $('#did').onclick = () => { P.sinceBreak = 0; P.coins += 2; saveP(); SFX.coin(); go('map'); };
};

SCR.zoo = () => {
  const price = zooPrice();
  app().innerHTML = `<div class="bar0 wrap"><button class="chip" id="back">חזרה למפה</button>${coinsChip()}</div>
  <main class="wrap"><h1 class="zt">גן החיות של ${nm()}</h1><p class="lead">כל חיה עולה מטבעות. את החיות שאימצת אפשר לבחור כחבר למסע.</p>
  <div class="zoo">${ZOO_ORDER.map(z => {
    const own = P.zoo.includes(z), bud = P.buddy === z;
    return `<div class="zc ${own ? 'own' : ''} ${bud ? 'bud' : ''}"><div class="zf">${face(z, own ? 'happy' : '')}</div><b>${own ? SPECIES[z].name : 'חיה מסתורית'}</b>${own ? (bud ? '<span class="tagb">החבר שלך</span>' : `<button class="btn sm" data-bud="${z}">לבחור כחבר</button>`) : `<button class="btn sm ${P.coins >= price ? 'main' : ''}" data-buy="${z}" ${P.coins >= price ? '' : 'disabled'}>${COIN} ${price}</button>`}</div>`;
  }).join('')}</div></main>`;
  $('#back').onclick = () => go('map');
  $('.zoo').onclick = e => {
    const b = e.target.closest('[data-buy]'), d = e.target.closest('[data-bud]');
    if (b && P.coins >= price) { P.coins -= price; P.zoo.push(b.dataset.buy); saveP(); SFX.win(); confetti(120, .5, .4); go('zoo'); modal(`<div class="newani">${face(b.dataset.buy, 'happy')}</div><p class="lead">${SPECIES[b.dataset.buy].name} הצטרף לגן החיות שלך!</p><div class="row"><button class="btn main" id="okm">יופי!</button></div>`); $('#okm').onclick = closeModal; }
    if (d) { P.buddy = d.dataset.bud; saveP(); SFX.step(); go('zoo'); }
  };
};

SCR.parent = () => {
  const ids = LEVELS.filter(l => P.stats[l.id] && P.stats[l.id].q);
  const totQ = ids.reduce((a, l) => a + P.stats[l.id].q, 0), totC = ids.reduce((a, l) => a + P.stats[l.id].clean, 0), totM = ids.reduce((a, l) => a + P.stats[l.id].ms, 0);
  const errs = {}; ids.forEach(l => Object.entries(P.stats[l.id].err).forEach(([k, v]) => errs[k] = (errs[k] || 0) + v));
  const topE = Object.entries(errs).sort((a, b) => b[1] - a[1]).slice(0, 5), maxE = topE.length ? topE[0][1] : 1;
  app().innerHTML = `<div class="bar0 wrap"><button class="chip" id="back">חזרה למפה</button></div>
  <main class="wrap parent">
    <h1>אזור הורים</h1>
    <p class="lead">ההתקדמות נשמרת בדפדפן הזה בלבד. במכשיר אחר המשחק יתחיל מההתחלה.</p>
    <div class="kpis"><div><b>${totQ}</b><span>שאלות</span></div><div><b>${totQ ? Math.round(totC / totQ * 100) : 0}%</b><span>נכון מהניסיון הראשון</span></div><div><b>${Math.round(totM / 60000)}</b><span>דקות תרגול</span></div><div><b>${P.days.streak || 0}</b><span>ימים ברצף</span></div></div>
    <h2>הטעויות שחוזרות הכי הרבה</h2>
    ${topE.length ? `<div class="ebars">${topE.map(([k, v]) => `<div class="eb"><span>${ERR_NAMES[k] || k}</span><div><i style="width:${v / maxE * 100}%"></i></div><b>${v}</b></div>`).join('')}</div>` : '<p>עוד אין נתונים. אחרי כמה סיבובים יופיע כאן איפה היא מתקשה.</p>'}
    <h2>לפי שלב</h2>
    <div class="scroll"><table class="stack"><thead><tr><th>שלב</th><th>סיבובים</th><th>כוכבים</th><th>נכון מהניסיון הראשון</th><th>רמזים</th></tr></thead><tbody>
    ${LEVELS.filter(l => P.rounds[l.id] || (P.stats[l.id] && P.stats[l.id].q)).map(l => { const s = P.stats[l.id] || { q: 0, clean: 0, hints: 0 }; return `<tr><td>${WN[l.w].name}: ${l.name}</td><td>${P.rounds[l.id] || 0}</td><td>${'★'.repeat(P.stars[l.id] || 0) || '-'}</td><td>${s.q ? Math.round(s.clean / s.q * 100) + '%' : '-'}</td><td>${s.hints}</td></tr>`; }).join('') || '<tr><td colspan="5">עוד לא שיחקו</td></tr>'}
    </tbody></table></div>
    <h2>איך המשחק בנוי</h2>
    <ul class="tips">
      <li><b>שיעור לפני תרגול.</b> כל שלב נפתח בהסבר קצר עם ציור, כרטיס אחרי כרטיס.</li>
      <li><b>פיגומים שנעלמים בהדרגה.</b> בהתחלה המשחק שואל בכל טור "אפשר להוריד?". אחר כך רק מסמן את הטור, ובסוף היא פותרת לבד, והשלבים מוסתרים מאחורי כפתור.</li>
      <li><b>רשימת שלבים קבועה בצד</b> (בחיסור במאונך ובחילוק ארוך), עם השלב הנוכחי מודגש. זה מוריד עומס מהזיכרון העובד.</li>
      <li><b>משוב לפי סוג הטעות.</b> למשל, אם חיסרה את הספרה הקטנה מהגדולה במקום לפרוט, המשחק אומר לה בדיוק את זה.</li>
      <li><b>סיבובים קצרים</b> של 5 שאלות, והפסקת תנועה כל שני סיבובים. מומלץ 10 עד 15 דקות ביום.</li>
      <li><b>שלב נפתח</b> אחרי שני כוכבים, או אחרי שני סיבובים בשלב הקודם, כדי שלא תיתקע.</li>
    </ul>
    <h2>איך כותבים חילוק ארוך בכיתה?</h2>
    <p>בישראל נהוג לכתוב את המחלק מימין למחולק. אם בכיתה שלה כותבים אחרת, אפשר לשנות כאן.</p>
    <div class="seg"><button class="btn sm ${P.ldivSide !== 'left' ? 'on' : ''}" data-side="right">המחלק מימין</button><button class="btn sm ${P.ldivSide === 'left' ? 'on' : ''}" data-side="left">המחלק משמאל</button></div>
    <div class="lvis" style="margin-top:10px"><div class="ldbox">${ldivHTML({ D: [7, 2], d: 3, q: ['2', '4'], lines: [{ t: '6', end: 0, minus: true, ul: true }, { t: '12', end: 1 }], hi: -1, used: 1 })}</div></div>
    <h2>התחלה מחדש</h2>
    <p>כדי למחוק את כל ההתקדמות, כתבו <b>מחיקה</b> ולחצו.</p>
    <div class="row start"><input id="rst" autocomplete="off" aria-label="אישור מחיקה"><button class="btn" id="rstb">מחיקת ההתקדמות</button></div>
  </main>`;
  $('#back').onclick = () => go('map');
  $('.seg').onclick = e => { const b = e.target.closest('[data-side]'); if (b) { P.ldivSide = b.dataset.side; saveP(); go('parent'); } };
  $('#rstb').onclick = () => { if ($('#rst').value.trim() === 'מחיקה') { P = freshP(); saveP(); go('welcome'); } else shake($('#rst')); };
};

// ===== הפעלה =====
function boot(d) {
  if (d && d.P && typeof d.P === 'object') P = Object.assign(freshP(), d.P);
  go(P.name ? 'map' : 'welcome');
}
// התקנה כאפליקציה: עובד רק כשהמשחק מתארח באתר משלו, לא בתוך מסגרת
try { if ('serviceWorker' in navigator && location.protocol === 'https:' && window.top === window) navigator.serviceWorker.register('sw.js').catch(() => { }); } catch (e) { }
window.claude?.hot?.snapshot?.(() => ({ P }));
window.claude?.hot?.ready ? window.claude.hot.ready(boot) : boot(window.claude?.hot?.data ?? {});
