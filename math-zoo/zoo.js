// ===== גן החיות החי =====
// החיות מטיילות, שותות מהאגם, ישנות, רודפות אחרי כדור, ואפשר להרים ולהזיז אותן.
// כששתי חיות נפגשות נבחר באקראי אחד משמונה סוגי מפגשים.
const ZSIZE = { mouse: .76, frog: .84, owl: .86, bunny: .9, penguin: .9, cat: .92, pig: .95, fox: .96, koala: .96, monkey: 1, panda: 1.04, tiger: 1.08, lion: 1.08, bear: 1.12, giraffe: 1.14, elephant: 1.2 };
const ACT_TYPES = ['hug', 'highfive', 'dance', 'tag', 'leap', 'chat', 'ride', 'boop'];
const Z = { on: false, actors: [], k: 1, hab: null, inn: null, fx: null, drag: null, ball: null, lastAct: '', onTap: null, px: 0, py: 0, pvx: 0, pvy: 0, sl: 0, vw: 0, ro: null };
const pondD = (x, y, m = 0) => Math.hypot((x - POND.cx) / (POND.rx + m), (y - POND.cy) / (POND.ry + m));
function pondEdge(x, y, m) { const a = Math.atan2((y - POND.cy) / (POND.ry + m), (x - POND.cx) / (POND.rx + m)); return [POND.cx + Math.cos(a) * (POND.rx + m), clamp(POND.cy + Math.sin(a) * (POND.ry + m), GY0, GY1)]; }
function pathClear(x0, y0, x1, y1) { for (let i = 1; i < 9; i++) if (pondD(x0 + (x1 - x0) * i / 9, y0 + (y1 - y0) * i / 9, 12) < 1) return false; return true; }
function freeSpot() { for (let i = 0; i < 40; i++) { const x = 50 + Math.random() * 1100, y = GY0 + 6 + Math.random() * (GY1 - GY0 - 8); if (pondD(x, y, 22) > 1) return [x, y]; } return [200, 380]; }
const depth = y => .7 + .52 * (y - GY0) / (GY1 - GY0);
const topY = a => a.y - a.h - a.wu * 1.02;
const lerp = (a, b, p) => a + (b - a) * p;

// --- צלילים ---
Object.assign(SFX, {
  slurp: () => tone([[520, 0, .07], [380, .06, .09]], 'sine', .07),
  splash: () => tone([[160, 0, .16], [520, .02, .1], [300, .08, .2]], 'triangle', .12),
  clap: () => tone([[1300, 0, .04], [900, .02, .05]], 'square', .06),
  whee: () => tone([[420, 0, .1], [620, .08, .1], [880, .16, .18]], 'sine', .09),
  giggle: () => tone([[880, 0, .07], [1040, .09, .07], [880, .18, .07], [1180, .27, .12]], 'triangle', .08),
  thump: (v = 1) => tone([[130, 0, .12], [90, .04, .12]], 'sine', .16 * v),
  blip: i => tone([[500 + (i % 8) * 60, 0, .07], [640 + (i % 5) * 70, .09, .07], [560 + (i % 3) * 90, .18, .1]], 'square', .035),
  tune: () => tone([[523, 0, .16], [659, .2, .16], [784, .4, .16], [659, .6, .16], [784, .8, .16], [1047, 1, .3]], 'triangle', .07)
});

// --- אפקטים קטנים: לבבות, תווים, טיפות, אדוות, בועות דיבור ---
function zfx(html, x, y, o = {}) {
  if (!Z.fx || reduced()) return; const e = document.createElement('div'); e.className = 'zp ' + (o.cls || ''); e.innerHTML = html;
  e.style.left = x * Z.k + 'px'; e.style.top = y * Z.k + 'px'; if (o.size) e.style.width = e.style.height = o.size * Z.k + 'px'; Z.fx.appendChild(e);
  const dx = (o.dx ?? (Math.random() - .5) * 30) * Z.k, dy = (o.dy ?? -60) * Z.k, c = 'translate(-50%,-50%)';
  const kf = o.arc ? [{ transform: `${c} scale(.5)`, opacity: 1 }, { transform: `${c} translate(${dx * .5}px,${dy}px) scale(1)`, opacity: 1, offset: .45 }, { transform: `${c} translate(${dx}px,${(o.fall ?? 10) * Z.k}px) scale(.7)`, opacity: 0 }]
    : [{ transform: `${c} scale(.2)`, opacity: 0 }, { transform: `${c} translate(${dx * .3}px,${dy * .35}px) scale(1.15)`, opacity: 1, offset: .3 }, { transform: `${c} translate(${dx}px,${dy}px) scale(.85)`, opacity: 0 }];
  e.animate(kf, { duration: o.d || 1100, delay: o.delay || 0, easing: 'ease-out', fill: 'both' }).onfinish = () => e.remove();
}
function zrip(x, y, s = 1) {
  if (!Z.fx || reduced()) return; const e = document.createElement('div'); e.className = 'zrip'; e.style.left = x * Z.k + 'px'; e.style.top = y * Z.k + 'px'; Z.fx.appendChild(e);
  e.animate([{ transform: `translate(-50%,-50%) scale(${.25 * s})`, opacity: .9 }, { transform: `translate(-50%,-50%) scale(${1.7 * s})`, opacity: 0 }], { duration: 900, easing: 'ease-out', fill: 'both' }).onfinish = () => e.remove();
}
function zbub(a, html, d = 900) {
  if (!Z.fx || reduced()) return; const e = document.createElement('div'); e.className = 'zbub'; e.innerHTML = html; e.style.left = a.x * Z.k + 'px'; e.style.top = (topY(a) - 4) * Z.k + 'px'; Z.fx.appendChild(e);
  const c = 'translate(-50%,-100%)';
  e.animate([{ transform: `${c} scale(0)`, opacity: 0 }, { transform: `${c} scale(1.12)`, opacity: 1, offset: .18 }, { transform: `${c} scale(1)`, opacity: 1, offset: .3 }, { transform: `${c} scale(1)`, opacity: 1, offset: .85 }, { transform: `${c} scale(.6)`, opacity: 0 }], { duration: d, fill: 'both' }).onfinish = () => e.remove();
}
function drops(x, y, n = 7, pow = 1) { for (let i = 0; i < n; i++) zfx(DROP, x + (Math.random() - .5) * 20, y, { size: 8 + Math.random() * 5, arc: 1, dx: (Math.random() - .5) * 90 * pow, dy: -(26 + Math.random() * 34) * pow, fall: 6, d: 650 + Math.random() * 250 }); }
const QM = '<svg viewBox="0 0 24 24"><text x="12" y="19" text-anchor="middle" font-size="20" font-weight="700" fill="#1e9be0" font-family="Rubik,sans-serif">?</text></svg>';
const FLW = '<svg viewBox="0 0 24 24"><g fill="#ff7fb0"><circle cx="12" cy="5.5" r="4"/><circle cx="18" cy="10" r="4"/><circle cx="16" cy="17" r="4"/><circle cx="8" cy="17" r="4"/><circle cx="6" cy="10" r="4"/></g><circle cx="12" cy="12" r="3.6" fill="#ffd23f"/></svg>';
const ICONS = () => [HEART, STAR, NOTE, QM, FLW, NUT];

