// מנוע האפליקציה: מצב, רצף, מחזור חזרות, בניית משימות ומבחנים. בלי קוד תצוגה.
import { SKILLS, CHALLENGES, DIAGNOSTIC, skillsOf, skillById, makeQ, fixedQ, READY_WEEKS, shuffle, pick, ri } from './content.js';

export const KEY = 'pisga.v1';
export const SUMMIT = 8849;                     // גובה האוורסט במטרים
export const RANKS = [[0, 'במחנה הבסיס'], [400, 'מטיילת'], [1200, 'מטפסת'], [2500, 'מובילת מסלול'], [4200, 'אלפיניסטית'], [6200, 'כובשת פסגות'], [SUMMIT, 'על הפסגה']];
export const BOX_DAYS = [0, 1, 2, 4, 8, 16];    // אחרי כמה ימים חוזרת מיומנות, לפי התיבה שלה
export const MAX_TENTS = 2;
export const NEW_PER_DAY = 2;                   // כמה משימות חדשות מותר ביום
export const TEST = { n: 14, mins: 30 };

/* ───── תאריכים (מחרוזות YYYY-MM-DD, לפי השעון המקומי) ───── */
const pad = n => String(n).padStart(2, '0');
export const iso = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const parse = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
export const addDays = (s, n) => { const d = parse(s); d.setDate(d.getDate() + n); return iso(d); };
export const dow = s => parse(s).getDay();      // 0 ראשון … 6 שבת
export const daysBetween = (a, b) => Math.round((parse(b) - parse(a)) / 864e5);
export const isWeekend = s => dow(s) >= 5;

/* ───── מצב ───── */
export function newState(today) {
  return {
    v: 1, name: '', created: today, examDate: '2027-04-11', remindAt: '17:30', sound: true,
    meters: 0, streak: { count: 0, best: 0, tents: 1, checked: addDays(today, -1) },
    days: {}, skills: {}, missions: {}, tests: {}, diag: null, seenCh: [],
    stats: { perfect: 0, challenges: 0, hints: 0, fixed: 0 },
  };
}
export function load(storage, today) {
  try { const s = JSON.parse(storage.getItem(KEY)); if (s && s.v === 1) return s; } catch (e) { /* אין אחסון */ }
  return newState(today);
}
export function save(storage, state) { try { storage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* אין אחסון */ } }

/* ───── רצף ואוהלים ───── */
// עובר על הימים שחלפו מאז הבדיקה האחרונה: יום חול שהתפספס מנצל אוהל, ואם אין אוהל הרצף מתאפס. שישי ושבת חופשיים.
export function settle(state, today) {
  const st = state.streak, events = [];
  for (let d = addDays(st.checked, 1); d < today; d = addDays(d, 1)) {
    if (state.days[d]?.active || isWeekend(d)) continue;
    if (st.count === 0) continue;
    if (st.tents > 0) { st.tents--; state.days[d] = { ...(state.days[d] || {}), tent: true }; events.push({ type: 'tent', date: d }); }
    else { events.push({ type: 'lost', date: d, was: st.count }); st.count = 0; }
  }
  if (today > st.checked) st.checked = addDays(today, -1);
  return events;
}
export function markActive(state, today, secs = 0) {
  settle(state, today);
  const day = state.days[today] || (state.days[today] = {});
  day.secs = (day.secs || 0) + secs;
  if (day.active) return false;
  day.active = true;
  state.streak.count++;
  state.streak.best = Math.max(state.streak.best, state.streak.count);
  return true;                                  // זו הפעילות הראשונה היום
}
export const doneToday = (state, today) => !!state.days[today]?.active;

/* ───── גובה ודרגות ───── */
export function rank(meters) {
  let i = 0;
  while (i + 1 < RANKS.length && meters >= RANKS[i + 1][0]) i++;
  const next = RANKS[i + 1];
  return { index: i, name: RANKS[i][1], from: RANKS[i][0], next: next ? next[0] : null, nextName: next ? next[1] : null };
}
const PRIZE = { warm: [8, 5], practice: [8, 5], mix: [8, 5], review: [6, 4], retry: [4, 4], challenge: [14, 9], fix: [5, 5] };
export function prize(phase, clean, replay) {
  const [a, b] = PRIZE[phase] || [6, 4];
  return Math.round((clean ? a : b) * (replay ? 0.5 : 1));
}

