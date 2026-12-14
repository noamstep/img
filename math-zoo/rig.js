// ===== שלד אנימציה =====
// כל חיה מונעת בזמן אמת: התנוחה נותנת "יעדים", וקפיצים מושכים אליהם את הגוף.
// מזה מגיעות התנועה הרכה, המעיכה בנחיתה, והזנב והראש שמתנדנדים אחרי הגוף.
const RIGS = new Set(), SYSTEMS = new Set();
let rigRaf = 0, rigLast = 0;
const J = (t, a, b, h) => t > a && t < b ? h * Math.sin(Math.PI * (t - a) / (b - a)) : 0; // קשת קפיצה
const ease = x => x < 0 ? 0 : x > 1 ? 1 : x * x * (3 - 2 * x);
const clamp = (x, a, b) => x < a ? a : x > b ? b : x;
// לכל ערוץ: [קשיחות הקפיץ, ריסון]
const CH = { lean: [150, 15], sy: [330, 15], hrot: [120, 13], hdx: [170, 18], hdy: [210, 20], aL: [160, 14], aR: [160, 14], fyL: [420, 28], fyR: [420, 28], fxL: [200, 16], fxR: [200, 16], tail: [70, 7], face: [300, 26] };

const POSES = {
  idle(r, t, T) {
    T.sy = 1 + .026 * Math.sin(r.t * 2.1 + r.seed); T.hrot = 2.4 * Math.sin(r.t * .8 + r.seed) + r.look;
    r.fid -= r.dt;
    if (r.fid < 0) { // תזוזה קטנה מדי פעם: מבט הצידה, קפיצונת, גירוד בראש
      r.fid = 3.5 + Math.random() * 6; const k = Math.random();
      if (k < .45) { r.look = (Math.random() < .5 ? -1 : 1) * (7 + Math.random() * 6); r.lookT = 1.1; } else if (k < .7) r.hopT = .42; else if (k < .85) r.scrT = 1.3;
    }
    if (r.lookT > 0 && (r.lookT -= r.dt) <= 0) r.look = 0;
    if (r.hopT > 0) { r.hopT -= r.dt; r.z = 9 * Math.sin(Math.PI * Math.max(0, r.hopT) / .42); T.sy = 1.05; T.aL = T.aR = 40; }
    if (r.scrT > 0) { r.scrT -= r.dt; T.aR = 128 + 9 * Math.sin(r.t * 22); T.hrot = 8; }
  },
  wave(r, t, T) {
    T.sy = 1 + .03 * Math.sin(r.t * 2.4 + r.seed); T.hrot = 3 * Math.sin(r.t * 1.1 + r.seed);
    if ((t + r.seed) % 3.4 < 1.7) { T.aR = 152 + 20 * Math.sin(t * 11); T.hrot += 5; T.sy += .02 * Math.sin(t * 11); }
  },
  cheer(r, t, T) {
    const z = J(t, .16, .6, 34) + J(t, .74, 1.12, 20); r.z = z; const air = z > 1;
    T.sy = t < .16 ? .78 : air ? 1.1 : 1; T.aL = T.aR = t < .16 ? -15 : 158 + 10 * Math.sin(t * 22);
    T.fyL = T.fyR = air ? -5 : 0; T.hrot = 6 * Math.sin(t * 9);
    return t > 1.5;
  },
  spin(r, t, T) { // סלטה לרצף הצלחות
    const z = J(t, .2, .98, 58); r.z = z; r.rot = t > .2 && t < .98 ? -360 * ease((t - .2) / .78) : 0;
    T.sy = t < .2 ? .72 : z > 1 ? 1.12 : 1; T.aL = T.aR = t < .2 ? -15 : 162; T.fyL = T.fyR = z > 1 ? -6 : 0;
    if (t > 1.05) { r.z += J(t, 1.05, 1.4, 16); T.aL = T.aR = 150 + 12 * Math.sin(t * 24); }
    return t > 1.6;
  },
  nope(r, t, T) { T.hrot = 13 * Math.sin(t * 17) * (1 - t / .7); T.sy = .97; return t > .7; },
  think(r, t, T) {
    T.hrot = -11 + 2 * Math.sin(t * 1.6); T.lean = -2; T.aR = 128 + 7 * Math.sin(t * 9);
    T.fyL = -4 * Math.max(0, Math.sin(t * 5)); T.tail *= .4; T.sy = 1 + .02 * Math.sin(t * 2);
  },
  dance(r, t, T) {
    const s = Math.sin(t * 7); T.lean = 10 * s; r.z = 7 * Math.abs(Math.sin(t * 7));
    T.aL = 95 + 60 * s; T.aR = 95 - 60 * s; T.fyL = -5 * Math.max(0, s); T.fyR = -5 * Math.max(0, -s);
    T.hrot = -7 * s; T.sy = 1 + .05 * Math.sin(t * 14);
    const c = (t + r.seed) % 5; if (c > 4.2) { r.rot = 360 * ease((c - 4.2) / .7); r.z += 22 * Math.sin(Math.PI * clamp((c - 4.2) / .7, 0, 1)); }
  },
  walk(r, t, T) {
    const ph = r.ph ?? t * 9.5, s = Math.sin(ph);
    T.fyL = -7 * Math.max(0, s); T.fyR = -7 * Math.max(0, -s); r.z = 2.4 * Math.abs(Math.cos(ph));
    T.lean = r.run ? 13 : 5; T.aL = 8 + 24 * s; T.aR = 8 - 24 * s; T.hrot = 2 * s; T.sy = 1 + .02 * Math.cos(ph * 2);
  },
  drag(r, t, T) { // מוחזקת באוויר: ידיים מתנופפות, רגליים מתנדנדות
    T.aL = 158 + 9 * Math.sin(t * 13); T.aR = 158 - 9 * Math.sin(t * 13);
    T.fyL = 5 + 3 * Math.sin(t * 9); T.fyR = 5 - 3 * Math.sin(t * 9);
    T.lean = r.dlean || 0; T.fxL = T.fxR = clamp(-(r.dlean || 0) * .22, -7, 7); T.sy = 1.07; T.hrot = -(r.dlean || 0) * .3;
  },
  drink(r, t, T) { T.lean = 24; T.hrot = -(18 + 7 * Math.sin(t * 9)); T.hdx = -5; T.hdy = 5; T.aL = T.aR = 14; T.tail *= .5; },
  sleep(r, t, T) { T.sy = .92 + .035 * Math.sin(t * 1.6); T.hrot = 13; T.hdy = 6; T.aL = T.aR = 2; T.tail = 0; T.lean = -3; },
  shake(r, t, T) { T.lean = 13 * Math.sin(t * 38); T.hrot = -10 * Math.sin(t * 38); T.aL = T.aR = 42; return t > .75; },
  ext(r, t, T) { if (r.xt) Object.assign(T, r.xt); r.rot = r.xrot || 0; } // תנוחה שמוכתבת מבחוץ (מפגשים בגן החיות)
};