// פרפרים שמרחפים בגן
function butterfly(i) {
  if (!Z.fx || reduced()) return; const e = document.createElement('div'); e.className = 'zfly'; const c = ['#ff7fb0', '#ffd23f', '#b78bff'][i % 3];
  e.innerHTML = `<svg viewBox="-12 -10 24 20"><g class="wing"><path d="M0 0Q-12-12-10 0Q-12 9 0 3Z" fill="${c}"/><path d="M0 0Q12-12 10 0Q12 9 0 3Z" fill="${c}"/></g><path d="M0-4V5" stroke="#3a2a2a" stroke-width="1.6" stroke-linecap="round"/></svg>`;
  Z.fx.appendChild(e);
  const pt = () => `translate(${(60 + Math.random() * 1080) * Z.k}px,${(150 + Math.random() * 200) * Z.k}px)`, kf = [pt()]; for (let j = 0; j < 7; j++) kf.push(pt()); kf.push(kf[0]);
  e.animate(kf.map(t => ({ transform: t })), { duration: 52000 + i * 9000, iterations: Infinity, easing: 'ease-in-out' });
}
// --- יצירה ---
function mkActor(z, x, y) {
  const el = document.createElement('button'); el.className = 'zani'; el.dataset.z = z; el.setAttribute('aria-label', SPECIES[z].name); el.innerHTML = animal(z);
  Z.inn.insertBefore(el, Z.fx);
  const rig = new Rig(el.firstElementChild, z);
  const a = { z, el, rig, x, y, h: 0, vh: 0, vx: 0, dir: Math.random() < .5 ? -1 : 1, st: 'idle', t: 0, next: .5 + Math.random() * 4, cool: 3 + Math.random() * 6, dcool: 6 + Math.random() * 30, kcool: 0, size: ZSIZE[z] || 1, sp: 42 + Math.random() * 14, w: 0, zz: -1, zi: 0, moodT: 0, ph: 0, rt: 0, zt: 0, sc: 1, wu: 92 };
  Z.actors.push(a); return a;
}
function mkBall() {
  const el = document.createElement('button'); el.className = 'zball'; el.setAttribute('aria-label', 'כדור'); el.innerHTML = BALL; Z.inn.insertBefore(el, Z.fx);
  Z.ball = { el, svg: el.firstElementChild, x: 430, y: 396, h: 0, vx: 0, vy: 0, vh: 0, rot: 0, chaser: null, hold: false, rest: 0 };
}
function zooStart(sel) {
  zooStop(); Z.hab = $('#hab'); Z.inn = $('.habin'); Z.fx = $('.habfx'); if (!Z.inn) return;
  Z.on = true; Z.actors = []; Z.drag = null; Z.k = Z.inn.clientHeight / 420;
  const owned = ZOO_ORDER.filter(z => P.zoo.includes(z));
  shuf(owned.map((z, i) => i)).forEach((slot, i) => {
    const z = owned[i]; let x = clamp(70 + (slot + .5) * 1060 / owned.length + (Math.random() - .5) * 40, 40, 1160), y = GY0 + 8 + Math.random() * (GY1 - GY0 - 10);
    if (pondD(x, y, 22) < 1) [x, y] = pondEdge(x, y, 26);
    const a = mkActor(z, x, y);
    if (z === sel && !reduced()) { a.h = 340; a.st = 'fall'; a.rig.play('drag'); a.rig.setMood('wow'); } // חיה חדשה נוחתת מהשמיים
  });
  mkBall(); for (let i = 0; i < 3; i++) butterfly(i);
  Z.ro = new ResizeObserver(() => { if (Z.inn) Z.k = Z.inn.clientHeight / 420; }); Z.ro.observe(Z.inn);
  Z.inn.addEventListener('pointerdown', zDown); Z.inn.addEventListener('pointermove', zMove); Z.inn.addEventListener('pointerup', zUp); Z.inn.addEventListener('pointercancel', zUp);
  SYSTEMS.add(zooTick); startRigs(); zooTick(.016);
}
function zooStop() { Z.on = false; SYSTEMS.delete(zooTick); if (Z.ro) { Z.ro.disconnect(); Z.ro = null; } Z.actors = []; Z.ball = null; Z.drag = null; }

