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

let ZT = [];
const LOCK = '<svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true"><rect x="5" y="10" width="14" height="11" rx="3" fill="currentColor"/><path d="M8 10V7a4 4 0 0 1 8 0v3" fill="none" stroke="currentColor" stroke-width="2.6"/></svg>';
SFX.boop = i => tone([[430 + (i % 8) * 55, 0, .09], [640 + (i % 8) * 55, .07, .16]], 'sine', .12);
SFX.pop = () => tone([[300, 0, .08], [900, .05, .2]], 'triangle', .14);
function go(s, arg) {
  ZT.forEach(clearTimeout); ZT = [];
  try { speechSynthesis.cancel(); } catch (e) { }
  clearInput(); RT.waitNext = null; document.body.dataset.screen = s; closeModal();
  SCR[s](arg); enliven(); window.scrollTo(0, 0);
}
function modal(html) { const m = $('#modal'); m.innerHTML = `<div class="mbox">${html}</div>`; m.classList.add('on'); return m; }
function closeModal() { const m = $('#modal'); if (m) { m.classList.remove('on'); m.innerHTML = ''; } }

const SCR = {};

SCR.welcome = () => {
  let pickB = P.buddy || 'lion';
  const title = 'גן החיות של החשבון'; let k = 0;
  app().innerHTML = `<div class="hero">${jungleSvg()}<div class="herofaces">${BUDDIES.map((b, i) => `<div class="hf" style="--i:${i}">${animal(b, 'happy', 'wave')}</div>`).join('')}</div></div>
  <main class="wrap"><div class="card wcard">
    <h1 class="drop" aria-label="${title}">${title.split(' ').map(w => `<span class="wd">${[...w].map(ch => `<span style="--k:${k++}">${ch}</span>`).join('')}</span>`).join(' ')}</h1>
    <p class="lead">לומדים חיסור, חילוק ושברים, צעד אחרי צעד. על כל הצלחה מקבלים מטבעות, ואיתם מאמצים חיות לגן החיות.</p>
    <label for="nm">איך קוראים לך?</label>
    <input id="nm" maxlength="14" autocomplete="off" placeholder="השם שלך" value="${esc(P.name)}">
    <p class="lab2">בחרי חבר שילווה אותך:</p>
    <div class="budpick">${BUDDIES.map(b => `<button class="bp ${b === pickB ? 'on' : ''}" data-b="${b}">${animal(b, b === pickB ? 'happy' : '')}<span>${SPECIES[b].name}</span></button>`).join('')}</div>
    <button class="btn main big" id="startb">יוצאים לדרך!</button>
  </div></main>`;
  $('.budpick').onclick = e => {
    const b = e.target.closest('.bp'); if (!b) return; pickB = b.dataset.b;
    document.querySelectorAll('.bp').forEach(x => { x.classList.toggle('on', x === b); x.querySelector('.ani').outerHTML = animal(x.dataset.b, x === b ? 'happy' : '', x === b ? 'cheer' : ''); });
    enliven();
    SFX.boop(BUDDIES.indexOf(pickB));
  };
  $('.herofaces').onclick = e => { const h = e.target.closest('.hf'); if (!h) return; pose(h, Math.random() < .5 ? 'spin' : 'cheer'); SFX.boop([...h.parentNode.children].indexOf(h)); hearts(h, 3); };
  $('#startb').onclick = () => {
    const v = $('#nm').value.trim();
    if (!v) { shake($('#nm')); $('#nm').focus(); return; }
    P.name = v.slice(0, 14); P.buddy = pickB; if (!P.zoo.includes(pickB)) P.zoo.unshift(pickB); saveP(); SFX.great(); confetti(90, .5, .5); go('map');
  };
};

