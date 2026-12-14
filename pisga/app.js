// המסכים של האפליקציה. כל מסך הוא פונקציה שמחזירה HTML, והפעולות מגיעות דרך data-act.
import * as E from './engine.js';
import { fmt } from './mathx.js';
import { WEEKS, STAGES, skillsOf, skillById, makeQ, READY_WEEKS } from './content.js';
import { scene, icon } from './art.js';

const app = document.getElementById('app');
const store = (() => {
  try { localStorage.setItem('pisga.t', '1'); localStorage.removeItem('pisga.t'); return localStorage; }
  catch (e) { const m = {}; return { getItem: k => (k in m ? m[k] : null), setItem: (k, v) => { m[k] = v; } }; }
})();
const qs = new URLSearchParams(location.search);
const today = () => qs.get('date') || E.iso(new Date());       // ‎?date= משמש לבדיקות
let S = E.load(store, today());
const persist = () => E.save(store, S);
let V = { name: 'home' };
let timer = null;
let boot = E.settle(S, today());                 // מה קרה לרצף מאז הביקור הקודם

const nf = n => Number(n).toLocaleString('he-IL');
const dm = s => { const d = E.parse(s); return `${d.getDate()}.${d.getMonth() + 1}`; };
const clock = secs => `${Math.floor(secs / 60)}:${String(Math.floor(secs % 60)).padStart(2, '0')}`;
const DAYS = ['א', 'ב', 'ג', 'ד', 'ה', 'ו', 'ש'];
const stageOf = w => STAGES.find(s => s.id === WEEKS[w - 1].stage);
const esc = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
// שאלה שהיא רק "חשבי: ביטוי" מוצגת בשתי שורות: הוראה קצרה, ומתחתיה הביטוי משמאל לימין בגודל שנכנס למסך
function qHtml(q) {
  const m = /^([^$]{2,26}?):? \$([^$]+)\$(\??)$/.exec(q.q);
  if (!m) return `<div class="q-text">${fmt(q.q)}</div>`;
  const len = m[2].replace(/[{}^]/g, '').length, size = len <= 16 ? 32 : len <= 23 ? 27 : len <= 30 ? 23 : len <= 38 ? 19 : 17;
  return `<div class="q-text solo"><span class="q-label">${m[1]}${m[3] || ':'}</span><div class="q-math" style="font-size:${size}px">${fmt('$' + m[2] + '$')}</div></div>`;
}
const starsHtml = n => `<span class="stars" aria-label="${n} מתוך 3 כוכבים">${[1, 2, 3].map(i => `<span class="${i <= n ? 'got' : ''}">${icon('star', 15)}</span>`).join('')}</span>`;

function go(name, data = {}) { clearInterval(timer); V = { name, ...data }; draw(); window.scrollTo(0, 0); }
function toast(msg) {
  document.querySelector('.toast')?.remove();
  const t = document.createElement('div'); t.className = 'toast'; t.setAttribute('role', 'status'); t.textContent = msg;
  document.body.appendChild(t); setTimeout(() => t.remove(), 3200);
}

/* ───── צליל ───── */
let actx = null;
function beep(kind) {
  if (!S.sound) return;
  try {
    actx = actx || new (window.AudioContext || window.webkitAudioContext)();
    const notes = kind === 'ok' ? [660, 880] : kind === 'done' ? [523, 659, 784, 1047] : [300, 240];
    notes.forEach((f, i) => {
      const o = actx.createOscillator(), g = actx.createGain(), t = actx.currentTime + i * 0.09;
      o.type = kind === 'no' ? 'triangle' : 'sine'; o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.12, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.22);
      o.connect(g).connect(actx.destination); o.start(t); o.stop(t + 0.25);
    });
  } catch (e) { /* אין צליל */ }
}

/* ───── מסך פתיחה ───── */
function onboard() {
  return `<div class="onb"><div class="hero">${scene({ progress: 0 })}</div>
  <div class="onb-b">
    <div><h1>פסגה</h1><p class="lead">מטפסים למבחן ההאצה. 12 דקות ביום, ובאפריל את למעלה.</p></div>
    <div class="field"><label for="f-name">איך קוראים לך?</label><input id="f-name" autocomplete="given-name" maxlength="20" value="${esc(V.fname || '')}"></div>
    <div class="field"><label for="f-exam">מתי המבחן? אפשר לשנות אחר כך.</label><input id="f-exam" type="date" value="${S.examDate}"></div>
    <div class="field"><label for="f-time">באיזו שעה נוח לך לתרגל?</label><input id="f-time" type="time" value="${S.remindAt}"></div>
    <button class="btn main big" data-act="onb-go">יוצאים לדרך</button>
  </div></div>`;
}
function welcome() {
  return `<div class="onb"><div class="hero">${scene({ progress: 0 })}</div>
  <div class="onb-b">
    <div><h1>שלום, ${esc(S.name)}</h1><p class="lead">לפני הטיפוס, כדאי למפות את השטח.</p></div>
    <div class="card"><h3>מיפוי קצר</h3><p>14 שאלות, אחת מכל נושא בתוכנית. בלי שעון ובלי ציון. מה שאת כבר יודעת יתחיל ברמה גבוהה יותר, ומה שעוד לא נלמד פשוט יחכה לתורו.</p>
      <div class="meta"><span>${icon('clock', 16)} כ־15 דקות</span><span>${icon('peak', 16)} 50 מטר</span></div></div>
    <button class="btn main big" data-act="diag-start">למיפוי</button>
    <button class="btn wide" data-act="home">לדלג, ישר למשימה הראשונה</button>
  </div></div>`;
}