// --- מצבים בסיסיים ---
function setMood(a, m, dur) { a.rig.setMood(m); a.moodT = dur || 0; }
function toIdle(a) { a.st = 'idle'; a.t = 0; a.next = 1 + Math.random() * 4; a.onArrive = null; a.rig.run = false; a.rig.play('idle'); }
function walkTo(a, tx, ty, spd, cb) { a.st = 'walk'; a.t = 0; a.tx = clamp(tx, 30, 1170); a.ty = clamp(ty, GY0, GY1); a.spd = spd || a.sp; a.onArrive = cb || null; a.rig.run = a.spd > 70; a.rig.play('walk'); }
// צעד אחד לכיוון נקודה; מחזיר את המרחק שנשאר. לא נכנסים לאגם
function moveTo(a, tx, ty, spd, dt) {
  const dx = tx - a.x, dy = ty - a.y, d = Math.hypot(dx, dy); if (d < .5) return d;
  const st = Math.min(d, spd * dt * (.55 + a.sc * .45)); a.x = clamp(a.x + dx / d * st, 30, 1170); a.y = clamp(a.y + dy / d * st, GY0, GY1);
  if (Math.abs(dx) > 2) a.dir = dx > 0 ? 1 : -1;
  if (pondD(a.x, a.y, 9) < 1) [a.x, a.y] = pondEdge(a.x, a.y, 9);
  a.ph += st * .21; a.rig.ph = a.ph; return d - st;
}
function wanderTarget(a) { for (let i = 0; i < 12; i++) { const x = clamp(a.x + (Math.random() - .5) * 460, 40, 1160), y = GY0 + 6 + Math.random() * (GY1 - GY0 - 8); if (pondD(x, y, 20) > 1 && pathClear(a.x, a.y, x, y)) return [x, y]; } return [a.x, a.y]; }
function goDrink(a) { const [ex, ey] = pondEdge(a.x, a.y, 14); walkTo(a, ex, ey, a.sp * 1.25, drinkStart); }
function drinkStart(a) { a.st = 'drink'; a.t = 0; a.rt = .2; a.dir = POND.cx >= a.x ? 1 : -1; a.rig.play('drink'); setMood(a, 'sleep'); }
function splash(a) {
  SFX.splash(); drops(a.x, a.y - 6, 10, 1.3); zrip(a.x, a.y, 1.6); zrip(a.x, a.y, 1); setMood(a, 'wow', 1.2);
  a.st = 'hop'; a.t = 0; a.hx0 = a.x; a.hy0 = a.y; [a.hx1, a.hy1] = pondEdge(a.x, a.y, 20);
}