SCR.map = () => {
  const w = P.world || 'sub', dn = P.daily.d === today() ? P.daily.n : 0;
  const ws = LEVELS.filter(l => l.w === w);
  const rec = ws.find(l => unlocked(l) && (P.stars[l.id] || 0) < 2) || ws[ws.length - 1], ri = ws.indexOf(rec);
  const H = 118, XS = [50, 76, 50, 24], pts = ws.map((l, i) => [XS[i % 4], i * H + 74]), hh = ws.length * H + 44;
  const seg = n => { let d = `M${pts[0][0]} ${pts[0][1]}`; for (let i = 1; i <= n; i++) d += `C${pts[i - 1][0]} ${pts[i - 1][1] + H / 2},${pts[i][0]} ${pts[i][1] - H / 2},${pts[i][0]} ${pts[i][1]}`; return d; };
  const budPos = i => ({ left: `calc(${pts[i][0]}% ${pts[i][0] >= 50 ? '+' : '-'} 56px)`, top: `${pts[i][1] + 36}px` });
  const canZoo = P.coins >= zooPrice() && P.zoo.length < ZOO_ORDER.length, bp = budPos(ri);
  app().innerHTML = `<header class="top">${jungleSvg()}<div class="topin wrap">
      <div class="hello"><div class="bigbud track">${animal(P.buddy, 'happy', 'wave')}</div><div><h1>היי ${nm()}!</h1><p>${dn >= 3 ? 'השלמת את היעד של היום. אלופה!' : `היעד של היום: 3 סיבובים. עשית ${dn}.`}</p></div></div>
      <div class="tools">${coinsChip()}<button class="chip" id="snd">${P.sound ? 'צליל: פועל' : 'צליל: כבוי'}</button></div>
    </div></header>
  <main class="wrap">
    <div class="daily"><div class="dg">${[0, 1, 2].map(i => `<span class="${i < dn ? 'on' : ''}"></span>`).join('')}</div><span>יעד יומי</span>${P.days.streak > 1 ? `<span class="days">${P.days.streak} ימים ברצף</span>` : ''}</div>
    <button class="zoobanner ${canZoo ? 'can' : ''}" id="zoob"><span class="zb3">${P.zoo.slice(-3).map(z => face(z, 'happy')).join('')}</span><span class="zbt"><b>גן החיות שלי</b><small>${canZoo ? 'יש לך מספיק מטבעות לאמץ חיה חדשה!' : `${P.zoo.length} מתוך ${ZOO_ORDER.length} חיות כבר גרות בו`}</small></span><span class="zgo">${canZoo ? GIFT : ''}</span></button>
    <div class="tabs" role="tablist">${WORLDS.map(x => `<button class="tab ${x.id === w ? 'on' : ''} w-${x.id}" data-w="${x.id}" role="tab" aria-selected="${x.id === w}">${face(x.sp)}<b>${x.name}</b><small>${x.d}</small></button>`).join('')}</div>
    <div class="trailmap w-${w}" style="height:${hh}px">
      <svg class="trailsvg" viewBox="0 0 100 ${hh}" preserveAspectRatio="none" aria-hidden="true"><path class="tp0" d="${seg(ws.length - 1)}"/><path class="tpd" d="${seg(ws.length - 1)}"/>${ri > 0 ? `<path class="tp1" d="${seg(ri)}"/>` : ''}</svg>
      ${ws.slice(0, -1).map((l, i) => `<div class="dec" style="left:${(pts[i][0] + pts[i + 1][0]) / 2 > 50 ? 10 : 90}%;top:${pts[i][1] + H / 2}px">${DECOR[WORLD_DECOR[w][i % 3]]}</div>`).join('')}
      ${ws.map((l, i) => {
        const u = unlocked(l), st = P.stars[l.id] || 0, [x, y] = pts[i], L = x >= 50;
        return `<button class="tnode ${u ? '' : 'lock'} ${l === rec ? 'next' : ''} ${st === 3 ? 'gold' : ''}" data-l="${l.id}" style="left:${x}%;top:${y}px" aria-label="שלב ${i + 1}: ${l.name}${u ? '' : ' (נעול)'}">${u ? i + 1 : LOCK}</button>
        ${st ? `<div class="tstars" style="left:${x}%;top:${y + 34}px">${starRow(st)}</div>` : ''}
        <button class="tlab ${L ? 'L' : 'R'} ${u ? '' : 'lock'}" data-l="${l.id}" tabindex="-1" style="top:${y}px;${L ? `right:calc(${100 - x}% + 46px);max-width:calc(${x}% - 52px)` : `left:calc(${x}% + 46px);max-width:calc(${100 - x}% - 52px)`}"><b>${l.name}</b>${l === rec ? `<small>${l.goal}</small>` : ''}</button>`;
      }).join('')}
      <div class="mapbud track" id="mapbud" style="left:${bp.left};top:${bp.top}">${animal(P.buddy, 'happy')}</div>
    </div>
    <div class="foot"><button class="btn ghost" id="parb">אזור הורים</button></div>
  </main>`;
  $('.tabs').onclick = e => { const t = e.target.closest('.tab'); if (!t) return; P.world = t.dataset.w; saveP(); SFX.tap(); go('map'); };
  let busy = false;
  $('.trailmap').onclick = e => {
    const n = e.target.closest('[data-l]'); if (!n || busy) return; const L = LV[n.dataset.l], i = ws.indexOf(L), node = $(`.tnode[data-l="${L.id}"]`);
    if (!unlocked(L)) { shake(node); SFX.no(); const lab = $(`.tlab[data-l="${L.id}"]`); if (!lab.querySelector('small')) lab.insertAdjacentHTML('beforeend', '<small>נפתח אחרי השלב הקודם</small>'); return; }
    busy = true; SFX.tap();
    const b = $('#mapbud'), t = budPos(i), far = i !== ri && !reduced();
    if (far) { const r = b.querySelector('.ani')._rig; if (r) { r.ph = undefined; r.run = true; } pose(b, 'walk'); b.style.left = t.left; b.style.top = t.top; } else pose(b, 'cheer');
    ZT.push(setTimeout(() => go('level', L.id), far ? 760 : 420));
  };
  $('#snd').onclick = () => { P.sound = !P.sound; saveP(); go('map'); };
  $('.bigbud').onclick = () => { pose($('.bigbud'), 'spin'); SFX.whee(); hearts($('.bigbud'), 3); };
  $('#zoob').onclick = () => go('zoo');
  $('#parb').onclick = () => go('parent');
  const nx = $('.tnode.next'); if (nx && ri > 2) nx.scrollIntoView({ block: 'center' });
};

