// בדיקת התוכן: כל מחולל רץ מאות פעמים ונבדק שהשאלות תקינות
import { SKILLS, CHALLENGES, DIAGNOSTIC, WEEKS, makeQ, fixedQ, skillsOf, READY_WEEKS } from '../content.js';
import { ev, N, fmt, fs, F } from '../mathx.js';
import assert from 'node:assert/strict';

// המחשבון
assert.equal(N('18 - 2 * (3 + 4) + 12 : 4'), 7);
assert.equal(N('-3^2'), -9);
assert.equal(N('(-3)^2'), 9);
assert.equal(N('24 : 4 * 2'), 12);
assert.equal(N('{3 * 4 + 6 / 2^3 - 5}'), 6);
assert.equal(fs(ev('{3/4} - {1/2} * {2/3}')), '{5/12}');
assert.equal(N('|3 - 8| - |-2|'), 3);
assert.equal(N('√{3^2 + 4^2}'), 5);
assert.equal(N('0.6 * 0.25'), 0.15);
assert.equal(N('-(-2)^3 * (-1)^{15}'), -8);
assert.equal(N('2 * [20 - (3 + 4) * 2]'), 12);
assert.equal(fs(F(-6, 8)), '-{3/4}');

const bad = /NaN|undefined|Infinity|\[object|null/;
const verbose = process.argv.includes('--show');
let count = 0;
function check(q, where) {
  assert.equal(typeof q.q, 'string', where);
  assert.equal(q.opts.length, 4, where + ' 4 תשובות');
  assert.equal(new Set(q.opts).size, 4, where + ' תשובות שונות: ' + q.opts.join(' | '));
  assert.ok(q.ans >= 0 && q.ans < 4, where);
  assert.ok(q.exp && q.exp.length > 5, where + ' הסבר');
  for (const s of [q.q, q.exp, q.hint || '', ...q.opts]) {
    assert.ok(!bad.test(s), where + ' טקסט פגום: ' + s);
    assert.equal((s.match(/\$/g) || []).length % 2, 0, where + ' מספר אי־זוגי של $: ' + s);
    fmt(s);
  }
  if (q.num !== undefined) assert.equal(q.opts[q.ans], `$${q.num}$`, where);
  count++;
}
for (const s of SKILLS) for (const d of [1, 2, 3]) {
  for (let i = 0; i < 400; i++) {
    let q;
    try { q = makeQ(s.id, d); } catch (e) { throw new Error(`${s.id} רמה ${d}: ${e.message}`); }
    check(q, `${s.id}/${d}`);
    if (s.week === 1) for (const o of q.opts) assert.ok(!/^\$-/.test(o), `${s.id}/${d} תשובה שלילית בשבוע 1: ${o}`);
    if (verbose && i < 2) console.log(`[${s.id} ${d}] ${q.q}\n    ${q.opts.map((o, k) => (k === q.ans ? '✔' : ' ') + o).join('   ')}\n    רמז: ${q.hint}\n    ${q.exp}`);
  }
  assert.ok(s.idea.length && s.ex.steps.length && s.trap, s.id);
  for (const t of [...s.idea, s.ex.q, ...s.ex.steps, s.trap]) fmt(t);
}
for (const c of [...CHALLENGES, ...DIAGNOSTIC]) check(fixedQ(c), 'קבועה: ' + c.q.slice(0, 20));
assert.equal(DIAGNOSTIC.length, 14);
assert.equal(WEEKS.length, 16);
for (let w = 1; w <= READY_WEEKS; w++) assert.equal(skillsOf(w).length, 4, 'שבוע ' + w);
console.log(`תקין: ${count} שאלות נבדקו, ${SKILLS.length} שיעורים, ${CHALLENGES.length} אתגרים`);