function updActor(a, dt) {
  a.t += dt; a.cool -= dt; a.dcool -= dt; a.kcool -= dt; a.zi = 0;
  if (a.moodT > 0 && (a.moodT -= dt) <= 0) a.rig.setMood('');
  a.sc = depth(a.y) * a.size; a.wu = 92 * a.sc;
  const R = a.rig;
  switch (a.st) {
    case 'idle':
      if (a.t > a.next) {
        const k = Math.random();
        if (a.dcool <= 0 && (pondD(a.x, a.y, 75) < 1 || k < .13)) goDrink(a); // קרובה למים? הולכת לשתות
        else if (k < .76) { const [tx, ty] = wanderTarget(a); walkTo(a, tx, ty); }
        else if (k < .87) { a.st = 'nap'; a.t = 0; a.dur = 6 + Math.random() * 6; a.zt = .4; R.play('sleep'); setMood(a, 'sleep'); }
        else { a.t = 0; a.next = 1.5 + Math.random() * 3; a.dir = -a.dir; }
      }
      break;
    case 'walk':
      if (moveTo(a, a.tx, a.ty, a.spd, dt) < 3 || a.t > 12) { const f = a.onArrive; a.onArrive = null; if (f) f(a); else toIdle(a); }
      break;
    case 'drink':
      if ((a.rt -= dt) <= 0) { a.rt = .55; const mx = a.x + a.dir * a.wu * .42, my = lerp(a.y, POND.cy, .3); zrip(mx, my, .7); SFX.slurp(); if (Math.random() < .7) zfx(DROP, mx, a.y - a.wu * .3, { size: 8, arc: 1, dx: a.dir * 10, dy: -14, fall: 8, d: 600 }); }
      if (a.t > 3.4) { a.dcool = 26 + Math.random() * 30; toIdle(a); setMood(a, 'happy', 1.6); zfx(HEART, a.x, topY(a) + 8, { size: 15 }); R.play('cheer'); }
      break;
    case 'nap':
      if ((a.zt -= dt) <= 0) { a.zt = 1.3; zfx('<b>z</b>', a.x + a.wu * .28, topY(a) + a.wu * .2, { cls: 'zz', dx: 16, dy: -44, d: 1700 }); }
      if (a.t > a.dur) { toIdle(a); setMood(a, ''); R.play('cheer'); }
      break;
    case 'drag': {
      // כשמרימים גבוה מעל הדשא, החיה נשארת באותו עומק ורק עולה באוויר
      const feetY = Z.py + a.wu * .52; if (feetY >= GY0 || a.gy == null) a.gy = clamp(feetY, GY0, GY1);
      const gy = a.gy, ox = a.x, k = Math.min(1, dt * 16);
      a.x += (clamp(Z.px, 30, 1170) - a.x) * k; a.y += (gy - a.y) * k; a.h += (Math.max(18, gy - feetY + 18) - a.h) * Math.min(1, dt * 14);
      a.vx = (a.x - ox) / dt; R.dlean = clamp(a.vx * .07, -38, 38) * a.dir; a.zi = 3000;
      break;
    }
    case 'fall':
      a.vh -= 1500 * dt; a.h += a.vh * dt; a.x = clamp(a.x + a.vx * dt, 30, 1170); a.vx *= (1 - 3 * dt); R.dlean = clamp(a.vx * .05, -30, 30) * a.dir; a.zi = 3000;
      if (a.h <= 0) {
        a.h = 0; a.vx = 0; SFX.thump();
        if (pondD(a.x, a.y, -10) < 1) splash(a);
        else { toIdle(a); a.next = .5 + Math.random() * .6; setMood(a, 'happy', 1.2); a.cool = Math.min(a.cool, .2); if (pondD(a.x, a.y, 80) < 1) a.dcool = 0; zfx(STAR, a.x - 12, a.y - 6, { size: 10, dy: -18, dx: -16, d: 500 }); zfx(STAR, a.x + 12, a.y - 6, { size: 10, dy: -18, dx: 16, d: 500 }); }
      }
      break;
    case 'hop': {
      const p = a.t / .55; a.x = lerp(a.hx0, a.hx1, ease(p)); a.y = lerp(a.hy0, a.hy1, ease(p)); a.h = 36 * a.sc * Math.sin(Math.PI * clamp(p, 0, 1));
      if (p >= 1) { a.h = 0; a.st = 'shake'; a.t = 0; R.play('shake'); drops(a.x, a.y - a.wu * .5, 8, .8); }
      break;
    }
    case 'shake': if (a.t > .85) { toIdle(a); setMood(a, 'happy', 1.2); } break;
    case 'act': if (a.act && a.act.a === a) { a.act.t += dt; if (ACTS[a.act.type](a.act, dt)) endAct(a.act); } break;
  }
}

// --- מפגשים ---
const isFree = a => (a.st === 'idle' || (a.st === 'walk' && !a.onArrive)) && a.cool <= 0 && a.h <= 0;
function meetCheck() {
  const A = Z.actors;
  for (let i = 0; i < A.length; i++) { const a = A[i]; if (!isFree(a)) continue;
    for (let j = i + 1; j < A.length; j++) { const b = A[j]; if (!isFree(b)) continue;
      if (Math.abs(a.x - b.x) < (a.wu + b.wu) * .42 && Math.abs(a.y - b.y) < 17 && pondD((a.x + b.x) / 2, (a.y + b.y) / 2, 16) > 1) { startAct(a, b); break; } } }
}
function startAct(a, b) {
  let type; do type = pick(ACT_TYPES); while (type === Z.lastAct); Z.lastAct = type;
  const act = { type, a, b, t: 0, ev: {}, u: (a.wu + b.wu) / 2 };
  if (type === 'ride') { act.r = a.size <= b.size ? a : b; act.c = act.r === a ? b : a; }
  [a, b].forEach(q => { q.act = act; q.st = 'act'; q.onArrive = null; q.rig.run = false; q.rig.xt = {}; q.rig.xrot = 0; q.rig.play('ext'); q.moodT = 0; });
  a.dir = Math.sign(b.x - a.x) || 1; b.dir = -a.dir;
  zfx('<b>!</b>', (a.x + b.x) / 2, Math.min(topY(a), topY(b)) - 2, { cls: 'zx', dx: 0, dy: -22, d: 650 }); SFX.pop();
}
function endAct(act) {
  const { a, b } = act;
  [a, b].forEach(q => { q.act = null; q.rig.xt = null; q.rig.xrot = 0; q.h = 0; toIdle(q); q.cool = 9 + Math.random() * 8; setMood(q, 'happy', 1.4); });
  if (Math.abs(a.x - b.x) < act.u * .5) { const s = Math.sign(b.x - a.x) || 1; walkTo(a, a.x - s * act.u * .5, a.y); walkTo(b, b.x + s * act.u * .5, b.y); }
}
function breakAct(a) { // חיה נלקחה באמצע מפגש: החברה שלה מופתעת
  const act = a.act; if (!act) return; const o = act.a === a ? act.b : act.a;
  [a, o].forEach(q => { q.act = null; q.rig.xt = null; q.rig.xrot = 0; q.cool = 6; });
  if (o.h > 1) { o.st = 'fall'; o.vh = 0; o.vx = 0; o.rig.play('drag'); } else { o.h = 0; toIdle(o); }
  setMood(o, 'wow', 1.2);
}
const settle = (act, D, dt, kk = 6) => { const { a, b } = act, s = Math.sign(b.x - a.x) || 1, mid = clamp((a.x + b.x) / 2, 40 + D / 2, 1160 - D / 2), y = (a.y + b.y) / 2, k = Math.min(1, dt * kk); a.x += (mid - s * D / 2 - a.x) * k; b.x += (mid + s * D / 2 - b.x) * k; a.y += (y - .4 - a.y) * k; b.y += (y + .4 - b.y) * k; a.dir = s; b.dir = -s; return s; };
const once = (act, key, t, fn) => { if (act.t >= t && !act.ev[key]) { act.ev[key] = 1; fn(); } };
const both = (act, fn) => { fn(act.a, 1); fn(act.b, -1); };
const midx = act => (act.a.x + act.b.x) / 2;
function fleeTarget(a, b) { for (let i = 0; i < 14; i++) { const s = (Math.sign(a.x - b.x) || 1) * (i > 6 ? -1 : 1), x = clamp(a.x + s * (170 + Math.random() * 160), 50, 1150), y = GY0 + 6 + Math.random() * (GY1 - GY0 - 8); if (pondD(x, y, 22) > 1 && Math.abs(x - a.x) > 90) return [x, y]; } return freeSpot(); }