/* ───── מחזור החזרות ───── */
export const stars = box => box >= 5 ? 3 : box >= 3 ? 2 : box >= 2 ? 1 : 0;
export function learn(state, id, today) {
  if (!state.skills[id]) state.skills[id] = { box: 1, due: addDays(today, 1), seen: 0, right: 0 };
}
// עדכון אחרי תשובה. retrieval אומר שזו שליפה אחרי הפסקה (חימום, ערבוב, מבחן), ורק אז התיבה זזה.
export function grade(state, id, correct, today, retrieval) {
  const sk = state.skills[id] || (state.skills[id] = { box: 1, due: addDays(today, 1), seen: 0, right: 0 });
  sk.seen++; if (correct) sk.right++;
  if (!retrieval) return;
  sk.box = correct ? Math.min(5, sk.box + 1) : 1;
  sk.due = addDays(today, BOX_DAYS[sk.box]);
}
export function dueSkills(state, today, exclude = []) {
  return Object.entries(state.skills).filter(([id]) => !exclude.includes(id) && skillById(id))
    .sort((a, b) => a[1].due < b[1].due ? -1 : a[1].due > b[1].due ? 1 : a[1].box - b[1].box).map(([id]) => id);
}
const diffFor = sk => !sk ? 2 : sk.box >= 4 ? 3 : 2;

/* ───── סדר המשימות ───── */
export const missionId = (w, k) => `w${w}d${k}`;
export const parseMission = id => { const m = /^w(\d+)d(\d)$/.exec(id); return { week: +m[1], k: +m[2] }; };
export const ALL_MISSIONS = (() => { const a = []; for (let w = 1; w <= READY_WEEKS; w++) for (let k = 1; k <= 5; k++) a.push(missionId(w, k)); return a; })();
export const nextMission = state => ALL_MISSIONS.find(id => !state.missions[id]) || null;
export const weekDone = (state, w) => [1, 2, 3, 4, 5].every(k => state.missions[missionId(w, k)]);
export const pendingTests = state => { const a = []; for (let w = 1; w <= READY_WEEKS; w++) if (weekDone(state, w) && !state.tests[w]) a.push(w); return a; };
export const currentWeek = state => { const id = nextMission(state); return id ? parseMission(id).week : READY_WEEKS; };
export const newToday = (state, today) => Object.values(state.missions).filter(m => m.date === today).length;
export const canStartNew = (state, today) => newToday(state, today) < NEW_PER_DAY;
export function missionTitle(id) {
  const { week, k } = parseMission(id);
  return k === 5 ? 'יום ערבוב' : skillsOf(week)[k - 1].title;
}

// כמה משימות היו אמורות להסתיים עד אתמול: אחת בכל יום חול מאז ההתחלה
export function pace(state, today) {
  let expected = 0;
  for (let d = state.created; d < today; d = addDays(d, 1)) if (!isWeekend(d)) expected++;
  expected = Math.min(expected, ALL_MISSIONS.length);
  const done = Object.keys(state.missions).length;
  return { expected, done, behind: Math.max(0, expected - done), daysToExam: daysBetween(today, state.examDate) };
}

/* ───── שאלות אתגר ───── */
function takeChallenge(state, week, mark = true) {
  const ok = CHALLENGES.map((c, i) => [c, i]).filter(([c]) => c.w <= week);
  const fresh = ok.filter(([, i]) => !state.seenCh.includes(i));
  const pool = fresh.length ? fresh : ok;
  if (!pool.length) return null;
  const [c, i] = pick(pool);
  if (mark && !state.seenCh.includes(i)) state.seenCh.push(i);
  return fixedQ(c, { skill: null, diff: 3, bank: true });
}

/* ───── בניית משימה יומית ─────
   כל משבצת היא שיעור או שאלה. שאלה נוצרת רק כשמגיעים אליה, כדי שהרמה תתאים למה שקרה קודם. */
