// ===== תנועה: מעופים, זיקוקים, לבבות ומבט עיניים =====
// אנימציית FLIP: האלמנט כבר במקומו הסופי, ומגיע אליו מהמלבן שממנו "יצא"
function flipFrom(el, from, o = {}) {
  if (!el || !from || reduced() || !el.animate) return;
  const r = el.getBoundingClientRect();
  const dx = from.left + from.width / 2 - (r.left + r.width / 2), dy = (o.fy ?? from.top + from.height / 2) - (r.top + r.height / 2);
  el.animate([
    { transform: `translate(${dx}px,${dy}px) scale(${o.s0 ?? .6})`, opacity: o.o0 ?? 1 },
    { transform: `translate(${dx * .12}px,${dy * .12 - (o.arc ?? 16)}px) scale(1.15)`, opacity: 1, offset: .72 },
    { transform: 'none', opacity: 1 }
  ], { duration: o.d || 520, delay: o.delay || 0, easing: 'cubic-bezier(.3,.7,.3,1)', fill: 'backwards' });
}
function bumpCoins() { const t = $('#coins'); if (t) { t.classList.remove('bump'); void t.offsetWidth; t.classList.add('bump'); } }
function flyCoins(n, done) {
  const to = $('#coins'), src = $('#work') || $('#app');
  if (!to || !src || reduced() || !document.body.animate) { done && done(); return; }
  const a = src.getBoundingClientRect(), b = to.getBoundingClientRect();
  const sx = a.left + a.width / 2, sy = a.top + Math.min(a.height / 2, 130), ex = b.left + 20, ey = b.top + b.height / 2;
  n = Math.max(1, Math.min(n, 6));
  for (let i = 0; i < n; i++) {
    const c = document.createElement('div'); c.className = 'flycoin'; c.innerHTML = COIN; document.body.appendChild(c);
    const ox = (Math.random() - .5) * 90, oy = (Math.random() - .5) * 40;
    const an = c.animate([
      { transform: `translate(${sx + ox}px,${sy + oy}px) scale(.2)`, opacity: 0 },
      { transform: `translate(${sx + ox}px,${sy + oy - 40}px) scale(1.3)`, opacity: 1, offset: .28 },
      { transform: `translate(${ex}px,${ey}px) scale(.75)`, opacity: 1 }
    ], { duration: 720, delay: i * 90, easing: 'cubic-bezier(.5,0,.35,1)', fill: 'both' });
    an.onfinish = () => { c.remove(); bumpCoins(); if (i === n - 1) done && done(); };
  }
}
function fireworks(k = 5) {
  if (reduced()) return; const cv = $('#fx'); if (!cv) return;
  cv.width = innerWidth; cv.height = innerHeight;
  const cols = ['#ff7a2f', '#ffd23f', '#1e9be0', '#e8458b', '#2fbf71', '#b78bff'];
  for (let b = 0; b < k; b++) setTimeout(() => {
    if (document.body.dataset.screen !== 'done') return;
    const x = (.14 + Math.random() * .72) * cv.width, y = (.05 + Math.random() * .17) * cv.height, c = pick(cols);
    for (let i = 0; i < 54; i++) { const a = Math.random() * 6.283, v = 1.5 + Math.random() * 7.5; FX.parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, w: 3 + Math.random() * 3, c: i % 6 ? c : '#fff', life: 48 + Math.random() * 30, g: .09, dot: 1 }); }
    tone([[180 + Math.random() * 160, 0, .28], [900 + Math.random() * 500, .03, .18]], 'sine', .07);
    if (!FX.raf) FX.raf = requestAnimationFrame(fxLoop);
  }, 250 + b * 420);
}
function hearts(el, n = 5) {
  if (!el || reduced() || !document.body.animate) return;
  const r = el.getBoundingClientRect();
  for (let i = 0; i < n; i++) {
    const h = document.createElement('div'); h.className = 'flyheart'; h.innerHTML = HEART; document.body.appendChild(h);
    const x = r.left + r.width * (.2 + Math.random() * .6), y = r.top + r.height * .3, dx = (Math.random() - .5) * 60;
    h.animate([{ transform: `translate(${x}px,${y}px) scale(.2)`, opacity: 0 }, { transform: `translate(${x + dx * .4}px,${y - 30}px) scale(1.1)`, opacity: 1, offset: .3 }, { transform: `translate(${x + dx}px,${y - 96}px) scale(.8)`, opacity: 0 }], { duration: 1100, delay: i * 90, easing: 'ease-out', fill: 'both' }).onfinish = () => h.remove();
  }
}
// העיניים של החיה המלווה עוקבות אחרי האצבע או העכבר
let trackRaf = 0;
document.addEventListener('pointermove', e => {
  if (trackRaf) return;
  trackRaf = requestAnimationFrame(() => {
    trackRaf = 0;
    for (const ey of document.querySelectorAll('.track .eyes')) {
      const r = ey.getBoundingClientRect(), dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2), d = Math.hypot(dx, dy) || 1, k = Math.min(1, d / 140) * 2.6;
      ey.style.translate = `${(dx / d * k).toFixed(2)}px ${(dy / d * k).toFixed(2)}px`;
    }
  });
}, { passive: true });
// מחליף תנוחה לחיה (cheer, think, walk, dance, wave) וחוזר לעמידה אחרי זמן
function pose(el, cls, ms) {
  const a = el && (el.matches?.('.ani') ? el : el.querySelector('.ani')); if (!a) return;
  if (a._rig) { a._rig.play(cls || 'idle'); if (ms) setTimeout(() => { if (a._rig.pose === cls) a._rig.play('idle'); }, ms); return; }
  a.classList.remove('cheer', 'think', 'walk', 'dance', 'wave'); void a.getBoundingClientRect();
  if (cls) a.classList.add(cls);
  if (ms) setTimeout(() => a.classList.remove(cls), ms);
}