/* ───── בית ───── */
function tabs(on) {
  const T = [['home', 'היום', 'home'], ['trail', 'המסלול', 'route'], ['profile', 'הישגים', 'medal'], ['parent', 'הורים', 'people']];
  return `<nav class="tabs" aria-label="ניווט">${T.map(([id, label, ic]) => `<button class="tab ${on === id ? 'on' : ''}" data-act="tab" data-to="${id}" ${on === id ? 'aria-current="page"' : ''}>${icon(ic, 24)}${label}</button>`).join('')}</nav>`;
}
function progressCamps() {
  const done = Object.keys(S.missions).length;
  return done / 5;
}
function topBar() {
  const st = S.streak;
  return `<div class="chips">
    <span class="chip ${st.count ? '' : 'off'}" title="רצף ימים">${icon('flame', 18)}<span class="num">${st.count}</span></span>
    <span class="chip ${st.tents ? '' : 'off'}" title="אוהלים ששומרים על הרצף">${icon('tent', 18)}<span class="num">${st.tents}</span></span>
    <span class="chip grow" title="גובה">${icon('peak', 18)}<span class="num">${nf(S.meters)} מ'</span></span>
  </div>`;
}
function weekStrip() {
  const t = today(), start = E.addDays(t, -E.dow(t));
  return `<div class="week">${DAYS.map((l, i) => {
    const d = E.addDays(start, i), info = S.days[d] || {};
    const cls = [info.active ? 'on' : '', info.tent ? 'tent' : '', d === t ? 'now' : '', i >= 5 ? 'rest' : ''].join(' ');
    const mark = info.active ? icon('check', 18) : info.tent ? icon('tent', 16) : l;
    return `<div class="day ${cls}"><b>${mark}</b><span>${d === t ? 'היום' : l}</span></div>`;
  }).join('')}</div>`;
}
function todayCard() {
  const t = today(), next = E.nextMission(S), done = E.doneToday(S, t), tests = E.pendingTests(S), can = E.canStartNew(S, t);
  const testCard = w => `<section class="card today" style="--c:${stageOf(w).color}">
      <span class="eyebrow">${E.isWeekend(t) ? 'המשימה של סוף השבוע' : 'מחכה לך'}</span>
      <h2>מבחן שבועי: ${WEEKS[w - 1].title}</h2>
      <div class="meta"><span>${icon('clock', 16)} ${E.TEST.mins} דקות</span><span>${E.TEST.n} שאלות</span><span>${icon('flag', 16)} דגל ואוהל</span></div>
      <button class="btn main big" data-act="test-intro" data-w="${w}">למבחן</button></section>`;
  if (tests.length && (E.isWeekend(t) || !next)) return testCard(tests[0]);
  if (done) {
    return `<section class="card today" style="--c:var(--ok)">
      <div class="done-row">${icon('check', 26)} סיימת להיום. הרצף שמור.</div>
      <p class="small">מחר מחכה ${next ? `"${E.missionTitle(next)}"` : 'אימון חזרה'}. אם בא לך להמשיך עכשיו:</p>
      <div class="row">${next && can ? `<button class="btn" data-act="mission" data-id="${next}">עוד משימה</button>` : ''}<button class="btn" data-act="review">אימון חזרה</button></div></section>`;
  }
  if (next) {
    const { week, k } = E.parseMission(next);
    return `<section class="card today" style="--c:${stageOf(week).color}">
      <span class="eyebrow">המשימה של היום · מחנה ${week}, יום ${k}</span>
      <h2>${E.missionTitle(next)}</h2>
      <div class="meta"><span>${icon('clock', 16)} כ־12 דקות</span><span>${icon('peak', 16)} עד 100 מטר</span></div>
      <button class="btn main big" data-act="mission" data-id="${next}">מתחילים</button></section>`;
  }
  return `<section class="card today">
      <span class="eyebrow">כל המחנות הפתוחים הושלמו</span><h2>אימון חזרה</h2>
      <p class="small">המחנות הבאים נפתחים בקרוב. בינתיים שומרים על מה שלמדת: 8 שאלות ממה שהגיע זמנו לחזור.</p>
      <button class="btn main big" data-act="review">מתחילים</button></section>`;
}
function home() {
  const t = today(), p = E.pace(S, t), r = E.rank(S.meters), tests = E.pendingTests(S), wk = E.currentWeek(S);
  const flags = Object.keys(S.tests).map(Number);
  const extraTest = tests.length && !E.isWeekend(t) && E.nextMission(S)
    ? `<section class="card"><div class="side"><div class="badge-ic">${icon('flag', 24)}</div><div><h3>מבחן שבועי מחכה</h3><p class="small">${WEEKS[tests[0] - 1].title}. הכי טוב בסוף השבוע, אבל אפשר מתי שרוצים.</p></div></div><button class="btn wide" data-act="test-intro" data-w="${tests[0]}">למבחן</button></section>` : '';
  return `<header class="top">${topBar()}<div class="hello"><h1>שלום, ${esc(S.name)}</h1><p>${r.name} · ${WEEKS[wk - 1].camp}</p></div></header>
  <div class="hero">${scene({ progress: progressCamps(), flags })}</div>
  <main class="page">
    ${todayCard()}
    ${boot.map(e => `<div class="note">${e.type === 'tent' ? `ביום ${DAYS[E.dow(e.date)]}' לא תרגלת, והאוהל שמר על הרצף.` : `הרצף של ${e.was} ימים נעצר. היום מתחילים רצף חדש, ומה שלמדת נשאר איתך.`}</div>`).join('')}
    <section class="card"><div class="row split"><h3>השבוע</h3><span class="small">שישי ושבת: הרצף לא נשבר</span></div>${weekStrip()}</section>
    ${extraTest}
    <section class="card">
      <div class="row split"><div><div class="big-n num">${p.daysToExam > 0 ? p.daysToExam : 0}</div><span class="small">ימים עד המבחן</span></div>
      <div style="text-align:end"><div class="big-n num">${p.done}<span class="small"> / 80</span></div><span class="small">משימות בדרך לפסגה</span></div></div>
      <div class="prog" style="--c:${stageOf(wk).color}"><i style="width:${Math.max(2, p.done / 80 * 100)}%"></i></div>
      ${p.behind >= 2 ? `<p class="small">יש ${p.behind} משימות להשלים. אפשר לעשות שתיים ביום עד שחוזרים לקצב.</p>` : ''}
    </section>
    ${Object.keys(S.skills).length && !E.doneToday(S, t) ? `<section class="card"><div class="side"><div class="badge-ic">${icon('refresh', 24)}</div><div><h3>אימון חזרה</h3><p class="small">8 שאלות קצרות ממה שכבר למדת. גם זה שומר על הרצף.</p></div></div><button class="btn wide" data-act="review">לאימון</button></section>` : ''}
  </main>${tabs('home')}`;
}