export function buildMission(state, id, today) {
  const { week, k } = parseMission(id), slots = [];
  const strong = !!state.diag?.right?.includes(week);
  if (k <= 4) {
    const skill = skillsOf(week)[k - 1];
    for (const sid of dueSkills(state, today, [skill.id]).slice(0, 3))
      slots.push({ kind: 'q', phase: 'warm', skill: sid, make: () => makeQ(sid, diffFor(state.skills[sid])) });
    slots.push({ kind: 'lesson', skill: skill.id });
    for (let i = 0; i < 4; i++) slots.push({ kind: 'q', phase: 'practice', skill: skill.id, make: ctx => makeQ(skill.id, Math.floor(ctx.level)) });
    slots.push({ kind: 'q', phase: 'challenge', skill: skill.id, make: () => makeQ(skill.id, 3) });
    const ch = takeChallenge(state, week);
    if (ch) slots.push({ kind: 'q', phase: 'challenge', skill: null, make: () => ch });
    return { id, type: 'mission', title: skill.title, slots, level: strong ? 2 : 1 };
  }
  const mine = skillsOf(week).map(s => s.id), qs = [];
  for (const sid of mine) qs.push({ kind: 'q', phase: 'mix', skill: sid, make: () => makeQ(sid, 2) });
  for (const sid of shuffle(mine).slice(0, 2)) qs.push({ kind: 'q', phase: 'mix', skill: sid, make: () => makeQ(sid, 3) });
  const older = dueSkills(state, today, mine).slice(0, 3);
  for (const sid of older) qs.push({ kind: 'q', phase: 'mix', skill: sid, make: () => makeQ(sid, diffFor(state.skills[sid])) });
  for (let i = older.length; i < 3; i++) { const sid = pick(mine); qs.push({ kind: 'q', phase: 'mix', skill: sid, make: () => makeQ(sid, ri(2, 3)) }); }
  slots.push(...shuffle(qs));
  const ch = takeChallenge(state, week);
  if (ch) slots.push({ kind: 'q', phase: 'challenge', skill: null, make: () => ch });
  return { id, type: 'mission', title: 'יום ערבוב', slots, level: 2 };
}

// אימון חזרה חופשי: שמונה שאלות ממה שהגיע זמנו
export function buildReview(state, today) {
  let ids = dueSkills(state, today);
  if (!ids.length) ids = skillsOf(1).map(s => s.id);
  const slots = [];
  for (let i = 0; i < 8; i++) { const sid = ids[i % ids.length]; slots.push({ kind: 'q', phase: 'review', skill: sid, make: () => makeQ(sid, diffFor(state.skills[sid])) }); }
  return { id: 'review', type: 'review', title: 'אימון חזרה', slots: shuffle(slots), level: 2 };
}

/* ───── מבחן שבועי ───── */
export function buildTest(state, week) {
  const mine = skillsOf(week).map(s => s.id), qs = [];
  for (const sid of mine) { qs.push(makeQ(sid, 2)); qs.push(makeQ(sid, 3)); }
  qs.push(makeQ(pick(mine), 3));
  const olderIds = SKILLS.filter(s => s.week < week).map(s => s.id);
  for (let i = 0; i < 4; i++) { const sid = olderIds.length ? pick(olderIds) : pick(mine); qs.push(makeQ(sid, ri(2, 3))); }
  const ch = takeChallenge(state, week);
  qs.push(ch || makeQ(pick(mine), 3));
  return { week, type: 'test', mins: TEST.mins, qs: shuffle(qs).slice(0, TEST.n) };
}
export function finishTest(state, test, answers, secs, today) {
  let score = 0; const wrong = [], bySkill = {};
  test.qs.forEach((q, i) => {
    const ok = answers[i] === q.ans;
    if (ok) score++; else wrong.push(i);
    if (q.skill) { grade(state, q.skill, ok, today, true); const b = bySkill[q.skill] || (bySkill[q.skill] = [0, 0]); b[1]++; if (ok) b[0]++; }
  });
  const gained = score * 10 + 30;
  state.meters += gained;
  state.tests[test.week] = { date: today, score, total: test.qs.length, secs, bySkill };
  const tent = state.streak.tents < MAX_TENTS;
  if (tent) state.streak.tents++;
  const first = markActive(state, today, secs);
  return { score, total: test.qs.length, wrong, gained, tent, first };
}
// תיקון טעויות: לכל שאלה שנפלה, גרסה חדשה מאותו מחולל
export function buildFix(test, wrong) {
  const slots = wrong.map(i => test.qs[i]).filter(q => q.skill).map(q => ({ kind: 'q', phase: 'fix', skill: q.skill, make: () => makeQ(q.skill, q.diff) }));
  return { id: 'fix', type: 'fix', title: 'תיקון טעויות', slots, level: 2 };
}