SCR.level = id => {
  const L = LV[id], s = P.stars[id] || 0, seen = P.seen[id];
  app().innerHTML = `<div class="bar0 wrap"><button class="chip" id="back">חזרה למפה</button>${coinsChip()}</div>
  <main class="wrap"><div class="card lvcard w-${L.w}">
    <div class="lvface track">${animal(WN[L.w].sp, 'happy', 'wave')}</div>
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
    <div class="ltext"><div class="lbud track">${animal(P.buddy, 'happy')}</div><p>${mathify(c.x)}</p><button class="spk" id="spk" aria-label="הקראה">${SPK}</button></div>
    <div class="row">${i > 0 ? '<button class="btn" id="prev">הקודם</button>' : ''}<button class="btn main big" id="nextb">${last ? 'בואי נתרגל!' : 'הבא'}</button></div>
  </div></main>`;
  $('#back').onclick = () => go('level', id);
  $('#spk').onclick = () => speakHtml(c.x);
  if (i > 0) $('#prev').onclick = () => go('lesson', { id, i: i - 1 });
  // השיעור זז: המקל מתפרק, העשרת עפה לטור שלה, האגוזים נוחתים בצלחות
  const vis = $('.lvis'), fx = c.fx;
  if (fx === 'break') { const st = vis.querySelector('.sticks').getBoundingClientRect(), from = { left: st.left - 28, top: st.top, width: 20, height: st.height }; vis.querySelectorAll('.cube.new').forEach((q, k) => flipFrom(q, from, { fy: st.top + (k + .5) * st.height / 10, delay: 350 + k * 70, s0: .55, d: 600 })); }
  else if (Array.isArray(fx) && fx[0] === 'ten') flipFrom(vis.querySelector(`.vb[data-c="${fx[1]}"] b`), vis.querySelector(`.vt[data-c="${fx[1] + 1}"]`).getBoundingClientRect(), { delay: 350, s0: .7, arc: 24, d: 700 });
  else if (fx === 'deal') { const br = vis.querySelector('.bowl').getBoundingClientRect(); vis.querySelectorAll('.plate').forEach((pl, h) => flipFrom(pl.lastElementChild, br, { delay: 350 + h * 130, arc: 28, s0: .9, d: 600 })); }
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
      <div class="buddyrow"><div class="buddy track" id="buddy">${animal(P.buddy)}</div><div class="bubble" id="bubble" aria-live="polite"></div><button class="spk" id="spk" aria-label="הקראה">${SPK}</button></div>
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
    <div class="dbud">${animal(P.buddy, 'happy', 'dance')}</div>
    ${starRow(stars, true)}
    <h1>${titles[stars]}</h1>
    <p class="lead">${nm()}, ענית נכון מהניסיון הראשון על ${clean} מתוך ${total}. ${clean < total ? 'וגם בשאלות שנעזרת בהן, למדת משהו חדש.' : ''}</p>
    <div class="gains"><span>${COIN} +${RT.coins + bonus} מטבעות</span>${first ? '<span>בונוס שלב ראשון: +10</span>' : ''}${daily ? '<span>השלמת את היעד היומי: +5</span>' : ''}${newLv ? `<span class="new">נפתח שלב חדש: ${newLv.name}</span>` : ''}</div>
    ${stars < 3 ? '<p class="small">כדי לקבל שלושה כוכבים: כל התשובות נכונות מהניסיון הראשון, בלי רמזים.</p>' : ''}
    ${P.coins >= zooPrice() && P.zoo.length < ZOO_ORDER.length ? `<button class="btn zoo" id="toZoo">${GIFT}יש לך מספיק מטבעות לאמץ חיה!</button>` : ''}
    <div class="row">${brk ? '<button class="btn main big" id="brk">הפסקת תנועה קצרה</button>' : ''}<button class="btn ${brk ? '' : 'main big'}" id="again">עוד סיבוב</button>${nx && unlocked(nx) ? `<button class="btn" id="nextl">לשלב הבא</button>` : ''}<button class="btn ghost" id="tomap">למפה</button></div>
  </div></main>`;
  SFX.win(); confetti(140, .5, .25); fireworks(stars + 3);
  for (let i = 0; i < stars; i++) ZT.push(setTimeout(() => SFX.pop(), 250 * i + 150));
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
    <div class="ring"><svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="54" fill="none" stroke="var(--line)" stroke-width="8"/><circle class="rg" cx="60" cy="60" r="54" fill="none" stroke="var(--acc)" stroke-width="8" stroke-linecap="round" pathLength="100" stroke-dasharray="100" transform="rotate(-90 60 60)"/></svg><div class="rface">${animal(m[1], 'happy', 'dance')}</div></div>
    <p class="lead">${m[2]}</p>
    <p class="small">הפסקה קטנה עוזרת למוח להתרכז אחר כך.</p>
    <div class="row"><button class="btn main big" id="did">סיימתי!</button></div>
  </div></main>`;
  $('#did').onclick = () => { P.sinceBreak = 0; P.coins += 2; saveP(); SFX.coin(); go('map'); };
};