/* ───── המסלול ───── */
function trail() {
  const next = E.nextMission(S), cur = E.currentWeek(S);
  let html = '';
  for (const st of STAGES) {
    html += `<div class="stage-h" style="--c:${st.color}">${st.name}</div>`;
    for (const w of WEEKS.filter(x => x.stage === st.id)) {
      const ready = w.n <= READY_WEEKS, open = ready && w.n <= cur;
      let body;
      if (ready) {
        const rows = [1, 2, 3, 4, 5].map(k => {
          const id = E.missionId(w.n, k), done = !!S.missions[id], isNext = id === next;
          const sk = k <= 4 ? S.skills[skillsOf(w.n)[k - 1].id] : null;
          return `<button class="mrow ${done ? 'done' : ''} ${isNext ? 'next' : ''}" data-act="mission" data-id="${id}" ${done || isNext ? '' : 'disabled'}>
            <span class="mdot">${done ? icon('check', 16) : k}</span><span class="t">${E.missionTitle(id)}</span>${k <= 4 && done ? starsHtml(E.stars(sk?.box || 1)) : ''}</button>`;
        }).join('');
        const tst = S.tests[w.n], canTest = E.weekDone(S, w.n) && !tst;
        const testRow = `<button class="mrow ${tst ? 'done' : ''} ${canTest ? 'next' : ''}" data-act="test-intro" data-w="${w.n}" ${canTest ? '' : 'disabled'}>
            <span class="mdot">${icon('flag', 15)}</span><span class="t">מבחן שבועי</span>${tst ? `<b class="num">${tst.score}/${tst.total}</b>` : ''}</button>`;
        body = rows + testRow;
      } else {
        body = `<p class="small">${w.topics.join(' · ')}</p><span class="tag">ייפתח בהמשך</span>`;
      }
      html += `<article class="camp ${open ? '' : 'locked'}" style="--c:${st.color}">
        <div class="camp-n">${S.tests[w.n] ? icon('flag', 20) : w.n}</div>
        <div class="camp-b"><div><h3>${w.title}</h3><span class="small">${w.camp} · שבוע ${w.n}</span></div>${body}</div></article>`;
    }
  }
  return `<main class="page"><h1>המסלול</h1><p class="small">16 מחנות עד הפסגה. בכל מחנה ארבעה שיעורים, יום ערבוב ומבחן.</p>${html}</main>${tabs('trail')}`;
}

/* ───── הישגים ───── */
function profile() {
  const r = E.rank(S.meters), bs = E.badges(S), sum = E.summary(S, today());
  const pct = r.next ? (S.meters - r.from) / (r.next - r.from) * 100 : 100;
  return `<main class="page"><h1>הישגים</h1>
    <section class="card"><span class="eyebrow">הדרגה שלך</span><h2>${r.name}</h2>
      <div class="prog" style="--c:var(--pink)"><i style="width:${Math.max(3, pct)}%"></i></div>
      <p class="small">${r.next ? `עוד ${nf(r.next - S.meters)} מטר לדרגה "${r.nextName}"` : 'הגעת לגובה הפסגה'} · הפסגה בגובה ${nf(E.SUMMIT)} מ'</p></section>
    <div class="stats">
      <div class="stat"><b class="num">${nf(S.meters)}</b><span>מטרים</span></div>
      <div class="stat"><b class="num">${S.streak.count}</b><span>רצף ימים</span></div>
      <div class="stat"><b class="num">${S.streak.best}</b><span>שיא רצף</span></div>
      <div class="stat"><b class="num">${Object.keys(S.missions).length}</b><span>משימות</span></div>
      <div class="stat"><b class="num">${sum.seen ? Math.round(sum.right / sum.seen * 100) + '%' : '–'}</b><span>דיוק</span></div>
      <div class="stat"><b class="num">${Object.keys(S.tests).length}</b><span>דגלים</span></div>
    </div>
    <h2>תגים</h2>
    <div class="badges">${bs.map(b => `<div class="badge ${b.got ? '' : 'no'}"><div class="bi">${icon(b.got ? 'medal' : 'lock', 20)}</div><div><b>${b.title}</b><span>${b.desc}</span></div></div>`).join('')}</div>
  </main>${tabs('profile')}`;
}