const ACTS = {
  hug(act, dt) { // חיבוק
    const t = act.t; settle(act, t < .35 ? act.u * .6 : act.u * .36, dt);
    both(act, q => { q.rig.xt = t < .3 ? { aL: 70, aR: 40, lean: 4 } : { aL: 100, aR: 62, lean: 9, sy: 1 + .05 * Math.sin(t * 9), hrot: -7, hdx: -2 }; });
    once(act, 'm', .3, () => { both(act, q => q.rig.setMood('happy')); SFX.boop(3); });
    [.6, 1, 1.4, 1.8].forEach((tt, i) => once(act, 'h' + i, tt, () => zfx(HEART, midx(act) + (Math.random() - .5) * 24, Math.min(topY(act.a), topY(act.b)) + 12, { size: 15 })));
    return t > 2.4;
  },
  highfive(act, dt) { // כיף באוויר
    const t = act.t; settle(act, act.u * .62, dt); const z = J(t, .4, 1, 34);
    both(act, (q, sg) => { q.h = z * q.sc; q.rig.xt = t < .4 ? { sy: .78, aL: -12, aR: -12 } : t < 1 ? { sy: 1.1, aL: 168, aR: 30, fyL: -5, fyR: -5 } : { aL: 150 + 12 * Math.sin(t * 20) * sg, aR: 150 - 12 * Math.sin(t * 20) * sg }; });
    once(act, 'c', .68, () => { const x = midx(act), y = (topY(act.a) + topY(act.b)) / 2 + act.u * .22; zfx(STAR, x, y, { size: 22, dx: 0, dy: -18, d: 600 }); for (let i = 0; i < 5; i++) zfx(STAR, x, y, { size: 8, dx: (Math.random() - .5) * 70, dy: -10 - Math.random() * 40, d: 500 }); SFX.clap(); both(act, q => q.rig.setMood('happy')); });
    return t > 1.9;
  },
  dance(act, dt) { // ריקוד משותף, עם סיבוב באמצע
    const t = act.t; settle(act, act.u * .8, dt, 3);
    both(act, (q, sg) => { const s = Math.sin(t * 7) * sg; q.h = 7 * Math.abs(Math.sin(t * 7)) * q.sc; q.rig.xrot = t > 2 && t < 2.7 ? 360 * ease((t - 2) / .7) * sg : 0; if (q.rig.xrot) q.h += 20 * q.sc * Math.sin(Math.PI * (t - 2) / .7); q.rig.xt = { lean: 9 * s, aL: 95 + 60 * s, aR: 95 - 60 * s, fyL: -5 * Math.max(0, s), fyR: -5 * Math.max(0, -s), hrot: -7 * s, sy: 1 + .05 * Math.sin(t * 14) }; });
    once(act, 'm', .1, () => { both(act, q => q.rig.setMood('happy')); SFX.tune(); });
    for (let i = 0; i < 6; i++) once(act, 'n' + i, .3 + i * .6, () => { const q = i % 2 ? act.a : act.b; zfx(NOTE, q.x + (Math.random() - .5) * 30, topY(q) + 8, { size: 16, dy: -50, d: 1300 }); });
    return t > 4;
  },
  tag(act, dt) { // תופסת
    const t = act.t, { a, b } = act;
    if (t < .55) { settle(act, act.u * .5, dt); a.rig.xt = { aL: 96, lean: 8 }; b.rig.xt = {}; once(act, 'p', .3, () => { SFX.boop(6); b.rig.setMood('wow'); zfx('<b>!</b>', b.x, topY(b) - 2, { cls: 'zx', dx: 0, dy: -20, d: 600 }); }); return false; }
    if (!act.ev.end) {
      once(act, 'run', .55, () => { [act.tx, act.ty] = fleeTarget(a, b); a.rig.setMood('happy'); a.rig.run = true; a.rig.play('walk'); SFX.giggle(); });
      once(act, 'chase', 1, () => { b.rig.setMood(''); b.rig.run = true; b.rig.play('walk'); });
      if (moveTo(a, act.tx, act.ty, 128, dt) < 6) [act.tx, act.ty] = fleeTarget(a, b);
      if (t > 1) moveTo(b, a.x, a.y + .5, 152, dt); else b.rig.xt = { sy: .94, aL: 40, aR: 40 };
      if ((t > 1.5 && Math.hypot(a.x - b.x, a.y - b.y) < act.u * .5) || t > 4.4) { act.ev.end = 1; act.te = t; both(act, q => { q.rig.run = false; q.rig.xt = {}; q.rig.play('ext'); q.rig.setMood('happy'); }); a.dir = Math.sign(b.x - a.x) || 1; b.dir = -a.dir; SFX.giggle(); zfx(STAR, midx(act), Math.min(topY(a), topY(b)) + 10, { size: 16, dy: -30 }); }
      return false;
    }
    const e = t - act.te; both(act, q => { q.h = 8 * Math.abs(Math.sin(e * 13)) * q.sc; q.rig.xt = { aL: 60, aR: 60, sy: 1 + .04 * Math.sin(e * 26) }; });
    return e > 1;
  },
  leap(act, dt) { // סלטה מעל החברה
    const t = act.t, { a, b } = act, u = act.u;
    if (t < .45) { act.s = settle(act, u * .78, dt, 9); a.rig.xt = t > .25 ? { sy: .76, aL: -15, aR: -15 } : {}; b.rig.xt = {}; return false; }
    once(act, 'j', .45, () => { SFX.whee(); b.rig.setMood('wow'); a.rig.setMood('happy'); act.x0 = a.x; act.x1 = clamp(b.x + act.s * u * .78, 30, 1170); });
    const p = clamp((t - .45) / .9, 0, 1);
    if (p < 1) { a.x = lerp(act.x0, act.x1, p); a.h = (b.wu * 1.2 + 16) * Math.sin(Math.PI * p); a.rig.xrot = -360 * ease(p); a.rig.xt = { sy: 1.08, aL: 150, aR: 150, fyL: -6, fyR: -6 }; a.zi = 1500; }
    else { a.h = 0; a.rig.xrot = 0; a.rig.xt = { aL: 150, aR: 150 }; once(act, 'l', 0, () => { SFX.thump(); a.dir = -act.s; b.rig.setMood('happy'); zfx(STAR, a.x, a.y - 6, { size: 12, dy: -22, d: 500 }); }); }
    b.rig.xt = p > .04 && p < .96 ? { sy: .64, hdy: 7, aL: 45, aR: 45 } : { aL: 150 + 10 * Math.sin(t * 22), aR: 150 - 10 * Math.sin(t * 22) };
    return t > 2.3;
  },
  chat(act, dt) { // שיחה בבועות
    const t = act.t, { a, b } = act; settle(act, act.u * .9, dt);
    const sp = t < 1.25 ? a : t < 2.35 ? b : a, ls = sp === a ? b : a;
    if (t < 3.4) { sp.rig.xt = t > .25 ? { hrot: 5 * Math.sin(t * 15), aL: 70 + 25 * Math.sin(t * 7), sy: 1 + .03 * Math.sin(t * 15) } : {}; ls.rig.xt = { hrot: 6 * Math.sin(t * 4), hdy: 1 }; }
    else both(act, q => { q.h = 7 * Math.abs(Math.sin((t - 3.4) * 13)) * q.sc; q.rig.xt = { aL: 60, aR: 60 }; });
    [[.3, a], [1.4, b], [2.5, a]].forEach(([tt, q], i) => once(act, 'b' + i, tt, () => { zbub(q, pick(ICONS()), 950); SFX.blip(ZOO_ORDER.indexOf(q.z) + i); }));
    once(act, 'e', 3.4, () => { both(act, q => q.rig.setMood('happy')); SFX.giggle(); });
    return t > 4.1;
  },
  ride(act, dt) { // הקטנה רוכבת על הראש של הגדולה
    const t = act.t, r = act.r, c = act.c, topH = c.wu * .93;
    if (t < .5) { settle(act, act.u * .6, dt); r.rig.xt = t > .3 ? { sy: .78 } : {}; c.rig.xt = {}; return false; }
    once(act, 'up', .5, () => { SFX.whee(); r.rig.setMood('happy'); act.rx = r.x; let d = c.x > 600 ? -1 : 1, tx = clamp(c.x + d * (120 + Math.random() * 90), 60, 1140); if (!pathClear(c.x, c.y, tx, c.y)) tx = clamp(c.x - d * 130, 60, 1140); act.tx = tx; });
    if (t < 1.1) { const p = (t - .5) / .6; r.x = lerp(act.rx, c.x, ease(p)); r.y = c.y + .6; r.h = topH * ease(p) + 26 * r.sc * Math.sin(Math.PI * p); r.rig.xt = { aL: 150, aR: 150, fyL: -5, fyR: -5 }; c.rig.xt = { sy: p > .8 ? .9 : 1 }; r.zi = 1500; return false; }
    if (t < 3.7) {
      once(act, 'go', 1.1, () => { c.rig.setMood('happy'); c.rig.play('walk'); });
      if (moveTo(c, act.tx, c.y, 44, dt) < 3 && !act.ev.stop) { act.ev.stop = 1; c.rig.xt = { sy: 1 + .03 * Math.sin(t * 8) }; c.rig.play('ext'); }
      r.x = c.x; r.y = c.y + .6; r.dir = c.dir; r.h = topH + 2.5 * Math.abs(Math.sin(c.ph)) * c.sc; r.zi = 1500;
      r.rig.xt = { aL: 155 + 12 * Math.sin(t * 12), aR: 155 - 12 * Math.sin(t * 12), sy: 1 + .03 * Math.sin(t * 10) };
      [1.7, 2.4, 3.1].forEach((tt, i) => once(act, 's' + i, tt, () => zfx(STAR, r.x, topY(r) + 6, { size: 12, dy: -34 })));
      return false;
    }
    once(act, 'off', 3.7, () => { c.rig.xt = {}; c.rig.play('ext'); act.rx = r.x; act.ox = clamp(c.x - c.dir * act.u * .75, 30, 1170); SFX.whee(); });
    const p = clamp((t - 3.7) / .55, 0, 1); r.x = lerp(act.rx, act.ox, p); r.h = topH * (1 - ease(p)) + 20 * r.sc * Math.sin(Math.PI * p); r.zi = 1500; r.rig.xt = { aL: 150, aR: 150 };
    if (p >= 1) { r.h = 0; once(act, 'ld', 0, () => SFX.thump()); }
    return t > 4.6;
  },
  boop(act, dt) { // אף באף
    const t = act.t; settle(act, act.u * .52, dt);
    both(act, q => { q.rig.xt = t < .2 ? {} : t < .6 ? { lean: 15, hdx: -6, hrot: -4, aL: 20, aR: 20 } : t < .95 ? { lean: -10, sy: .9, hrot: 8 } : { aL: 60, aR: 60, sy: 1 + .04 * Math.sin(t * 28) }; q.h = t > 1 ? 8 * Math.abs(Math.sin((t - 1) * 13)) * q.sc : 0; });
    once(act, 'b', .58, () => { zfx(STAR, midx(act), (topY(act.a) + topY(act.b)) / 2 + act.u * .42, { size: 18, dx: 0, dy: -18, d: 550 }); SFX.boop(9); both(act, q => q.rig.setMood('wow')); });
    once(act, 'g', 1, () => { both(act, q => q.rig.setMood('happy')); SFX.giggle(); });
    return t > 2;
  }
};