/* ───── מיפוי ───── */
export const buildDiagnostic = () => DIAGNOSTIC.map(d => fixedQ(d, { week: d.w }));
export function finishDiagnostic(state, qs, answers, today) {
  const right = qs.filter((q, i) => answers[i] === q.ans).map(q => q.week);
  state.diag = { date: today, right, total: qs.length };
  state.meters += 50;                           // המיפוי לא נספר כתרגול של היום: המשימה הראשונה עוד מחכה
  return { right };
}

/* ───── סיום משימה ───── */
export function finishSession(state, session, result, today) {
  // result: { gained, right, total, mistakes, secs, replay }
  state.meters += result.gained;
  let bonus = 0;
  if (session.type === 'mission') {
    const { week, k } = parseMission(session.id);
    if (k <= 4) learn(state, skillsOf(week)[k - 1].id, today);
    if (!state.missions[session.id]) { state.missions[session.id] = { date: today, right: result.right, total: result.total }; bonus = 20; }
    if (result.mistakes === 0 && !result.replay) state.stats.perfect++;
  }
  state.meters += bonus;
  const first = markActive(state, today, result.secs);
  return { bonus, first };
}

/* ───── הישגים ───── */
export function badges(state) {
  const m = state.meters, st = state.streak, nm = Object.keys(state.missions).length, tests = Object.values(state.tests);
  const B = (id, title, desc, got) => ({ id, title, desc, got: !!got });
  return [
    B('first', 'צעד ראשון', 'משימה ראשונה הושלמה', nm >= 1),
    B('s3', 'שלושה ימים', 'רצף של 3 ימים', st.best >= 3),
    B('s7', 'שבוע שלם', 'רצף של 7 ימים', st.best >= 7),
    B('s14', 'שבועיים', 'רצף של 14 ימים', st.best >= 14),
    B('s30', 'חודש', 'רצף של 30 ימים', st.best >= 30),
    B('m500', 'מעל העצים', '500 מטר', m >= 500),
    B('m1500', 'קו השלג', '1,500 מטר', m >= 1500),
    B('m3000', 'אוויר דליל', '3,000 מטר', m >= 3000),
    B('m5000', 'מעל העננים', '5,000 מטר', m >= 5000),
    B('perfect', 'בלי החלקה', 'משימה שלמה בלי טעות', state.stats.perfect >= 1),
    B('perfect5', 'צעד בטוח', '5 משימות בלי טעות', state.stats.perfect >= 5),
    B('ch10', 'ראש חד', '10 שאלות אתגר נפתרו', state.stats.challenges >= 10),
    B('test1', 'דגל ראשון', 'מבחן שבועי ראשון', tests.length >= 1),
    B('test90', 'כמעט מושלם', '90% ומעלה במבחן שבועי', tests.some(t => t.score / t.total >= 0.9)),
    B('fix', 'לומדת מטעויות', '10 טעויות תוקנו', state.stats.fixed >= 10),
    B('week4', 'חודש ראשון', 'ארבעה מחנות הושלמו', [1, 2, 3, 4].every(w => state.tests[w])),
  ];
}

/* ───── סיכום להורה ───── */
export function summary(state, today) {
  const last14 = [];
  for (let i = 13; i >= 0; i--) { const d = addDays(today, -i); last14.push({ date: d, ...(state.days[d] || {}) }); }
  const weekAgo = addDays(today, -6);
  const secs7 = Object.entries(state.days).filter(([d]) => d >= weekAgo && d <= today).reduce((s, [, v]) => s + (v.secs || 0), 0);
  const skills = Object.entries(state.skills).map(([id, s]) => ({ id, title: skillById(id)?.title || id, ...s, acc: s.seen ? s.right / s.seen : 0 }));
  const weak = skills.filter(s => s.seen >= 4 && s.acc < 0.7).sort((a, b) => a.acc - b.acc).slice(0, 4);
  const seen = skills.reduce((s, x) => s + x.seen, 0), right = skills.reduce((s, x) => s + x.right, 0);
  return { last14, secs7, active7: last14.slice(7).filter(d => d.active).length, skills, weak, seen, right, tests: state.tests, pace: pace(state, today) };
}