SCR.zoo = sel => {
  const price = zooPrice(), owned = ZOO_ORDER.filter(z => P.zoo.includes(z)), locked = ZOO_ORDER.filter(z => !P.zoo.includes(z));
  const info = z => !z ? `<div class="zif">${face(P.buddy, 'happy')}</div><div><b>בואי לשחק עם החיות</b><p>אפשר להרים חיה ולהזיז אותה. ליד המים היא תשתה, וכשחיות נפגשות הן משחקות יחד. יש גם כדור!</p></div>`
    : `<div class="zif">${face(z, 'happy')}</div><div><b>${SPECIES[z].name}</b><p>${FACTS[z]}</p>${P.buddy === z ? '<span class="tagb">החבר שלך למסע</span>' : `<button class="btn sm main" data-bud="${z}">לבחור כחבר למסע</button>`}
      <div class="accrow" data-for="${z}">${Object.entries(ACC).map(([id, a]) => { const own = P.accOwned.includes(id), on = P.acc[z] === id; return `<button class="acc ${on ? 'on' : ''} ${own ? 'own' : ''}" data-acc="${id}" aria-label="${a.name}${own ? '' : `, ${ACC_PRICE} מטבעות`}" aria-pressed="${on}"><svg viewBox="${a.vb}">${a.g}</svg><span>${own ? (on ? 'להוריד' : 'ללבוש') : `${COIN}${ACC_PRICE}`}</span></button>`; }).join('')}</div></div>`;
  app().innerHTML = `<div class="bar0 wrap"><button class="chip" id="back">חזרה למפה</button>${coinsChip()}</div>
  <div class="wrap"><h1 class="zt">גן החיות של ${nm()}</h1><p class="lead">${owned.length} מתוך ${ZOO_ORDER.length} חיות כבר גרות כאן.</p></div>
  <p class="swipe">אפשר לגרור את הרקע הצידה כדי לראות את כל הגן</p>
  <div class="hab" id="hab"><div class="habin track">${habitatSvg()}<div class="habfx"></div></div></div>
  <main class="wrap">
    <div class="card zinfo" id="zinfo" aria-live="polite">${info(null)}</div>
    ${locked.length ? `<h2>מתנות שמחכות לך</h2><p class="small">בכל מתנה מסתתרת חיה. כל מתנה עולה ${price} מטבעות.</p>
    <div class="shop">${locked.map(z => `<button class="gbox ${P.coins >= price ? 'can' : ''}" data-buy="${z}" aria-label="מתנה, ${price} מטבעות">${GIFT}<span>${COIN} ${price}</span></button>`).join('')}</div>` : '<h2>אימצת את כל החיות!</h2>'}
  </main>`;
  $('#back').onclick = () => go('map');
  zooStart(sel);
  const show = a => {
    document.querySelectorAll('.zani').forEach(x => x.classList.toggle('sel', x === a.el));
    if (a.st === 'nap' || a.st === 'idle' || a.st === 'walk') { toIdle(a); a.next = 2.5; a.rig.play('cheer'); }
    setMood(a, 'happy', 1.6); hearts(a.el); SFX.boop(ZOO_ORDER.indexOf(a.z));
    $('#zinfo').innerHTML = info(a.z);
  };
  Z.onTap = show;
  $('#zinfo').onclick = e => {
    const d = e.target.closest('[data-bud]'); if (d) { P.buddy = d.dataset.bud; saveP(); SFX.step(); $('#zinfo').innerHTML = info(P.buddy); return; }
    const c = e.target.closest('[data-acc]'); if (!c) return;
    const z = c.closest('.accrow').dataset.for, id = c.dataset.acc, a = Z.actors.find(q => q.z === z);
    if (!P.accOwned.includes(id)) {
      if (P.coins < ACC_PRICE) { shake(c); SFX.no(); return; }
      P.coins -= ACC_PRICE; P.accOwned.push(id); P.acc[z] = id; SFX.coin(); confetti(40, .5, .6); const cb = $('#coins b'); if (cb) cb.textContent = P.coins; bumpCoins();
    } else if (P.acc[z] === id) delete P.acc[z]; else P.acc[z] = id;
    saveP(); SFX.pop(); $('#zinfo').innerHTML = info(z);
    if (a) { a.rig.refresh(); if (a.st === 'idle' || a.st === 'walk' || a.st === 'nap') { toIdle(a); a.next = 2.5; a.rig.play('cheer'); } setMood(a, 'happy', 1.6); }
  };
  const shop = $('.shop');
  if (shop) shop.onclick = e => {
    const b = e.target.closest('[data-buy]'); if (!b) return; const z = b.dataset.buy;
    if (P.coins < price) { shake(b); SFX.no(); $('#zinfo').innerHTML = `<div class="zif">${face(P.buddy, 'think')}</div><div><b>חסרים עוד ${price - P.coins} מטבעות</b><p>על כל שאלה שפותרים מקבלים מטבעות. עוד קצת תרגול, והמתנה שלך!</p></div>`; return; }
    P.coins -= price; P.zoo.push(z); saveP();
    modal(`<div class="hatch" id="hatch"><div class="hgift">${GIFT}</div><div class="hani">${animal(z, 'happy', 'cheer')}</div></div><div class="hreveal" id="hrev"><h2>חיה חדשה בגן: ${SPECIES[z].name}!</h2><p>${FACTS[z]}</p><div class="row"><button class="btn main big" id="okm">לגן החיות</button></div></div>`);
    tone([[220, 0, .12], [260, .2, .12], [300, .4, .12], [360, .6, .2]], 'triangle', .1);
    ZT.push(setTimeout(() => { const h = $('#hatch'); if (!h) return; h.classList.add('open'); $('#hrev').classList.add('on'); SFX.win(); confetti(130, .5, .4); enliven(h); const r = h.querySelector('.ani')?._rig; if (r) r.play('dance'); }, reduced() ? 0 : 950));
    $('#okm').onclick = () => go('zoo', z);
  };
  const hb = $('#hab'), foc = Z.actors.find(a => a.z === (sel || P.buddy));
  if (foc) hb.scrollLeft = foc.x * Z.k - hb.clientWidth / 2;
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
      <li><b>מטבעות.</b> 2 על שאלה שנפתרה בלי טעות (רמז אחד מותר), 1 אחרי טעות או אחרי כמה רמזים, ו־1 על שאלת ההמשך. שלושה כוכבים דורשים סיבוב בלי טעויות ובלי רמזים.</li>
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