// --- כדור ---
function kick(a) {
  const b = Z.ball; if (!b) return toIdle(a); b.chaser = null;
  if (b.hold || Math.hypot(a.x - b.x, a.y - b.y) > a.wu * .8) return toIdle(a);
  const dir = b.x >= a.x ? 1 : -1; a.dir = dir; b.vx = dir * (170 + Math.random() * 170); b.vy = (Math.random() - .5) * 90; b.vh = 270 + Math.random() * 170; b.rest = 0;
  a.kcool = 5 + Math.random() * 5; SFX.thump(); toIdle(a); setMood(a, 'happy', 1.2); a.rig.play('cheer'); zfx(STAR, b.x, b.y - 10, { size: 14, dy: -20, d: 450 });
}
function updBall(dt) {
  const b = Z.ball; if (!b) return;
  if (b.hold) { const gy = clamp(Z.py + 8, GY0, GY1), k = Math.min(1, dt * 18); b.x += (clamp(Z.px, 24, 1176) - b.x) * k; b.y += (gy - b.y) * k; b.h += (Math.max(10, gy - Z.py) - b.h) * k; b.rot += Z.pvx * dt * .8; }
  else {
    b.vh -= 1400 * dt; b.h += b.vh * dt; b.x += b.vx * dt; b.y += b.vy * dt;
    if (b.h <= 0) {
      b.h = 0; const wet = pondD(b.x, b.y, -4) < 1;
      if (b.vh < -130) { if (wet) { SFX.splash(); drops(b.x, b.y, 6, .9); zrip(b.x, b.y, 1.1); b.vh = -b.vh * .3; } else { SFX.thump(.5); b.vh = -b.vh * .56; } } else b.vh = 0;
      const f = wet ? 5 : 1.7; b.vx *= (1 - f * dt); b.vy *= (1 - f * dt);
    }
    if (b.x < 24) { b.x = 24; b.vx = Math.abs(b.vx) * .7; } else if (b.x > 1176) { b.x = 1176; b.vx = -Math.abs(b.vx) * .7; }
    if (b.y < GY0) { b.y = GY0; b.vy = Math.abs(b.vy) * .6; } else if (b.y > GY1) { b.y = GY1; b.vy = -Math.abs(b.vy) * .6; }
    b.rot += b.vx * dt * 2.3;
    const spd = Math.hypot(b.vx, b.vy);
    if (b.chaser && (b.chaser.st !== 'walk' || b.chaser.onArrive !== kick)) b.chaser = null;
    if (spd > 40 || b.h > 2) b.rest = 0;
    else if (pondD(b.x, b.y, 4) < 1) { // כדור שנח במים קופץ חזרה לחוף
      if ((b.rest += dt) > 1.1) { const [ex, ey] = pondEdge(b.x, b.y, 30); b.vx = (ex - b.x) * 1.5; b.vy = (ey - b.y) * 1.5; b.vh = 230; b.rest = 0; zrip(b.x, b.y, 1); drops(b.x, b.y, 4, .7); SFX.slurp(); }
    }
    else if (!b.chaser && (b.rest += dt) > .9) { // חיה קרובה רצה לבעוט
      let best = null, bd = 240;
      for (const a of Z.actors) if ((a.st === 'idle' || (a.st === 'walk' && !a.onArrive)) && a.kcool <= 0) { const d = Math.hypot(a.x - b.x, (a.y - b.y) * 2); if (d < bd) { bd = d; best = a; } }
      if (best) { const side = best.x < b.x ? -1 : 1; b.chaser = best; walkTo(best, b.x + side * best.wu * .32, b.y - 1, 96, kick); best.rig.setMood('happy'); best.moodT = 3; }
      else b.rest = 0;
    }
  }
  const w = 34 * depth(b.y) * Z.k;
  b.el.style.width = w.toFixed(1) + 'px'; b.el.style.transform = `translate3d(${(b.x * Z.k - w / 2).toFixed(1)}px,${(b.y * Z.k - w).toFixed(1)}px,0)`; b.el.style.zIndex = Math.round(b.y * 2) + (b.hold ? 3000 : 0);
  b.svg.style.transform = `translateY(${(-b.h * Z.k).toFixed(1)}px) rotate(${b.rot.toFixed(1)}deg)`; b.el.style.setProperty('--s', clamp(1 - b.h / 160, .35, 1).toFixed(2));
}