class Rig {
  constructor(svg, sp) {
    this.svg = svg; this.sp = sp; this.t = Math.random() * 10; this.seed = Math.random() * 6.28; this.wag = .8 + Math.random() * .6;
    this.pose = 'idle'; this.pt = 0; this.then = null; this.mood = svg.dataset.mood || '';
    this.p = { lean: 0, sy: 1, hrot: 0, hdx: 0, hdy: 0, aL: 6, aR: 6, fyL: 0, fyR: 0, fxL: 0, fxR: 0, tail: 0, face: 1 };
    this.v = {}; for (const k in this.p) this.v[k] = 0;
    this.z = 0; this.pz = 0; this.pvz = 0; this.zb = 0; this.rot = 0; this.faceT = 1; this.lastFace = 1;
    this.look = 0; this.lookT = 0; this.hopT = 0; this.scrT = 0; this.fid = 1 + Math.random() * 5; this.dt = 0;
    const q = s => svg.querySelector(s);
    this.el = { all: q('.all'), hd: q('.hd'), hg: q('.hg'), al: q('.al'), ar: q('.ar'), fl: q('.fl'), fr: q('.fr'), tl: q('.tl'), shd: q('.shd') };
    this.el.shd.style.transformOrigin = '0px 69px';
    svg.classList.add('js'); svg._rig = this; RIGS.add(this); startRigs();
  }
  setMood(m) { m = m || ''; if (m === this.mood) return; this.mood = m; this.refresh(); }
  refresh() { this.el.hg.innerHTML = headG(this.sp, this.mood) + accG(this.sp); }
  play(pose, then) { this.pose = POSES[pose] ? pose : 'idle'; this.pt = 0; this.then = then || null; }
  step(dt) {
    if (this.skip) return;
    this.dt = dt; this.t += dt; this.pt += dt;
    const T = { lean: 0, sy: 1, hrot: 0, hdx: 0, hdy: 0, aL: 6, aR: 6, fyL: 0, fyR: 0, fxL: 0, fxR: 0, tail: 13 * Math.sin(this.t * 4.2 * this.wag + this.seed), face: this.faceT };
    this.z = 0; this.rot = 0;
    if (POSES[this.pose](this, this.pt, T)) this.play(this.then || 'idle');
    this.z += this.zb;
    // נחיתה: מעיכה לפי מהירות הנפילה
    if (this.z <= .01 && this.pz > .01) this.v.sy += clamp(this.pvz * .011, -3.4, -.5);
    this.pvz = (this.z - this.pz) / dt; this.pz = this.z;
    const p = this.p, v = this.v;
    for (const k in CH) { const c = CH[k]; v[k] += ((T[k] - p[k]) * c[0] - v[k] * c[1]) * dt; p[k] += v[k] * dt; }
    this.apply();
  }
  apply() {
    const p = this.p, e = this.el, sy = clamp(p.sy, .5, 1.4), sx = 1 + (1 - sy) * .75;
    e.all.style.transform = `translate(0px,${(-this.z).toFixed(2)}px)` + (this.rot ? ` translate(0px,-48px) rotate(${this.rot.toFixed(1)}deg) translate(0px,48px)` : '') + ` rotate(${(-p.lean).toFixed(2)}deg) scale(${sx.toFixed(3)},${sy.toFixed(3)})`;
    e.hd.style.transform = `translate(${p.hdx.toFixed(2)}px,${p.hdy.toFixed(2)}px) rotate(${p.hrot.toFixed(2)}deg)`;
    e.al.style.transform = `rotate(${p.aL.toFixed(1)}deg)`; e.ar.style.transform = `rotate(${(-p.aR).toFixed(1)}deg)`;
    e.fl.style.transform = `translate(${p.fxL.toFixed(1)}px,${p.fyL.toFixed(1)}px)`; e.fr.style.transform = `translate(${p.fxR.toFixed(1)}px,${p.fyR.toFixed(1)}px)`;
    e.tl.style.transform = `rotate(${p.tail.toFixed(1)}deg)`;
    const s = clamp(1 - this.z / 120, .4, 1); e.shd.style.transform = `scale(${s.toFixed(2)})`; e.shd.style.opacity = (.14 * s).toFixed(3);
    if (Math.abs(p.face - this.lastFace) > .004) { this.lastFace = p.face; this.svg.style.transform = `scaleX(${p.face.toFixed(3)})`; }
  }
}
function startRigs() { if (rigRaf || reduced()) return; rigLast = performance.now(); rigRaf = requestAnimationFrame(tickRigs); }
function tickRigs(now) {
  const dt = clamp((now - rigLast) / 1000, .001, .034); rigLast = now;
  for (const f of SYSTEMS) f(dt);
  for (const r of RIGS) { if (!r.svg.isConnected) { RIGS.delete(r); continue; } r.step(dt); }
  rigRaf = RIGS.size || SYSTEMS.size ? requestAnimationFrame(tickRigs) : 0;
}
document.addEventListener('visibilitychange', () => { rigLast = performance.now(); });
// מחיה כל חיה שמצוירת על המסך
function enliven(root = document) {
  if (reduced()) return;
  root.querySelectorAll('.ani:not(.js)').forEach(svg => {
    const r = new Rig(svg, svg.dataset.sp), c = svg.classList;
    if (c.contains('cheer')) r.play('cheer'); else r.play(c.contains('dance') ? 'dance' : c.contains('wave') ? 'wave' : c.contains('think') ? 'think' : c.contains('walk') ? 'walk' : 'idle');
  });
}