/* ───── הורים ───── */
function parent() {
  const t = today(), sum = E.summary(S, t), p = sum.pace;
  const tests = Object.entries(S.tests);
  return `<main class="page"><h1>מסך הורים</h1>
    <section class="card"><h3>שבעת הימים האחרונים</h3>
      <div class="kv"><span>ימים פעילים</span><b>${sum.active7} מתוך 7</b></div>
      <div class="kv"><span>זמן תרגול</span><b>${Math.round(sum.secs7 / 60)} דקות</b></div>
      <div class="kv"><span>דיוק כללי</span><b>${sum.seen ? Math.round(sum.right / sum.seen * 100) + '%' : 'אין עדיין נתונים'}</b></div>
      <div class="kv"><span>רצף נוכחי</span><b>${S.streak.count} ימים</b></div>
      <div class="strip" aria-label="14 הימים האחרונים">${sum.last14.map(d => `<i class="${d.active ? 'on' : d.tent ? 'tent' : E.isWeekend(d.date) ? 'rest' : ''}" title="${dm(d.date)}"></i>`).join('')}</div>
      <p class="small">14 הימים האחרונים, מימין לשמאל. ירוק: תרגלה. כחול: אוהל שמר על הרצף. מקווקו: סוף שבוע.</p></section>
    <section class="card"><h3>קצב</h3>
      <div class="kv"><span>משימות שהושלמו</span><b>${p.done}</b></div>
      <div class="kv"><span>לפי התוכנית, עד אתמול</span><b>${p.expected}</b></div>
      <div class="kv"><span>ימים עד המבחן</span><b>${p.daysToExam}</b></div></section>
    <section class="card"><h3>מבחנים שבועיים</h3>
      ${tests.length ? tests.map(([w, r]) => `<div class="kv"><span>שבוע ${w}: ${WEEKS[w - 1].title}</span><b>${r.score}/${r.total} · ${clock(r.secs)}</b></div>`).join('') : '<p class="small">המבחן הראשון נפתח אחרי חמש המשימות של השבוע הראשון.</p>'}</section>
    <section class="card"><h3>מה כדאי לחזק</h3>
      ${sum.weak.length ? sum.weak.map(s => `<div class="kv"><span>${s.title}</span><b>${Math.round(s.acc * 100)}%</b></div>`).join('') : '<p class="small">עדיין אין מיומנות עם דיוק נמוך מ־70%.</p>'}</section>
    ${S.diag ? `<section class="card"><h3>המיפוי מ־${dm(S.diag.date)}</h3><p class="small">ענתה נכון על ${S.diag.right.length} מתוך ${S.diag.total}. נושאים שכבר חזקים: ${S.diag.right.length ? S.diag.right.map(w => WEEKS[w - 1].title).join(', ') : 'אין עדיין'}.</p></section>` : ''}
    <section class="card"><h3>הגדרות</h3>
      <div class="field"><label for="s-name">שם</label><input id="s-name" data-set="name" maxlength="20" value="${esc(S.name)}"></div>
      <div class="field"><label for="s-exam">תאריך המבחן</label><input id="s-exam" data-set="examDate" type="date" value="${S.examDate}"></div>
      <div class="field"><label for="s-time">שעת התרגול</label><input id="s-time" data-set="remindAt" type="time" value="${S.remindAt}"></div>
      <div class="switch"><label for="s-sound"><b>צלילים</b></label><input id="s-sound" data-set="sound" type="checkbox" ${S.sound ? 'checked' : ''} style="width:26px;height:26px"></div>
      <div class="note">תזכורות לטלפון עדיין לא פעילות. הן דורשות שהאפליקציה תרוץ בכתובת קבועה עם שרת ששולח אותן.</div></section>
    <section class="card"><h3>איפוס</h3>
      ${V.confirmReset ? `<div class="confirm"><b>למחוק את כל ההתקדמות?</b><div class="row"><button class="btn" data-act="reset-yes">כן, למחוק</button><button class="btn" data-act="reset-no">ביטול</button></div></div>` : '<button class="btn wide" data-act="reset-ask">מחיקת כל ההתקדמות</button>'}</section>
  </main>${tabs('parent')}`;
}

/* ───── משימה ───── */
const PHASE = { warm: 'חימום', practice: 'תרגול', challenge: 'אתגר ברמת המבחן', mix: 'ערבוב', retry: 'הזדמנות שנייה', review: 'חזרה', fix: 'תיקון' };
const PRAISE = ['נכון.', 'מדויק.', 'בדיוק כך.', 'נכון, צעד אחרי צעד.', 'יפה. זו הדרך.'];

