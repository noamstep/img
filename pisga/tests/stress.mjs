import { SKILLS, makeQ } from '../content.js';
let fails = 0;
for (const s of SKILLS) for (const d of [1, 2, 3]) for (let i = 0; i < 6000; i++) {
  try { const q = makeQ(s.id, d); if (new Set(q.opts).size !== 4) throw new Error('כפילות'); }
  catch (e) { fails++; if (fails < 12) console.log(s.id, d, e.message.slice(0, 110)); }
}
console.log('כשלים:', fails);