// --- מיקום על המסך ---
function place(a) {
  const w = a.wu * Z.k; if (Math.abs(w - a.w) > .4) { a.w = w; a.el.style.width = w.toFixed(1) + 'px'; }
  a.el.style.transform = `translate3d(${(a.x * Z.k - w / 2).toFixed(1)}px,${(a.y * Z.k - w * 176 / 148 * .943).toFixed(1)}px,0)`;
  const zi = Math.round(a.y * 2) + a.zi; if (zi !== a.zz) { a.zz = zi; a.el.style.zIndex = zi; }
  a.rig.zb = a.h / (a.wu / 148); a.rig.faceT = -a.dir;
  const sx = a.x * Z.k - Z.sl; a.rig.skip = sx < -w * 1.5 || sx > Z.vw + w * 1.5;
}
function zooTick(dt) {
  if (!Z.on || !Z.inn || !Z.inn.isConnected) { zooStop(); return; }
  Z.sl = Z.hab.scrollLeft; Z.vw = Z.hab.clientWidth;
  const d = Z.drag;
  if (d) {
    const hr = Z.hab.getBoundingClientRect();
    if (d.moved) { if (d.cx < hr.left + 46) Z.hab.scrollLeft = Z.sl - 420 * dt; else if (d.cx > hr.right - 46) Z.hab.scrollLeft = Z.sl + 420 * dt; }
    const nx = (d.cx - hr.left + Z.sl) / Z.k, ny = (d.cy - hr.top) / Z.k;
    Z.pvx += ((nx - Z.px) / dt - Z.pvx) * .35; Z.pvy += ((ny - Z.py) / dt - Z.pvy) * .35; Z.px = nx; Z.py = ny;
  }
  for (const a of Z.actors) updActor(a, dt);
  meetCheck(); updBall(dt);
  for (const a of Z.actors) place(a);
}

