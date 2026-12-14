// סימולציה של חמישה שבועות שימוש: משימות, מבחנים, ימים שהתפספסו
import * as E from '../engine.js';
import assert from 'node:assert/strict';

const mem = { v: null, getItem() { return this.v; }, setItem(k, x) { this.v = x; } };
let S = E.newState('2026-12-13');
assert.equal(E.dow('2026-12-13'), 0);
assert.equal(E.addDays('2026-12-31', 1), '2027-01-01');
assert.equal(E.nextMission(S), 'w1d1');

function play(session, day, wrongEvery = 0) {
  const ctx = { level: session.level }; let right = 0, total = 0, gained = 0, mistakes = 0;
  for (const slot of session.slots) {
    if (slot.kind !== 'q') continue;
    const q = slot.make(ctx); total++;
    assert.equal(q.opts.length, 4);
    const ok = !(wrongEvery && total % wrongEvery === 0);
    if (ok) { right++; gained += E.prize(slot.phase, true, false); ctx.level = Math.min(3, ctx.level + 0.5); } else { mistakes++; ctx.level = Math.max(1, ctx.level - 0.5); }
    if (slot.skill) E.grade(S, slot.skill, ok, day, slot.phase !== 'practice');
  }
  return E.finishSession(S, session, { gained, right, total, mistakes, secs: 600 }, day);
}

const skip = new Set(['2026-12-16', '2026-12-22', '2026-12-23', '2026-12-24']);   // יום אחד, ואז שלושה ברצף
let day = '2026-12-13', log = [];
for (let i = 0; i < 40; i++, day = E.addDays(day, 1)) {
  const ev = E.settle(S, day); if (ev.length) log.push(...ev.map(e => `${e.date}:${e.type}`));
  if (skip.has(day)) continue;
  if (E.isWeekend(day)) {
    const p = E.pendingTests(S);
    if (p.length && E.dow(day) === 5) {
      const t = E.buildTest(S, p[0]);
      assert.equal(t.qs.length, 14);
      const r = E.finishTest(S, t, t.qs.map((q, k) => k < 12 ? q.ans : (q.ans + 1) % 4), 1500, day);
      assert.equal(r.score, 12); assert.equal(r.wrong.length, 2);
      const fix = E.buildFix(t, r.wrong); assert.ok(fix.slots.length <= 2);
    }
    continue;
  }
  const id = E.nextMission(S);
  if (id && E.canStartNew(S, day)) { const s = E.buildMission(S, id, day); assert.ok(s.slots.length >= 6, id + ' ' + s.slots.length); play(s, day, 5); }
  else { play(E.buildReview(S, day), day); }
  E.save(mem, S); S = E.load(mem, day);
}
console.log('אירועי רצף:', log.join(', '));
assert.deepEqual(log, ['2026-12-16:tent', '2026-12-22:lost']);   // אוהל אחד בהתחלה, והמבחן הראשון עוד לא נעשה
assert.equal(Object.keys(S.missions).length, 20);
assert.equal(Object.keys(S.tests).length, 4);
assert.equal(E.nextMission(S), null);
assert.equal(Object.keys(S.skills).length, 16);
assert.ok(S.streak.count > 0 && S.streak.best >= S.streak.count);
const sum = E.summary(S, day);
assert.equal(sum.last14.length, 14);
const first = E.buildMission(E.newState('2026-12-13'), 'w1d1', '2026-12-13');
assert.equal(first.slots.filter(s => s.kind === 'q' && s.phase === 'warm').length, 0);
const later = E.buildMission(S, 'w2d2', day);
assert.equal(later.slots.filter(s => s.phase === 'warm').length, 3);
const dq = E.buildDiagnostic(); assert.equal(dq.length, 14);
console.log(`תקין. גובה ${S.meters} מ', רצף ${S.streak.count} (שיא ${S.streak.best}), אוהלים ${S.streak.tents}, דרגה: ${E.rank(S.meters).name}, הישגים: ${E.badges(S).filter(b => b.got).length}`);