function startSession(ses, replay = false) {
  if (!ses.slots.length) return go('home');
  clearInterval(timer);
  V = { name: 'session', ses, i: 0, ctx: { level: ses.level }, gained: 0, right: 0, total: 0, mistakes: 0, retries: 0, t0: Date.now(), replay, before: snapshot() };
  enterSlot(); draw(); window.scrollTo(0, 0);
}
const snapshot = () => ({ rank: E.rank(S.meters).index, badges: E.badges(S).filter(b => b.got).map(b => b.id), streak: S.streak.count });
function enterSlot() {
  const slot = V.ses.slots[V.i];
  Object.assign(V, { sel: null, typed: '', hintShown: false, checked: false, ok: null, showExp: false, step: 0, lastGain: 0, queued: false });
  if (slot.kind === 'q') {
    V.q = slot.make(V.ctx);
    const canType = V.q.num !== undefined && ['warm', 'practice', 'mix', 'review', 'retry'].includes(slot.phase);
    V.mode = canType && Math.random() < 0.5 ? 'input' : 'mc';
  }
}
function session() {
  const slot = V.ses.slots[V.i], pct = (V.i + (V.checked || slot.kind === 'lesson' && V.step > 0 ? 0.6 : 0)) / V.ses.slots.length * 100;
  const top = `<header class="run-top">
    <button class="iconbtn" data-act="quit-ask" aria-label="יציאה מהמשימה">${icon('x', 24)}</button>
    <div class="prog"><i style="width:${Math.max(4, pct)}%"></i></div>
    <span class="gain num">${icon('peak', 16)}${V.gained}</span></header>`;
  const quit = V.quitAsk ? `<div class="confirm"><b>לצאת באמצע? המשימה תתחיל מחדש בפעם הבאה.</b><div class="row"><button class="btn" data-act="quit-yes">לצאת</button><button class="btn blue" data-act="quit-no">להמשיך כאן</button></div></div>` : '';
  if (slot.kind === 'lesson') {
    const sk = skillById(slot.skill), all = V.step >= sk.ex.steps.length;
    return `<div class="run">${top}<main class="run-body">${quit}<div class="lesson">
      <span class="eyebrow">רעיון חדש</span><h2>${sk.title}</h2>
      <ul class="ideas">${sk.idea.map(x => `<li>${fmt(x)}</li>`).join('')}</ul>
      <div class="ex"><span class="ex-h">דוגמה פתורה</span><div class="ex-q">${fmt(sk.ex.q)}</div>
        ${V.step ? `<ol class="steps">${sk.ex.steps.slice(0, V.step).map(x => `<li><span>${fmt(x)}</span></li>`).join('')}</ol>` : '<p class="small center">נסי לחשוב מה הצעד הראשון, ואז גלי אותו.</p>'}
      </div>
      ${all ? `<div class="trap">${icon('bulb', 22)}<p><b>שימי לב. </b>${fmt(sk.trap)}</p></div>` : ''}
    </div></main>
    <footer class="run-foot">${all ? '<button class="btn main" data-act="next">הבנתי, לתרגול</button>' : `<button class="btn blue" data-act="step">${V.step ? 'הצעד הבא' : 'הצעד הראשון'}</button>`}</footer></div>`;
  }
  const q = V.q, label = slot.phase === 'warm' && slot.skill ? `חימום · ${skillById(slot.skill).title}` : PHASE[slot.phase];
  const short = q.opts.every(o => o.replace(/[${}]/g, '').length <= 9);
  let answer;
  if (V.mode === 'mc') {
    answer = `<div class="opts ${short ? 'two' : ''}" role="group" aria-label="תשובות">${q.opts.map((o, i) =>
      `<button class="opt ${V.sel === i && !V.checked ? 'sel' : ''} ${V.checked && i === q.ans ? 'good' : ''} ${V.checked && V.sel === i && !V.ok ? 'bad' : ''}" data-act="pick" data-i="${i}" ${V.checked ? 'disabled' : ''}>${fmt(o)}</button>`).join('')}</div>`;
  } else {
    answer = `<div class="ansbox ${V.typed ? '' : 'empty'} ${V.checked ? (V.ok ? 'good' : 'bad') : ''}" aria-live="polite">${V.typed ? fmt('$' + V.typed + '$') : 'הקלידי את התשובה'}</div>
      ${V.checked ? '' : `<div class="keys">${['7', '8', '9', '4', '5', '6', '1', '2', '3', '-', '0', '⌫'].map(k => `<button class="key" data-act="key" data-k="${k}" aria-label="${k === '⌫' ? 'מחיקה' : k === '-' ? 'מינוס' : k}">${k === '-' ? '−' : k}</button>`).join('')}</div>`}`;
  }
  let foot;
  if (!V.checked) {
    const ready = V.mode === 'mc' ? V.sel !== null : /\d/.test(V.typed);
    foot = `<footer class="run-foot">${q.hint && !V.hintShown ? `<button class="btn" data-act="hint">${icon('bulb', 20)}רמז</button>` : ''}<button class="btn main" data-act="check" ${ready ? '' : 'disabled'}>בדיקה</button></footer>`;
  } else {
    foot = `<footer class="run-foot ${V.ok ? 'good' : 'bad'}"><div class="fb ${V.ok ? 'good' : 'bad'}" role="status">
      <div class="fb-h"><span>${V.ok ? (V.hintShown ? 'נכון, בעזרת הרמז.' : V.praise) : 'עוד לא.'}</span>${V.lastGain ? `<span class="plus num"><bdi dir="ltr">+${V.lastGain}</bdi> מ'</span>` : ''}</div>
      ${V.ok ? '' : `<div class="fb-ans">התשובה הנכונה: <b>${fmt(q.opts[q.ans])}</b></div>`}
      ${!V.ok || V.showExp ? `<div class="fb-exp">${fmt(q.exp)}</div>` : `<button class="link" data-act="why" style="align-self:flex-start">איך פותרים?</button>`}
      ${V.queued ? '<p class="small">שאלה דומה תחזור בסוף המשימה.</p>' : ''}
      <button class="btn ${V.ok ? 'main' : 'blue'} wide" data-act="next">ממשיכים</button></div></footer>`;
  }
  return `<div class="run">${top}<main class="run-body">${quit}
    <span class="eyebrow" ${slot.phase === 'challenge' ? 'style="--c:var(--pink)"' : ''}>${label}</span>
    ${qHtml(q)}
    ${V.hintShown ? `<div class="hint">${icon('bulb', 20)}<span>${fmt(q.hint)}</span></div>` : ''}
    ${answer}</main>${foot}</div>`;
}
function check() {
  const slot = V.ses.slots[V.i], q = V.q, t = today();
  const ok = V.mode === 'mc' ? V.sel === q.ans : Number(V.typed) === q.num;
  V.checked = true; V.ok = ok; V.total++;
  if (slot.skill) E.grade(S, slot.skill, ok, t, ['warm', 'mix', 'review'].includes(slot.phase));
  if (ok) {
    V.right++; V.lastGain = E.prize(slot.phase, !V.hintShown, V.replay); V.gained += V.lastGain;
    V.praise = PRAISE[Math.floor(Math.random() * PRAISE.length)];
    if (slot.phase === 'challenge') S.stats.challenges++;
    if (slot.phase === 'fix') S.stats.fixed++;
    if (slot.phase === 'practice') V.ctx.level = Math.min(3, V.ctx.level + 0.5);
    beep('ok');
  } else {
    V.mistakes++;
    if (slot.phase === 'practice') V.ctx.level = Math.max(1, V.ctx.level - 0.5);
    if (slot.skill && V.retries < 2 && ['warm', 'practice', 'mix', 'review'].includes(slot.phase)) {
      const sid = slot.skill, d = Math.max(1, q.diff);
      V.ses.slots.push({ kind: 'q', phase: 'retry', skill: sid, make: () => makeQ(sid, d) });
      V.retries++; V.queued = true;
    }
    beep('no'); navigator.vibrate?.(60);
  }
  persist(); draw();
}
function nextSlot() {
  V.i++;
  if (V.i < V.ses.slots.length) { enterSlot(); draw(); window.scrollTo(0, 0); return; }
  const secs = Math.min(3600, Math.round((Date.now() - V.t0) / 1000));
  const res = E.finishSession(S, V.ses, { gained: V.gained, right: V.right, total: V.total, mistakes: V.mistakes, secs, replay: V.replay }, today());
  persist(); beep('done');
  go('sessionEnd', { ses: V.ses, gained: V.gained + res.bonus, bonus: res.bonus, right: V.right, total: V.total, secs, first: res.first, before: V.before });
}
function newsList(before) {
  const now = snapshot(), items = [];
  if (now.streak > before.streak) items.push([icon('flame', 22), `הרצף עלה ל־${now.streak} ${now.streak === 1 ? 'יום' : 'ימים'}`]);
  if (now.rank > before.rank) items.push([icon('peak', 22), `דרגה חדשה: ${E.rank(S.meters).name}`]);
  for (const b of E.badges(S)) if (b.got && !before.badges.includes(b.id)) items.push([icon('medal', 22), `תג חדש: ${b.title}`]);
  return items.length ? `<div class="news">${items.map(([i, t]) => `<div>${i}<span>${t}</span></div>`).join('')}</div>` : '';
}
function sessionEnd() {
  const ses = V.ses, isMission = ses.type === 'mission';
  const nextUp = E.nextMission(S), pend = E.pendingTests(S);
  const head = ses.type === 'fix' ? 'הטעויות תוקנו' : ses.type === 'review' ? 'אימון הושלם' : ses.id.endsWith('d5') ? 'יום הערבוב הושלם' : 'המשימה הושלמה';
  const tail = isMission && pend.length && ses.id.endsWith('d5') ? 'המחנה הושלם. נשאר רק המבחן השבועי, והדגל שלך.' : nextUp && isMission ? `בפעם הבאה: ${E.missionTitle(nextUp)}` : '';
  return `<div class="end"><canvas id="confetti"></canvas>
    <h1>${head}</h1>
    <div class="climb num"><bdi dir="ltr">+${V.gained}</bdi><small> מ'</small></div>
    <p class="sub">את עכשיו בגובה ${nf(S.meters)} מטר${V.bonus ? `, כולל ${V.bonus} מטר על סיום המשימה` : ''}.</p>
    <div class="end-stats"><div><b class="num">${V.right}/${V.total}</b><span>תשובות נכונות</span></div><div><b class="num">${clock(V.secs)}</b><span>דקות</span></div><div><b class="num">${S.streak.count}</b><span>רצף ימים</span></div></div>
    ${newsList(V.before)}
    ${tail ? `<p class="sub">${tail}</p>` : ''}
    <button class="btn main big" data-act="home">חזרה למחנה</button></div>`;
}
function confetti() {
  const c = document.getElementById('confetti'); if (!c || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const x = c.getContext('2d'), W = c.width = c.offsetWidth, H = c.height = c.offsetHeight, cols = ['#ffc94a', '#ff5d8f', '#ffffff', '#8fa2ff'];
  const ps = Array.from({ length: 70 }, () => ({ x: W / 2, y: H * 0.3, vx: (Math.random() - 0.5) * 9, vy: -Math.random() * 9 - 2, s: 4 + Math.random() * 5, c: cols[Math.floor(Math.random() * 4)], r: Math.random() * 6 }));
  let n = 0;
  (function tick() {
    x.clearRect(0, 0, W, H);
    for (const p of ps) { p.x += p.vx; p.y += p.vy; p.vy += 0.28; p.r += 0.2; x.save(); x.translate(p.x, p.y); x.rotate(p.r); x.fillStyle = p.c; x.fillRect(-p.s / 2, -p.s / 2, p.s, p.s * 0.6); x.restore(); }
    if (++n < 110 && document.getElementById('confetti') === c) requestAnimationFrame(tick); else x.clearRect(0, 0, W, H);
  })();
}

/* ───── מבחן ומיפוי ───── */
function testIntro() {
  const w = V.w, st = stageOf(w);
  return `<main class="page" style="padding-bottom:28px"><h1>מבחן שבועי</h1>
    <section class="card" style="border-top:6px solid ${st.color}"><span class="eyebrow" style="--c:${st.color}">מחנה ${w} · ${WEEKS[w - 1].camp}</span><h2>${WEEKS[w - 1].title}</h2>
      <div class="kv"><span>שאלות</span><b>${E.TEST.n}, אמריקאיות</b></div>
      <div class="kv"><span>זמן</span><b>${E.TEST.mins} דקות</b></div>
      <div class="kv"><span>מחשבון</span><b>בלי, כמו במבחן האמיתי</b></div>
      <div class="kv"><span>מה צריך</span><b>דף ועיפרון</b></div></section>
    <div class="note">זה בדיוק הקצב של מבחן ההאצה: קצת יותר משתי דקות לשאלה. אפשר לדלג על שאלה ולחזור אליה. התשובות וההסברים מופיעים רק בסוף.</div>
    <button class="btn main big" data-act="test-start" data-w="${w}">מתחילים, השעון רץ</button>
    <button class="btn wide" data-act="home">לא עכשיו</button></main>`;
}
function startExam(kind, qs2, mins, extra = {}) {
  go('exam', { kind, qs: qs2, answers: qs2.map(() => null), i: 0, t0: Date.now(), limit: mins * 60, ...extra });
  if (mins) timer = setInterval(() => {
    const left = V.limit - (Date.now() - V.t0) / 1000, el = document.querySelector('.t-clock span');
    if (left <= 0) return submitExam();
    if (el) { el.textContent = clock(left); el.parentElement.classList.toggle('low', left < 180); }
  }, 500);
}
function exam() {
  const q = V.qs[V.i], n = V.qs.length, left = V.limit ? V.limit - (Date.now() - V.t0) / 1000 : 0;
  const missing = V.answers.filter(a => a === null).length;
  const short = q.opts.every(o => o.replace(/[${}]/g, '').length <= 9);
  return `<div class="run"><header class="t-top"><b>${V.kind === 'test' ? 'מבחן שבועי' : 'מיפוי'} · שאלה ${V.i + 1} מתוך ${n}</b>
      ${V.limit ? `<span class="t-clock ${left < 180 ? 'low' : ''}">${icon('clock', 20)}<span>${clock(Math.max(0, left))}</span></span>` : '<span class="small" style="color:#fff">בלי שעון</span>'}</header>
    <div class="t-nav" role="group" aria-label="מעבר בין שאלות">${V.qs.map((_, i) => `<button class="t-chip ${V.answers[i] !== null ? 'ans' : ''} ${i === V.i ? 'cur' : ''}" data-act="exam-go" data-i="${i}" aria-label="שאלה ${i + 1}">${i + 1}</button>`).join('')}</div>
    <main class="run-body">
      ${qHtml(q)}
      <div class="opts ${short ? 'two' : ''}">${q.opts.map((o, i) => `<button class="opt ${V.answers[V.i] === i ? 'sel' : ''}" data-act="exam-pick" data-i="${i}">${fmt(o)}</button>`).join('')}</div>
      ${V.submitAsk ? `<div class="confirm"><b>${missing ? `נשארו ${missing} שאלות בלי תשובה. ` : ''}להגיש?</b><div class="row"><button class="btn main" data-act="exam-submit">להגיש</button><button class="btn" data-act="exam-back">עוד רגע</button></div></div>` : ''}
    </main>
    <footer class="run-foot"><button class="btn" data-act="exam-go" data-i="${Math.max(0, V.i - 1)}" ${V.i ? '' : 'disabled'}>הקודמת</button>
      ${V.i < n - 1 ? `<button class="btn blue" data-act="exam-go" data-i="${V.i + 1}">הבאה</button>` : '<button class="btn main" data-act="exam-ask">הגשה</button>'}</footer></div>`;
}
function submitExam() {
  clearInterval(timer);
  const secs = Math.round((Date.now() - V.t0) / 1000), before = snapshot(), t = today();
  if (V.kind === 'test') {
    const test = { week: V.w, qs: V.qs }, r = E.finishTest(S, test, V.answers, Math.min(secs, V.limit), t);
    persist(); beep('done');
    go('examEnd', { kind: 'test', w: V.w, qs: V.qs, answers: V.answers, r, secs: Math.min(secs, V.limit), before, test });
  } else {
    const r = E.finishDiagnostic(S, V.qs, V.answers, t);
    persist(); beep('done');
    go('examEnd', { kind: 'diag', qs: V.qs, answers: V.answers, r, secs, before });
  }
}
function examEnd() {
  const isTest = V.kind === 'test', n = V.qs.length;
  const review = V.qs.map((q, i) => {
    const ok = V.answers[i] === q.ans;
    return `<div class="rev ${ok ? 'good' : 'bad'}"><div class="row split"><b>שאלה ${i + 1}</b><span class="small">${ok ? 'נכון' : V.answers[i] === null ? 'בלי תשובה' : 'עוד לא'}</span></div>
      <div>${fmt(q.q)}</div>
      ${ok ? '' : `<div class="small">${V.answers[i] !== null ? `ענית: ${fmt(q.opts[V.answers[i]])} · ` : ''}התשובה הנכונה: <b>${fmt(q.opts[q.ans])}</b></div><div class="fb-exp">${fmt(q.exp)}</div>`}</div>`;
  }).join('');
  if (!isTest) {
    const strong = V.r.right;
    return `<main class="page" style="padding-bottom:28px"><h1>המיפוי הושלם</h1>
      <section class="card center"><div class="score num">${strong.length}<span class="small"> מתוך ${n}</span></div>
        <p>${strong.length ? `כבר עכשיו את שולטת ב: ${strong.map(w => WEEKS[w - 1].title).join(', ')}.` : 'רוב הנושאים עוד לא נלמדו, וזה בדיוק מה שהתוכנית בשבילו.'}</p>
        <p class="small">זה לא ציון. חצי מהשאלות היו על חומר שעוד לא לימדו אותך, והוא יגיע בזמנו.</p></section>
      ${newsList(V.before)}
      <button class="btn main big" data-act="home">למשימה הראשונה</button>
      <h2>השאלות והפתרונות</h2>${review}</main>`;
  }
  const r = V.r, pct = Math.round(r.score / r.total * 100), fixable = r.wrong.filter(i => V.qs[i].skill).length;
  const word = pct >= 90 ? 'כמעט בלי החלקות.' : pct >= 70 ? 'עלייה יציבה.' : 'המחנה הזה עוד צריך חיזוק, ובשביל זה יש תיקון טעויות.';
  return `<main class="page" style="padding-bottom:28px"><h1>דגל על מחנה ${V.w}</h1>
    <section class="card center"><div class="score num">${r.score}<span class="small"> מתוך ${r.total}</span></div>
      <p>${word}</p>
      <div class="meta" style="justify-content:center"><span>${icon('clock', 16)} ${clock(V.secs)}</span><span>${icon('peak', 16)} <bdi dir="ltr">+${r.gained}</bdi> מ'</span>${r.tent ? `<span>${icon('tent', 16)} אוהל חדש</span>` : ''}</div></section>
    ${newsList(V.before)}
    ${fixable ? `<button class="btn main big" data-act="fix">תיקון טעויות: ${fixable} שאלות</button><button class="btn wide" data-act="home">אחר כך</button>` : '<button class="btn main big" data-act="home">חזרה למחנה</button>'}
    <h2>השאלות והפתרונות</h2>${review}</main>`;
}

/* ───── ציור ופעולות ───── */
const SCREENS = { onboard, welcome, home, trail, profile, parent, session, sessionEnd, testIntro, exam, examEnd };
function draw() {
  if (!S.name && V.name !== 'onboard') V = { name: 'onboard' };
  app.innerHTML = SCREENS[V.name]();
  if (V.name === 'sessionEnd') confetti();
}

const ACT = {
  tab: d => go(d.to),
  home: () => go('home'),
  'onb-go': () => {
    const name = document.getElementById('f-name').value.trim();
    if (!name) { V.fname = ''; toast('צריך שם כדי להתחיל'); document.getElementById('f-name').focus(); return; }
    S.name = name; S.examDate = document.getElementById('f-exam').value || S.examDate; S.remindAt = document.getElementById('f-time').value || S.remindAt;
    S.created = today(); S.streak.checked = E.addDays(today(), -1); persist(); go('welcome');
  },
  mission: d => {
    const id = d.id, t = today(), done = !!S.missions[id];
    if (!done && id !== E.nextMission(S)) return;
    if (!done && !E.canStartNew(S, t)) return toast('שתי משימות חדשות ביום זה המקסימום. מה שלומדים בהפסקות נשאר יותר. אפשר לעשות אימון חזרה.');
    startSession(E.buildMission(S, id, t), done);
  },
  review: () => startSession(E.buildReview(S, today())),
  step: () => { V.step++; draw(); },
  pick: d => { if (!V.checked) { V.sel = +d.i; draw(); } },
  key: d => {
    if (V.checked) return;
    const k = d.k;
    if (k === '⌫') V.typed = V.typed.slice(0, -1);
    else if (k === '-') V.typed = V.typed.startsWith('-') ? V.typed.slice(1) : '-' + V.typed;
    else if (V.typed.replace('-', '').length < 7) V.typed += k;
    draw();
  },
  hint: () => { V.hintShown = true; S.stats.hints++; draw(); },
  why: () => { V.showExp = true; draw(); },
  check, next: nextSlot,
  'quit-ask': () => { V.quitAsk = true; draw(); window.scrollTo(0, 0); },
  'quit-no': () => { V.quitAsk = false; draw(); },
  'quit-yes': () => go('home'),
  'boot-ok': () => { boot = []; draw(); },
  'test-intro': d => go('testIntro', { w: +d.w }),
  'test-start': d => { const t = E.buildTest(S, +d.w); persist(); startExam('test', t.qs, t.mins, { w: +d.w }); },
  'diag-start': () => startExam('diag', E.buildDiagnostic(), 0),
  'exam-go': d => { V.i = +d.i; V.submitAsk = false; draw(); window.scrollTo(0, 0); },
  'exam-pick': d => { V.answers[V.i] = V.answers[V.i] === +d.i ? null : +d.i; draw(); },
  'exam-ask': () => { V.submitAsk = true; draw(); },
  'exam-back': () => { V.submitAsk = false; draw(); },
  'exam-submit': submitExam,
  fix: () => startSession(E.buildFix(V.test, V.r.wrong)),
  'reset-ask': () => { V.confirmReset = true; draw(); },
  'reset-no': () => { V.confirmReset = false; draw(); },
  'reset-yes': () => { S = E.newState(today()); persist(); go('onboard'); },
};
app.addEventListener('click', e => {
  const b = e.target.closest('[data-act]');
  if (b && !b.disabled && ACT[b.dataset.act]) ACT[b.dataset.act](b.dataset, b);
});
app.addEventListener('change', e => {
  const k = e.target.dataset.set; if (!k) return;
  S[k] = e.target.type === 'checkbox' ? e.target.checked : (e.target.value.trim() || S[k]);
  persist();
});
document.addEventListener('keydown', e => {
  if (e.target.matches('input')) { if (e.key === 'Enter' && V.name === 'onboard') ACT['onb-go'](); return; }
  if (V.name !== 'session') return;
  const slot = V.ses.slots[V.i];
  if (e.key === 'Enter') { e.preventDefault(); const b = document.querySelector('.run-foot .btn.main:not([disabled]), .run-foot .btn.blue:not([disabled])'); b?.click(); return; }
  if (slot.kind !== 'q' || V.checked) return;
  if (V.mode === 'mc' && /^[1-4]$/.test(e.key)) ACT.pick({ i: +e.key - 1 });
  if (V.mode === 'input') { if (/^\d$/.test(e.key)) ACT.key({ k: e.key }); else if (e.key === 'Backspace') ACT.key({ k: '⌫' }); else if (e.key === '-') ACT.key({ k: '-' }); }
});

persist();
if (qs.has('date')) window.__pisga = { V: () => V, S: () => S };
draw();
try { if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => { }); } catch (e) { /* סביבה שלא מאפשרת */ }