// --- מגע: לחיצה קצרה או גרירה ---
function zDown(e) {
  const t = e.target.closest('.zani,.zball'); if (!t) return; e.preventDefault();
  const isBall = t.classList.contains('zball'), a = isBall ? Z.ball : Z.actors.find(q => q.el === t); if (!a) return;
  const hr = Z.hab.getBoundingClientRect();
  Z.drag = { a, isBall, sx: e.clientX, sy: e.clientY, cx: e.clientX, cy: e.clientY, moved: false, id: e.pointerId };
  Z.px = (e.clientX - hr.left + Z.hab.scrollLeft) / Z.k; Z.py = (e.clientY - hr.top) / Z.k; Z.pvx = Z.pvy = 0;
  try { t.setPointerCapture(e.pointerId); } catch (_) { }
}
function zMove(e) {
  const d = Z.drag; if (!d || e.pointerId !== d.id) return; d.cx = e.clientX; d.cy = e.clientY;
  if (!d.moved && Math.hypot(d.cx - d.sx, d.cy - d.sy) > 8 && !reduced()) {
    d.moved = true; const a = d.a;
    if (d.isBall) { a.hold = true; a.chaser = null; a.vx = a.vy = a.vh = 0; }
    else { if (a.act) breakAct(a); if (Z.ball && Z.ball.chaser === a) Z.ball.chaser = null; a.onArrive = null; a.st = 'drag'; a.gy = a.y; a.moodT = 0; a.rig.run = false; a.rig.play('drag'); a.rig.setMood('wow'); a.el.classList.add('held'); SFX.whee(); }
  }
}
function zUp(e) {
  const d = Z.drag; if (!d || e.pointerId !== d.id) return; Z.drag = null; const a = d.a;
  if (!d.moved) { if (d.isBall) { a.vh = 300; a.vx = (Math.random() - .5) * 160; a.rest = 0; SFX.thump(.6); } else if (Z.onTap) Z.onTap(a); return; }
  if (d.isBall) { a.hold = false; a.vx = clamp(Z.pvx * .9, -520, 520); a.vy = clamp(Z.pvy * .35, -150, 150); a.vh = clamp(-Z.pvy * 1.1, 0, 620) + 60; a.rest = 0; }
  else { a.st = 'fall'; a.vh = clamp(-Z.pvy * .6, 0, 430); a.vx = clamp(Z.pvx * .45, -300, 300); a.el.classList.remove('held'); }
}
