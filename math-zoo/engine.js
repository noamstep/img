// ===== כלים קטנים =====
const $ = s => document.querySelector(s);
const R = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const pick = a => a[R(0, a.length - 1)];
const shuf = a => { for (let i = a.length - 1; i > 0; i--) { const j = R(0, i); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const ex = s => `<span class="ex" dir="ltr">${s}</span>`;
const fr = (a, b) => `<span class="fr"><span>${a}</span><span>${b}</span></span>`;
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const COLN = ['האחדות', 'העשרות', 'המאות', 'האלפים'];
const nm = () => esc(P.name || 'אלופה');
const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

// ===== התקדמות שנשמרת בדפדפן =====
const KEY = 'math-zoo-v1';
function freshP() { return { acc: {}, accOwned: [], ldivSide: 'right', name: '', buddy: 'lion', coins: 0, zoo: [], stars: {}, rounds: {}, stats: {}, daily: { d: '', n: 0 }, days: { last: '', streak: 0 }, sound: true, sinceBreak: 0, bestStreak: 0, seen: {}, world: 'sub' }; }
function loadP() { try { const s = JSON.parse(localStorage.getItem(KEY)); if (s && typeof s === 'object') return Object.assign(freshP(), s); } catch (e) { } return freshP(); }
function saveP() { try { localStorage.setItem(KEY, JSON.stringify(P)); } catch (e) { } }
const today = () => { const d = new Date(); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };
let P = loadP();
function stat(kind, sub) {
  const id = RT.lv ? RT.lv.id : 'x', s = P.stats[id] || (P.stats[id] = { q: 0, clean: 0, hints: 0, err: {}, ms: 0, last: '' });
  if (kind === 'err') s.err[sub] = (s.err[sub] || 0) + 1; else if (kind === 'hint') s.hints++;
}

// ===== צלילים =====
let AC;
function tone(seq, type = 'triangle', vol = .16) {
  if (!P.sound) return;
  try {
    AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume();
    const t0 = AC.currentTime;
    seq.forEach(([f, t, d]) => { const o = AC.createOscillator(), g = AC.createGain(), s = t0 + t; o.type = type; o.frequency.value = f; g.gain.setValueAtTime(.0001, s); g.gain.exponentialRampToValueAtTime(vol, s + .02); g.gain.exponentialRampToValueAtTime(.0001, s + d); o.connect(g).connect(AC.destination); o.start(s); o.stop(s + d + .05); });
  } catch (e) { }
}
const SFX = {
  tap: () => tone([[560, 0, .07]], 'sine', .07),
  step: () => tone([[700, 0, .1], [940, .06, .12]], 'sine', .1),
  ok: () => tone([[660, 0, .15], [880, .09, .22]]),
  great: () => tone([[523, 0, .15], [659, .1, .15], [784, .2, .15], [1047, .3, .4]]),
  no: () => tone([[392, 0, .16], [330, .12, .24]], 'sine', .1),
  coin: () => tone([[988, 0, .08], [1319, .07, .26]], 'square', .05),
  win: () => tone([[523, 0, .2], [659, .15, .2], [784, .3, .2], [1047, .45, .2], [784, .62, .14], [1047, .74, .55]])
};

// ===== הקראה בקול (אם יש קול עברי במכשיר) =====
let heVoice = null;
function findVoice() { try { heVoice = speechSynthesis.getVoices().find(v => /^(he|iw)/i.test(v.lang)) || null; document.body.classList.toggle('canspeak', !!heVoice); } catch (e) { } }
if ('speechSynthesis' in window) { findVoice(); speechSynthesis.onvoiceschanged = findVoice; }
function speakHtml(html) {
  if (!heVoice) return;
  try {
    const d = document.createElement('div'); d.innerHTML = html;
    d.querySelectorAll('.fr').forEach(f => f.replaceWith(`${f.children[0].textContent} חלקי ${f.children[1].textContent}`));
    d.querySelectorAll('.slot').forEach(f => f.replaceWith(' משבצת '));
    const t = d.textContent.replace(/−/g, ' פחות ').replace(/×/g, ' כפול ').replace(/(\d)\s*:\s*(\d)/g, '$1 לחלק ל $2').replace(/=/g, ' שווה ');
    speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(t); u.voice = heVoice; u.lang = heVoice.lang; u.rate = .92; speechSynthesis.speak(u);
  } catch (e) { }
}

// ===== קונפטי =====
const FX = { parts: [], raf: 0 };
function confetti(n = 50, x = .5, y = .45) {
  if (reduced()) return;
  const cv = $('#fx'); if (!cv) return; const W = cv.width = innerWidth, H = cv.height = innerHeight;
  const cols = ['#ff7a2f', '#ffd23f', '#1e9be0', '#e8458b', '#2fbf71', '#ffffff'];
  for (let i = 0; i < n; i++) FX.parts.push({ x: x * W, y: y * H, vx: (Math.random() - .5) * 13, vy: -Math.random() * 13 - 3, w: 6 + Math.random() * 7, h: 4 + Math.random() * 5, c: pick(cols), a: Math.random() * 6, va: (Math.random() - .5) * .4, life: 80 + Math.random() * 40 });
  if (!FX.raf) FX.raf = requestAnimationFrame(fxLoop);
}
function fxLoop() {
  const cv = $('#fx'), g = cv.getContext('2d'); g.clearRect(0, 0, cv.width, cv.height);
  FX.parts = FX.parts.filter(p => p.life-- > 0 && p.y < cv.height + 20);
  for (const p of FX.parts) {
    p.vy += p.g ?? .35; p.vx *= p.dot ? .965 : .99; if (p.dot) p.vy *= .965; p.x += p.vx; p.y += p.vy;
    g.fillStyle = p.c; g.globalAlpha = Math.min(1, p.life / 30);
    if (p.dot) { g.beginPath(); g.arc(p.x, p.y, p.w, 0, 6.283); g.fill(); continue; }
    p.a += p.va; g.save(); g.translate(p.x, p.y); g.rotate(p.a); g.fillRect(-p.w / 2, -p.h / 2, p.w, p.h); g.restore();
  }
  g.globalAlpha = 1;
  FX.raf = FX.parts.length ? requestAnimationFrame(fxLoop) : 0;
}

// ===== מקלדת מספרים ומשבצות =====
const IN = { slots: [], i: 0, onCheck: null, auto: false, max: 4 };
function setInput(slots, onCheck, o = {}) {
  IN.slots = slots; IN.onCheck = onCheck; IN.auto = !!o.auto; IN.max = o.max || 4; IN.i = Math.max(0, slots.findIndex(s => !s.classList.contains('lock')));
  slots.forEach((s, k) => { s.setAttribute('role', 'textbox'); s.onclick = () => { if (!s.classList.contains('lock')) { IN.i = k; paintSlots(); } }; });
  paintSlots(); showPad(slots.length > 0);
}
function clearInput() { IN.slots = []; IN.onCheck = null; showPad(false); }
function paintSlots() { IN.slots.forEach((s, k) => s.classList.toggle('act', k === IN.i && !s.classList.contains('lock'))); }
function showPad(on) { const p = $('#pad'); if (p) p.classList.toggle('off', !on); }
function padKey(k) {
  if (RT.waitNext && k === 'ok') { RT.waitNext(); return; }
  if (!IN.slots.length) return;
  const s = IN.slots[IN.i]; if (!s || s.classList.contains('lock')) return;
  if (k === 'del') { s.textContent = s.textContent.slice(0, -1); s.classList.remove('bad'); return; }
  if (k === 'ok') { submit(); return; }
  if (s.classList.contains('bad')) { s.textContent = ''; s.classList.remove('bad'); }
  if (s.textContent.length >= IN.max) { if (IN.max === 1) s.textContent = ''; else return; }
  s.textContent += k; s.classList.remove('bad'); SFX.tap();
  if (IN.auto && s.textContent.length >= IN.max) submit();
}
function submit() {
  const free = IN.slots.filter(s => !s.classList.contains('lock'));
  const empty = IN.slots.findIndex(s => !s.textContent && !s.classList.contains('lock'));
  if (empty >= 0) {
    if (IN.slots[IN.i] && IN.slots[IN.i].textContent && free.length > 1) { IN.i = empty; paintSlots(); return; }
    IN.i = empty; paintSlots(); say('צריך לכתוב מספר במשבצת המסומנת'); return;
  }
  if (IN.onCheck) IN.onCheck(IN.slots.map(s => s.textContent === '' ? null : +s.textContent));
}
document.addEventListener('keydown', e => {
  if (e.target.tagName === 'INPUT') return;
  if (/^[0-9]$/.test(e.key)) padKey(e.key);
  else if (e.key === 'Backspace') { padKey('del'); e.preventDefault(); }
  else if (e.key === 'Enter') { if (RT.waitNext || IN.slots.length) { padKey('ok'); e.preventDefault(); } }
});
function shake(el) { el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake'); }

// ===== ציורים סטטיים =====
function tenFrames(a, crossed = 0, tappable = false) {
  let h = '<div class="tf">';
  for (let f = 0; f < 2; f++) {
    h += '<div class="frame">';
    for (let k = 0; k < 10; k++) { const i = f * 10 + k, on = i < a; h += on ? `<${tappable ? 'button' : 'span'} class="dot ${i >= a - crossed && !tappable ? 'x' : ''}" data-i="${i}"></${tappable ? 'button' : 'span'}>` : '<span class="dot empty"></span>'; }
    h += '</div>';
    if (a <= 10) break;
  }
  return h + '</div>';
}
function stickHtml(cls = '', tag = 'span', i = '') { return `<${tag} class="stick ${cls}" ${i !== '' ? `data-s="${i}"` : ''}>${'<i></i>'.repeat(10)}</${tag}>`; }
function blocksStatic(t, o, opt = {}) {
  const gs = opt.goneSticks || 0, gc = opt.goneCubes || 0, nc = opt.newCubes || 0;
  return `<div class="blk"><div class="sticks">${Array.from({ length: t }, (_, i) => stickHtml(i >= t - gs ? 'gone' : '')).join('')}</div><div class="cubes">${Array.from({ length: o }, (_, i) => `<span class="cube ${i >= o - nc ? 'new' : ''} ${i < gc ? 'gone' : ''}"></span>`).join('')}</div></div>`;
}
function barSvg(n, d, o = {}) {
  const W = o.w || 300, w = W / d, col = o.col || 'var(--frac)';
  let s = ''; for (let i = 0; i < d; i++) s += `<rect x="${4 + i * w}" y="4" width="${w}" height="44" fill="${i < n ? col : 'var(--card)'}" stroke="var(--ink)" stroke-width="2.5" ${o.tap ? `class="part" data-p="${i}"` : ''}/>`;
  if (o.label) s += `<text x="${W + 14}" y="32" font-size="20" font-weight="700" fill="currentColor">${o.label}</text>`;
  return `<svg class="bar" viewBox="0 0 ${W + (o.label ? 64 : 8)} 52">${s}</svg>`;
}
function pieSvg(n, d, o = {}) {
  const r = 46, col = o.col || 'var(--frac)'; let s = '';
  if (d === 1) s = `<circle r="${r}" fill="${n ? col : 'var(--card)'}" stroke="var(--ink)" stroke-width="2.5" ${o.tap ? 'class="part" data-p="0"' : ''}/>`;
  else for (let i = 0; i < d; i++) {
    const a1 = -Math.PI / 2 + i * 2 * Math.PI / d, a2 = a1 + 2 * Math.PI / d;
    s += `<path d="M0 0L${(r * Math.cos(a1)).toFixed(2)} ${(r * Math.sin(a1)).toFixed(2)}A${r} ${r} 0 ${d === 1 ? 1 : 0} 1 ${(r * Math.cos(a2)).toFixed(2)} ${(r * Math.sin(a2)).toFixed(2)}Z" fill="${i < n ? col : 'var(--card)'}" stroke="var(--ink)" stroke-width="2.5" stroke-linejoin="round" ${o.tap ? `class="part" data-p="${i}"` : ''}/>`;
  }
  return `<svg class="pie" viewBox="-50 -50 100 100">${s}</svg>`;
}
function ladder(d, upto = 10, mark = -1) {
  return `<div class="ladder" dir="ltr">${Array.from({ length: upto }, (_, i) => `<span class="${i + 1 === mark ? 'on' : ''}"><small>${i + 1}×${d}</small>${(i + 1) * d}</span>`).join('')}</div>`;
}
function numLine(from, to, hops, o = {}) {
  const W = 340, n = to - from, sx = i => 14 + (i - from) * (W - 28) / n;
  let s = `<line x1="8" y1="60" x2="${W - 8}" y2="60" stroke="currentColor" stroke-width="2.5"/>`;
  for (let i = from; i <= to; i++) s += `<line x1="${sx(i)}" y1="54" x2="${sx(i)}" y2="66" stroke="currentColor" stroke-width="2"/><text x="${sx(i)}" y="86" text-anchor="middle" font-size="14" fill="currentColor">${i}</text>`;
  hops.forEach(([a, b]) => { const x1 = sx(a), x2 = sx(b), mx = (x1 + x2) / 2; s += `<path d="M${x1} 54Q${mx} ${o.h || 20} ${x2} 54" fill="none" stroke="var(--acc)" stroke-width="3"/><circle cx="${x2}" cy="54" r="4" fill="var(--acc)"/>`; });
  return `<svg class="nl" viewBox="0 0 ${W} 96" dir="ltr">${s}</svg>`;
}
function animalArray(rows, cols, sp) { return `<div class="arr" style="grid-template-columns:repeat(${cols},1fr)">${Array.from({ length: rows * cols }, () => face(sp)).join('')}</div>`; }

// ===== חיסור במאונך: ציור לפי מצב =====
function vsubHTML(st) {
  const L = st.L, cls = j => (j === st.hi ? 'hi' : '') + (st.pulse === j ? ' pulse' : '');
  let h = `<div class="vs" dir="ltr" style="grid-template-columns:repeat(${L + 1},var(--vc))"><span></span>`;
  for (let j = L - 1; j >= 0; j--) { const hs = st.hist[j].slice(1, -1); h += `<span class="vb ${cls(j)}" data-c="${j}">${hs.map(v => `<s>${v}</s>`).join('')}${st.hist[j].length ? `<b>${st.top[j]}</b>` : ''}</span>`; }
  h += '<span></span>';
  for (let j = L - 1; j >= 0; j--) h += `<button class="vt ${cls(j)} ${st.hist[j].length ? 'x' : ''}" data-c="${j}" aria-label="ספרת ${COLN[j]}: ${st.top[j]}">${st.orig[j]}</button>`;
  h += '<span class="vm">−</span>';
  for (let j = L - 1; j >= 0; j--) h += `<span class="vd ${cls(j)}">${st.bot[j] ?? ''}</span>`;
  h += `<span class="vl"></span>`;
  h += '<span></span>';
  for (let j = L - 1; j >= 0; j--) h += `<span class="vr ${cls(j)} ${st.res[j] != null ? 'done' : ''}" data-c="${j}">${st.res[j] ?? ''}</span>`;
  return h + '</div>';
}
function vsubState(a, b) {
  const A = [...String(a)].reverse().map(Number), B = [...String(b)].reverse().map(Number);
  return { L: A.length, top: [...A], orig: [...A], hist: A.map(() => []), bot: A.map((_, j) => j < B.length ? B[j] : null), res: [], hi: -1, pulse: -1 };
}
// hist = [ערך מקורי, ערכי ביניים..., ערך נוכחי]
function lend(st, k) {
  if (!st.hist[k].length) st.hist[k].push(st.top[k]);
  st.top[k]--; st.hist[k].push(st.top[k]);
  if (!st.hist[k - 1].length) st.hist[k - 1].push(st.top[k - 1]);
  st.top[k - 1] += 10; st.hist[k - 1].push(st.top[k - 1]);
}

// ===== חילוק ארוך: ציור לפי מצב =====
function ldivHTML(st) {
  // בישראל נהוג לכתוב את המחלק מימין למחולק; אפשר לשנות באזור ההורים
  const L = st.D.length, right = P.ldivSide !== 'left', e = '<span></span>';
  const dv = `<span class="ldv ${right ? 'r' : 'l'}">${st.d}</span>`;
  let h = `<div class="ld" dir="ltr" style="grid-template-columns:minmax(22px,auto) repeat(${L},var(--lc)) minmax(22px,auto)">`;
  h += e + st.q.map(v => `<span class="lq">${v}</span>`).join('') + e;
  h += (right ? e : dv) + st.D.map((v, i) => `<span class="lA ${i === st.hi ? 'hi' : ''} ${i <= st.used ? 'used' : ''}">${v}</span>`).join('') + (right ? dv : e);
  st.lines.forEach((ln, li) => {
    const start = ln.end - ln.t.length + 1;
    for (let c = -1; c < L; c++) {
      const minus = ln.minus && c === start - 1, ch = c >= start && c <= ln.end ? ln.t[c - start] : (minus ? '−' : '');
      h += `<span class="${ln.ul && c >= start && c <= ln.end ? 'ul' : ''} ${minus ? 'lmm' : ''} ${li === st.lines.length - 1 ? 'last' : ''} ${ln.nd === c ? 'nd' : ''}">${ch}</span>`;
    }
    h += e;
  });
  return h + '</div>';
}

// ===== מצב ריצה =====
const RT = { lv: null, round: [], qi: 0, q: null, pi: 0, clean: true, missP: 0, results: [], streak: 0, coins: 0, h: {}, waitNext: null, t0: 0, whyShown: false };
const SOFT = ['כמעט! בואי ננסה שוב.', 'לא נורא. טעויות עוזרות למוח ללמוד.', 'עוד ניסיון קטן, את בדרך הנכונה.', 'בואי נבדוק את זה שוב, לאט.'];
const PRAISE = ['יש! {n}, זה נכון!', 'וואו, איזו אלופה!', 'בדיוק ככה!', 'מושלם!', 'כל הכבוד, {n}!', 'הצלחת!', 'איזה יופי של עבודה!', 'ראית? את יודעת את זה!', 'המוח שלך עובד מעולה!'];
const PRAISE_H = ['נכון! השתמשת ברמז בחוכמה.', 'יפה! ככה לומדים.', 'הצלחת! עם עזרה קטנה זה נחשב לגמרי.'];

// עוטף כל תרגיל שמופיע בתוך טקסט עברי, כדי שיוצג משמאל לימין ולא יישבר בין שורות
const MATH_RX = /\d+(?:(?:\s*[−+×=]\s*|\s:\s)\d+)+/g;
function mathify(html) {
  if (!/\d\s*[−+×=:]/.test(html)) return html;
  const d = document.createElement('div'); d.innerHTML = html;
  const w = document.createTreeWalker(d, NodeFilter.SHOW_TEXT), nodes = [];
  while (w.nextNode()) if (!w.currentNode.parentElement.closest('.ex,.fr,.ladder,svg,.vs,.ld')) nodes.push(w.currentNode);
  for (const n of nodes) {
    const t = n.nodeValue; MATH_RX.lastIndex = 0; if (!MATH_RX.test(t)) continue; MATH_RX.lastIndex = 0;
    const f = document.createDocumentFragment(); let last = 0, m;
    while ((m = MATH_RX.exec(t))) { f.append(t.slice(last, m.index)); const sp = document.createElement('span'); sp.className = 'ex'; sp.dir = 'ltr'; sp.textContent = m[0]; f.append(sp); last = m.index + m[0].length; }
    f.append(t.slice(last)); n.replaceWith(f);
  }
  return d.innerHTML;
}
function stepsBlock(list, now, isDone) {
  const c = i => i === now ? 'now' : isDone(i) ? 'done' : '';
  return `<div class="stepsw"><div class="sdots" aria-hidden="true">${list.map((s, i) => `<span class="${c(i)}">${i + 1}</span>`).join('')}</div><ol class="steps">${list.map((s, i) => `<li class="${c(i)}" data-n="${i + 1}">${s}</li>`).join('')}</ol></div>`;
}
function say(html, mood) {
  const b = $('#bubble'); if (!b) return; b.innerHTML = mathify(html); b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop');
  if (mood) buddyMood(mood);
}
function buddyMood(m, big) {
  const b = $('#buddy'); if (!b) return; const r = b.querySelector('.ani')?._rig;
  if (!r) { b.innerHTML = animal(P.buddy, m, m === 'happy' ? 'cheer' : m === 'think' ? 'think' : ''); return; }
  r.setMood(m); if (m === 'happy') r.play(big ? 'spin' : 'cheer'); else if (m === 'think') r.play('nope', 'think'); else r.play('idle');
}

const API = {
  say: (t, m) => say(t, m),
  done: () => partDone(),
  miss(type, msg) {
    RT.clean = false; RT.err = true; RT.missP++; stat('err', type || 'other'); SFX.no(); buddyMood('think');
    const p = RT.q.parts[RT.pi];
    let m = msg || pick(SOFT);
    if (RT.missP >= 2 && p.why && !RT.whyShown) { RT.whyShown = true; m += `<div class="why"><b>בואי נעשה את זה יחד:</b> ${p.why}</div>`; }
    say(m);
  },
  acts(html) { const a = $('#acts'); a.innerHTML = html; return a; }
};

const C = {};

// --- השלמת מספרים ---
C.fill = {
  mount(box, p, api) {
    const html = p.q.replace(/\{(\d)\}/g, (m, k) => `<span class="slot" data-k="${k}"></span>`);
    box.innerHTML = (p.v ? `<div class="vis">${p.v}</div>` : '') + `<div class="qline">${html}</div>`;
    if (p.say) api.say(p.say);
    const slots = [...box.querySelectorAll('.slot')].sort((a, b) => a.dataset.k - b.dataset.k);
    let hi = 0;
    setInput(slots, vals => {
      const wrong = vals.map((v, k) => v !== p.ans[k]);
      if (!wrong.some(Boolean)) { slots.forEach(s => s.classList.add('lock', 'good')); clearInput(); api.done(); return; }
      const d = p.diag ? p.diag(vals) : null;
      slots.forEach((s, k) => { if (wrong[k]) { s.classList.add('bad'); shake(s); setTimeout(() => { if (s.classList.contains('bad')) { s.textContent = ''; s.classList.remove('bad'); } }, 800); } else s.classList.add('lock', 'good'); });
      IN.i = wrong.findIndex(Boolean); paintSlots();
      api.miss(d ? d[0] : (p.err || 'fact'), d ? d[1] : null);
    }, { max: p.max || 4 });
    return { hint: () => p.hints && p.hints[hi] ? p.hints[hi++] : null };
  }
};

// --- בחירה ---
C.choice = {
  mount(box, p, api) {
    box.innerHTML = (p.v ? `<div class="vis">${p.v}</div>` : '') + `<div class="qline">${p.q}</div><div class="choices ${p.cls || ''}">${p.opts.map((o, i) => `<button class="ch" data-i="${i}">${o}</button>`).join('')}</div>`;
    if (p.say) api.say(p.say);
    box.querySelector('.choices').onclick = e => {
      const b = e.target.closest('.ch'); if (!b || b.disabled || box.classList.contains('past')) return; const i = +b.dataset.i;
      if (i === p.a) { b.classList.add('good'); box.querySelectorAll('.ch').forEach(x => { x.disabled = true; if (x !== b) x.classList.add('dim'); }); api.done(); }
      else { b.classList.add('bad'); b.disabled = true; shake(b); api.miss(p.err || 'other', p.diag && p.diag[i] || null); }
    };
    let hi = 0; return { hint: () => p.hints && p.hints[hi] ? p.hints[hi++] : null };
  }
};

// --- הורדת עיגולים (חיסור עד 20) ---
C.dots = {
  mount(box, p, api) {
    let gone = new Set();
    const draw = () => { box.innerHTML = `<div class="vis">${tenFrames(p.a, 0, true)}</div><div class="count">הורדת <b>${gone.size}</b> מתוך <b>${p.b}</b></div>`; box.querySelectorAll('.dot[data-i]').forEach(d => { if (gone.has(+d.dataset.i)) d.classList.add('x'); }); };
    draw(); api.say(p.say || `יש ${p.a} עיגולים. צריך להוריד ${p.b}: לחצי על ${p.b} עיגולים כדי למחוק אותם.`);
    box.onclick = e => {
      const d = e.target.closest('.dot[data-i]'); if (!d || box.classList.contains('past')) return; const i = +d.dataset.i;
      if (gone.has(i)) gone.delete(i); else { if (gone.size >= p.b) { api.say(`כבר הורדת ${p.b}. עכשיו סופרים כמה נשארו.`); return; } gone.add(i); SFX.tap(); }
      draw();
      if (gone.size === p.b) { api.say(`יופי! הורדת ${p.b}. כמה עיגולים נשארו?`); api.done(); }
    };
    return { hint: () => `לחצי על עיגול אחד בכל פעם, וספרי בקול: 1, 2, 3... עד ${p.b}.` };
  }
};

// --- קוביות עשרות ואחדות (פריטה) ---
C.blocks = {
  mount(box, p, api) {
    const at = Math.floor(p.a / 10), au = p.a % 10, bt = Math.floor(p.b / 10), bu = p.b % 10;
    let sticks = Array(at).fill(0), cubes = Array(au).fill(0).map(() => ({ g: 0, n: 0 })), rc = 0, rs = 0, phase = bu ? 'units' : 'tens';
    const draw = () => {
      box.innerHTML = `<div class="vis"><div class="blk big"><div class="sticks">${sticks.map((s, i) => stickHtml(s ? 'gone' : '', 'button', i)).join('')}</div><div class="cubes">${cubes.map((c, i) => `<button class="cube ${c.g ? 'gone' : ''} ${c.n ? 'new' : ''} ${c.n === 2 ? 'in' : ''}" style="--i:${i % 10}" data-c="${i}"></button>`).join('')}</div></div></div>
      <div class="count">צריך להוריד: <b>${bt}</b> עשרות ו־<b>${bu}</b> אחדות &nbsp;·&nbsp; הורדת <b>${rc}/${bu}</b> אחדות, <b>${rs}/${bt}</b> עשרות</div>`;
    };
    draw();
    api.say(`זה ${ex(p.a)}: ${at} מקלות של עשר ו־${au} קוביות. צריך להוריד ${ex(p.b)}. מתחילים מהאחדות: להוריד ${bu} קוביות.` + (au < bu ? ` אבל יש רק ${au}! לחצי על מקל כדי לפרוט אותו ל־10 קוביות.` : ' לחצי על הקוביות.'));
    box.onclick = e => {
      if (box.classList.contains('past')) return;
      const s = e.target.closest('.stick'), c = e.target.closest('.cube');
      const free = cubes.filter(x => !x.g).length;
      if (s) {
        const i = +s.dataset.s; if (sticks[i]) return;
        if (phase === 'units') {
          if (free >= bu - rc) { api.say('יש מספיק קוביות. לא צריך לפרוט עוד, אפשר להוריד קוביות.'); return; }
          const sr = s.getBoundingClientRect();
          sticks.splice(i, 1); cubes.forEach(x => x.n = 0); for (let k = 0; k < 10; k++) cubes.push({ g: 0, n: 2 }); SFX.step();
          draw(); cubes.forEach(x => { if (x.n === 2) x.n = 1; });
          box.querySelectorAll('.cube.in').forEach((c, k) => flipFrom(c, sr, { fy: sr.top + (k + .5) * sr.height / 10, delay: k * 55, s0: .55, d: 560 })); api.say(`פרטת עשרת! עכשיו יש ${cubes.filter(x => !x.g).length} קוביות ו־${sticks.length} מקלות. הורידי ${bu - rc} קוביות.`, 'happy'); return;
        }
        sticks[i] = 1; rs++; SFX.tap(); draw();
        if (rs === bt) { api.say(`מצוין! נשארו ${sticks.filter(x => !x).length} מקלות ו־${cubes.filter(x => !x.g).length} קוביות.`, 'happy'); api.done(); }
        return;
      }
      if (c) {
        const i = +c.dataset.c; if (cubes[i].g) return;
        if (phase !== 'units') { api.say('את האחדות כבר סיימנו. עכשיו מורידים מקלות.'); return; }
        cubes[i].g = 1; rc++; SFX.tap();
        if (rc === bu) { phase = 'tens'; draw(); if (bt) api.say(`מצוין! עכשיו העשרות: הורידי ${bt} ${bt === 1 ? 'מקל' : 'מקלות'}.`, 'happy'); else { api.say('סיימנו להוריד!'); api.done(); } return; }
        draw();
        if (!cubes.some(x => !x.g)) api.say('נגמרו הקוביות, ועוד צריך להוריד! לחצי על מקל כדי לפרוט אותו.');
      }
    };
    return { hint: () => phase === 'units' && cubes.filter(x => !x.g).length < bu - rc ? 'אין מספיק קוביות. לחצי על אחד המקלות: הוא יתפרק ל־10 קוביות.' : phase === 'units' ? 'לחצי על הקוביות אחת־אחת.' : 'לחצי על המקלות שצריך להוריד.' };
  }
};

// --- חלוקה שווה ---
C.deal = {
  mount(box, p, api) {
    let left = p.n, got = Array(p.k).fill(0);
    const sp = p.sp || [], item = p.item === 'face' ? face(p.itemSp || 'bunny') : NUT;
    const draw = () => {
      box.innerHTML = `<div class="vis deal"><div class="bowl"><small>${p.bowlName || 'בקערה'}</small><div class="items">${Array.from({ length: left }, () => item).join('')}</div><b>${left}</b></div>
      <div class="holders">${got.map((g, h) => `<div class="hold">${p.holder === 'group' ? `<small>קבוצה ${h + 1}</small>` : face(sp[h % sp.length] || 'elephant')}<div class="plate ${fresh ? 'fresh' : ''}">${Array.from({ length: g }, () => item).join('')}</div><b>${g}</b></div>`).join('')}</div></div>`;
    };
    let fresh = false; draw();
    api.say(p.say || `חלקי ${p.n} ${p.itemName || 'אגוזים'} ל־${p.k} ${p.holderName || 'חיות'} שווה בשווה. בכל לחיצה, כל אחד מקבל אחד.`);
    const btn = () => {
      const a = api.acts(`<button class="btn main" id="dealbtn">${p.btn || 'תני לכל אחד אחד'}</button>`);
      a.querySelector('#dealbtn').onclick = () => {
        if (left < p.k) return; const br = box.querySelector('.bowl .items').getBoundingClientRect(); left -= p.k; got = got.map(x => x + 1); SFX.tap(); fresh = true; draw();
        box.querySelectorAll('.plate').forEach((pl, h) => flipFrom(pl.lastElementChild, br, { delay: h * 80, arc: 26, s0: .9 }));
        if (left < p.k) { api.acts(''); setTimeout(() => { api.say(left ? `נשארו ${left}. זה לא מספיק כדי לתת לכל אחד עוד אחד, ולכן ${left} זו <b>השארית</b>.` : 'חילקנו הכול, שווה בשווה!', 'happy'); api.done(); }, 350); }
      };
    };
    btn();
    return { hint: () => 'לחצי על הכפתור הכתום שוב ושוב, עד שאי אפשר לתת לכולם.' };
  }
};

// --- צביעת שבר ---
C.color = {
  mount(box, p, api) {
    const sel = new Set();
    const draw = () => {
      box.innerHTML = `<div class="qline">${p.q}</div><div class="vis tapvis">${p.shape === 'pie' ? pieSvg(0, p.d, { tap: 1 }) : barSvg(0, p.d, { tap: 1 })}</div><div class="count">צבעת <b>${sel.size}</b> ${sel.size === 1 ? 'חלק' : 'חלקים'}</div>`;
      box.querySelectorAll('.part').forEach(el => { if (sel.has(+el.dataset.p)) el.setAttribute('fill', 'var(--frac)'); });
    };
    draw(); api.say(p.say || `המכנה ${p.d}: הצורה מחולקת ל־${p.d} חלקים שווים. המונה ${p.n}: צבעי ${p.n} חלקים.`);
    box.onclick = e => { const el = e.target.closest('.part'); if (!el || box.classList.contains('past')) return; const i = +el.dataset.p; sel.has(i) ? sel.delete(i) : sel.add(i); SFX.tap(); draw(); };
    api.acts('<button class="btn main" id="cdone">סיימתי לצבוע</button>').querySelector('#cdone').onclick = () => {
      if (sel.size === p.n) { api.acts(''); api.done(); return; }
      api.miss(sel.size === p.d - p.n ? 'num-den' : 'other', `צבעת ${sel.size}. המונה (המספר שלמעלה) אומר כמה חלקים לצבוע: ${p.n}. ${sel.size > p.n ? 'לחיצה על חלק צבוע מוחקת אותו.' : ''}`);
    };
    return { hint: () => `ספרי בקול בזמן שאת צובעת: 1, 2... עד ${p.n}.` };
  }
};

// --- חיסור במאונך עם פיגומים ---
const VSTEPS = ['מתחילים מהאחדות, הטור הימני', 'בודקים: הספרה למעלה גדולה מהספרה למטה, או שווה לה?', 'אם לא: פורטים עשרת מהשכן משמאל', 'מחסרים: למעלה פחות למטה, וכותבים', 'עוברים לטור הבא משמאל'];
C.vsub = {
  mount(box, p, api) {
    const st = vsubState(p.a, p.b), L = st.L, mode = p.mode || 'guide';
    let j = 0, phase = 'start', didBorrow = false;
    const need = () => st.bot[j] != null && st.top[j] < st.bot[j];
    // השלב המודגש: במצב מלא לפי השאלה; אחר כך 'בודקים' עד שפורטים או כותבים
    const stepNow = () => phase === 'check' ? 9 : phase === 'ask' ? 1 : phase === 'borrow' ? 2 : mode === 'full' || didBorrow || st.bot[j] == null ? 3 : 1;
    const stepsHTML = () => { const n = stepNow(); return stepsBlock(VSTEPS, n, i => (i < n && i < 4) || (i === 0 && j > 0)); };
    function draw() {
      st.hi = j < L ? j : -1;
      box.innerHTML = `<div class="vwrap"><div class="vsbox">${vsubHTML(st)}</div>${mode === 'solo' ? `<details class="stepsd"><summary>מה השלבים?</summary>${stepsHTML()}</details>` : stepsHTML()}</div><div class="extra"></div>`;
      box.querySelector('.vs').onclick = e => { const b = e.target.closest('.vt'); if (b) clickTop(+b.dataset.c); };
      const s = box.querySelector(`.vr[data-c="${j}"]`);
      if (j < L && phase === 'type') { s.classList.add('slot'); setInput([s], v => typeDigit(v[0]), { auto: true, max: 1 }); } else if (phase !== 'check') clearInput();
    }
    function startCol() {
      st.pulse = -1; didBorrow = false; api.acts('');
      const t = st.top[j], b = st.bot[j];
      if (b == null) { phase = 'type'; draw(); api.say(`בטור ${COLN[j]} אין ספרה למטה. כמה זה ${t} פחות כלום? כתבי בטור.`); return; }
      if (mode === 'full') {
        phase = 'ask'; draw();
        api.say(`טור ${COLN[j]}: למעלה <b>${t}</b>, למטה <b>${b}</b>. אפשר להוריד ${b} מ־${t}?`);
        api.acts('<button class="btn" data-y="1">כן, אפשר</button><button class="btn" data-y="0">לא, צריך לפרוט</button>').onclick = e => { const x = e.target.closest('[data-y]'); if (x) answerAsk(x.dataset.y === '1'); };
      } else {
        phase = 'type'; draw();
        if (mode === 'guide') api.say(j === 0 ? `מתחילים מטור האחדות: ${t} פחות ${b}. אם צריך לפרוט, לחצי על הספרה שמשמאל.` : `עכשיו טור ${COLN[j]}.`);
        else if (j === 0) api.say('פתרי לפי השלבים. מתחילים מימין!');
      }
    }
    function answerAsk(yes) {
      const t = st.top[j], b = st.bot[j], nd = need();
      api.acts('');
      if (yes === !nd) SFX.step();
      else API.miss('compare', nd ? `${t} קטן מ־${b}, אז אי אפשר להוריד ${b} מ־${t}. צריך לפרוט.` : `${t} ${t === b ? 'שווה ל' : 'גדול מ'}־${b}, אז אפשר להוריד בלי לפרוט.`);
      if (nd) {
        phase = 'borrow'; const k = target(); st.pulse = k; draw();
        if (yes === !nd) api.say(`נכון! ${t} קטן מ־${b}. ` + (st.top[j + 1] === 0 ? `בטור ${COLN[j + 1]} יש 0, אין ממנו מה לקחת. לחצי על הספרה בטור ${COLN[k]}.` : `לחצי על הספרה ${st.top[j + 1]} בטור ${COLN[j + 1]} כדי לפרוט ממנה עשרת.`));
      } else { phase = 'type'; draw(); if (yes === !nd) api.say(`נכון! כתבי כמה זה ${t} − ${b}.`); }
    }
    function target() { let k = j + 1; while (k < L && st.top[k] === 0) k++; return k; }
    function chainOk(k) { for (let c = j + 1; c < k; c++) if (st.top[c] !== 0) return false; return true; }
    function clickTop(k) {
      if (j >= L || box.classList.contains('past')) return;
      if (k < j) return;
      if (k === j) { api.say('על הספרה של הטור הזה לא לוחצים. כדי לפרוט, לוחצים על השכן משמאל.'); return; }
      if (phase === 'ask') { api.say('קודם עני על השאלה: אפשר להוריד?'); return; }
      if (!need()) { API.miss('borrow-unneeded', `בטור ${COLN[j]} לא צריך לפרוט: ${st.top[j]} ${st.top[j] === st.bot[j] ? 'שווה ל' : 'גדול מ'}־${st.bot[j] ?? 0}.`); return; }
      if (st.top[k] === 0) { st.pulse = target(); draw(); api.say(`בטור ${COLN[k]} יש 0. אין ממנו מה לקחת, אז הולכים עוד טור שמאלה.`); return; }
      if (!chainOk(k)) { API.miss('borrow-wrong', `פורטים מהשכן הכי קרוב: הטור שמשמאל לטור ${COLN[j]}.`); st.pulse = j + 1; draw(); return; }
      const donor = box.querySelector(`.vt[data-c="${k}"]`).getBoundingClientRect(), flyTen = () => { flipFrom(box.querySelector(`.vb[data-c="${k - 1}"] b`), donor, { s0: .7, arc: 22, d: 620 }); const nb = box.querySelector(`.vb[data-c="${k}"] b`); if (nb && nb.animate && !reduced()) nb.animate([{ transform: 'scale(1.7)' }, { transform: 'none' }], { duration: 380, easing: 'ease-out' }); };
      lend(st, k); SFX.step();
      if (k - 1 === j) { phase = 'type'; didBorrow = true; st.pulse = -1; draw(); flyTen(); api.say(`פרטת! עכשיו בטור ${COLN[j]} יש <b>${st.top[j]}</b>, ובטור ${COLN[k]} נשאר <b>${st.top[k]}</b>. כמה זה ${st.top[j]} − ${st.bot[j]}?`, 'happy'); }
      else { st.pulse = k - 1; draw(); flyTen(); api.say(`יפה! עכשיו יש 10 בטור ${COLN[k - 1]}. לחצי עליו כדי לפרוט ממנו עשרת לטור ${COLN[j]}.`, 'happy'); }
    }
    function typeDigit(v) {
      const t = st.top[j], b = st.bot[j] ?? 0, s = box.querySelector(`.vr[data-c="${j}"]`);
      const wrong = (type, msg) => { s.classList.add('bad'); shake(s); setTimeout(() => { if (s.classList.contains('bad')) { s.textContent = ''; s.classList.remove('bad'); } }, 700); API.miss(type, msg); };
      if (need()) {
        if (v === t + 10 - b) { let k = target(); for (let c = k; c > j; c--) lend(st, c); st.res[j] = v; SFX.ok(); api.say('נכון! ושמתי סימון של הפריטה, כדי לזכור שהשכן קטן עכשיו באחד.', 'happy'); return next(); }
        if (v === b - t) return wrong('small-from-big', `רגע! למעלה ${t} ולמטה ${b}. בחיסור לא מחליפים מקומות: לא עושים ${b} − ${t}. צריך קודם לפרוט עשרת מהשכן.`);
        return wrong('small-from-big', `${t} קטן מ־${b}, אז קודם פורטים: לחצי על הספרה בטור שמשמאל.`);
      }
      if (v === t - b) { st.res[j] = v; SFX.ok(); return next(); }
      if (st.hist[j].some(h => h !== t && h - b === v)) return wrong('forgot-dec', `שימי לב: פרטנו מהטור הזה, אז עכשיו יש בו <b>${t}</b>. כמה זה ${t} − ${b}?`);
      if (v === t + b) return wrong('add-not-sub', `נראה שחיברת. כאן מחסרים: ${t} − ${b}.`);
      return wrong('fact', `לא בדיוק. כמה זה ${t} − ${b}? ${t >= 10 ? `טיפ: קודם ${t} − ${t - 10} = 10, ואז 10 − ${b - (t - 10)}.` : `אפשר לספור מ־${b} עד ${t}.`}`);
    }
    function next() {
      j++;
      if (j < L) { startCol(); return; }
      phase = 'check'; draw();
      const res = +st.res.slice().reverse().join('');
      if (!p.check) { api.say(`סיימת את כל הטורים: ${ex(`${p.a} − ${p.b} = ${res}`)}`); setTimeout(() => api.done(), 300); return; }
      const ex2 = box.querySelector('.extra');
      ex2.innerHTML = `<div class="checkbox"><b>בדיקה:</b> אם החיסור נכון, התשובה ועוד המספר שהורדנו שווה למספר הגדול.<div class="qline">${ex(`${res} + ${p.b} = <span class="slot"></span>`)}</div></div>`;
      api.say('ועכשיו בודקים, כמו אלופות: חברי את התשובה עם המספר שהורדנו.');
      const s = ex2.querySelector('.slot');
      setInput([s], v => {
        if (v[0] === res + p.b) { s.classList.add('lock', 'good'); clearInput(); api.say(v[0] === p.a ? `הבדיקה הצליחה! יצא בדיוק ${p.a}.` : 'החיבור נכון, אבל לא יצא המספר הגדול. כנראה הייתה טעות בחיסור.', 'happy'); setTimeout(() => api.done(), 300); }
        else { s.classList.add('bad'); shake(s); setTimeout(() => { if (s.classList.contains('bad')) { s.textContent = ''; s.classList.remove('bad'); } }, 700); API.miss('check', `בואי נחבר שוב: ${ex(`${res} + ${p.b}`)}. אפשר לחבר במאונך על דף.`); }
      }, { max: 5 });
    }
    startCol();
    return {
      hint: () => {
        if (phase === 'ask') return `השווי: מה גדול יותר, ${st.top[j]} או ${st.bot[j]}? אם למעלה קטן יותר, צריך לפרוט.`;
        if (phase === 'check') return `חברי במאונך: קודם האחדות, ואחר כך העשרות.`;
        if (need()) { st.pulse = target(); draw(); return `למעלה ${st.top[j]}, וזה פחות מ־${st.bot[j]}. לחצי על הספרה המהבהבת כדי לפרוט.`; }
        const t = st.top[j], b = st.bot[j] ?? 0;
        return `${t} − ${b}: התחילי מ־${b} וספרי עד ${t} על האצבעות. כמה אצבעות?`;
      }
    };
  }
};

// --- חילוק ארוך עם פיגומים ---
C.ldiv = {
  mount(box, p, api) {
    const D = [...String(p.a)].map(Number), d = p.d, L = D.length, mode = p.mode || 'guide';
    let i = 0, cur = D[0]; while (cur < d && i < L - 1) { i++; cur = cur * 10 + D[i]; }
    const st = { D, d, q: Array(L).fill(''), lines: [], hi: i, used: i };
    let sub = 'q', qv = 0, pv = 0, rem = 0;
    const LSTEPS = [`מחלקים: כמה פעמים ${d} נכנס?`, `כופלים: התשובה × ${d}`, 'מחסרים: כמה נשאר?', 'מורידים את הספרה הבאה'];
    const sn = () => ({ q: 0, m: 1, s: 2, b: 3 })[sub] ?? 9;
    const stepsHTML = () => stepsBlock(LSTEPS, sn(), k => k < sn());
    function draw() {
      st.hi = i;
      const prompt = sub === 'q' ? `כמה פעמים ${d} נכנס ב־${cur}? <span class="slot"></span>` : sub === 'm' ? ex(`${qv} × ${d} = <span class="slot"></span>`) : sub === 's' ? ex(`${cur} − ${pv} = <span class="slot"></span>`) : sub === 'b' ? `<button class="btn main" id="bd">הורידי את הספרה ${D[i + 1]}</button>` : '';
      box.innerHTML = `<div class="vwrap"><div class="ldbox">${ldivHTML(st)}</div>${mode === 'solo' ? `<details class="stepsd"><summary>מה השלבים?</summary>${stepsHTML()}</details>` : stepsHTML()}</div><div class="qline lprompt">${prompt}</div>`;
      const s = box.querySelector('.slot');
      if (s) setInput([s], v => answer(v[0]), { max: 3 }); else clearInput();
      const bd = box.querySelector('#bd'); if (bd) bd.onclick = bring;
    }
    function bad(type, msg) { const s = box.querySelector('.slot'); if (s) { s.classList.add('bad'); shake(s); setTimeout(() => { if (s.classList.contains('bad')) { s.textContent = ''; s.classList.remove('bad'); } }, 700); } API.miss(type, msg); }
    function answer(v) {
      if (sub === 'q') {
        const ok = Math.floor(cur / d);
        if (v === ok) { qv = v; st.q[i] = String(v); sub = 'm'; SFX.step(); draw(); api.say(mode === 'full' ? `נכון! ${d} נכנס ב־${cur} ${v === 0 ? 'אפס פעמים' : v === 1 ? 'פעם אחת' : v + ' פעמים'}. כתבנו ${v} למעלה. עכשיו כופלים: ${v} × ${d}.` : 'עכשיו כופלים.'); return; }
        if (v * d > cur) return bad('quot-big', `${ex(`${v} × ${d} = ${v * d}`)}, וזה יותר מ־${cur}. נסי מספר קטן יותר.`);
        return bad('quot-small', `${d} נכנס ב־${cur} עוד פעם: ${ex(`${v + 1} × ${d} = ${(v + 1) * d}`)}, וזה עדיין לא יותר מ־${cur}. נסי מספר גדול יותר.`);
      }
      if (sub === 'm') {
        if (v === qv * d) { pv = v; st.lines.push({ t: String(pv), end: i, minus: true, ul: true }); sub = 's'; SFX.step(); draw(); api.say(mode === 'full' ? `כתבנו ${pv} מתחת ל־${cur}. עכשיו מחסרים: ${cur} − ${pv}.` : 'עכשיו מחסרים.'); return; }
        return bad('fact', `כמה זה ${ex(`${qv} × ${d}`)}? אפשר לקפוץ בקפיצות של ${d}: ${Array.from({ length: Math.min(qv, 4) }, (_, k) => (k + 1) * d).join(', ')}${qv > 4 ? '...' : ''}`);
      }
      if (sub === 's') {
        if (v === cur - pv) {
          rem = v; st.lines.push({ t: String(rem), end: i }); SFX.step();
          if (i === L - 1) { sub = 'end'; draw(); finish(); return; }
          sub = 'b'; draw(); api.say(mode === 'full' ? `נשארו ${rem}. ${rem < d ? `${rem} קטן מ־${d}, יופי.` : ''} עכשיו מורידים את הספרה הבאה.` : 'עכשיו מורידים ספרה.'); return;
        }
        return bad('fact', `כמה זה ${ex(`${cur} − ${pv}`)}?`);
      }
    }
    function bring() {
      i++; cur = rem * 10 + D[i]; const last = st.lines[st.lines.length - 1];
      last.t = rem === 0 ? String(D[i]) : String(cur); last.end = i; last.nd = i; st.used = i; sub = 'q'; SFX.tap(); draw();
      api.say(mode === 'full' ? `הורדנו את ה־${D[i]}. עכשיו המספר הוא ${cur}. שוב מההתחלה: כמה פעמים ${d} נכנס ב־${cur}?` : `עכשיו ${cur}.`);
    }
    function finish() {
      const Q = Math.floor(p.a / d), Rm = p.a % d; clearInput();
      api.say(`סיימנו! ${ex(`${p.a} : ${d} = ${Q}`)}${Rm ? ` ושארית ${Rm}` : ''}. עבדת לפי השלבים, בדיוק כמו שצריך!`, 'happy');
      setTimeout(() => api.done(), 400);
    }
    draw();
    api.say(i > 0 ? `הספרה ${D[0]} קטנה מ־${d}, אז מתחילים משתי הספרות הראשונות: ${cur}. כמה פעמים ${d} נכנס ב־${cur}?` : `מתחילים מהספרה הראשונה: כמה פעמים ${d} נכנס ב־${cur}?`);
    return {
      hint: () => {
        if (sub === 'q') { const k = Math.floor(cur / d); box.querySelector('.extra2')?.remove(); box.insertAdjacentHTML('beforeend', `<div class="extra2"><small>סולם הכפולות של ${d}: מחפשים את הכי גדול שלא עובר את ${cur}</small>${ladder(d, 9)}</div>`); return `הסתכלי בסולם: איזו כפולה של ${d} הכי קרובה ל־${cur} בלי לעבור אותו?`; }
        if (sub === 'm') return `כפל: ${qv} פעמים ${d}. אפשר לקפוץ בקפיצות של ${d}.`;
        if (sub === 's') return `חיסור: ${cur} פחות ${pv}. אפשר להשלים: מ־${pv} עד ${cur} כמה?`;
        return 'לחצי על הכפתור כדי להוריד את הספרה הבאה.';
      }
    };
  }
};

// ===== מנוע התרגול =====
function partDone() {
  RT.pi++;
  if (RT.pi < RT.q.parts.length) { setTimeout(mountPart, 450); return; }
  questionDone();
}
function mountPart() {
  const p = RT.q.parts[RT.pi], prev = RT.q.parts[RT.pi - 1], work = $('#work');
  RT.missP = 0; RT.whyShown = false;
  if (!prev || !prev.keep) work.innerHTML = '';
  else work.querySelectorAll('.part').forEach(x => x.classList.add('past'));
  const box = document.createElement('div'); box.className = 'part'; work.appendChild(box);
  clearInput(); $('#acts').innerHTML = '';
  RT.h = C[p.type].mount(box, p, API) || {};
  if (RT.pi > 0) box.scrollIntoView({ block: 'nearest', behavior: reduced() ? 'auto' : 'smooth' });
}
function useHint() {
  if (!RT.q || RT.waitNext) return;
  const p = RT.q.parts[RT.pi];
  let h = RT.h.hint ? RT.h.hint() : null;
  if (!h && p.why) h = `<div class="why"><b>ככה פותרים:</b> ${p.why}</div>`;
  if (!h) { say('אין עוד רמזים כאן. נסי לעבור לאט על השלבים.'); return; }
  RT.clean = false; RT.hintN = (RT.hintN || 0) + 1; stat('hint'); buddyMood('think'); say(h);
}
function addCoins(n) {
  P.coins += n; RT.coins += n; SFX.coin();
  flyCoins(n, () => {
    const c = $('#coins'); if (!c) return;
    c.querySelector('b').textContent = P.coins; bumpCoins();
    c.insertAdjacentHTML('beforeend', `<span class="plus">+${n}</span>`); setTimeout(() => c.querySelector('.plus')?.remove(), 1100);
  });
}
function questionDone() {
  clearInput(); $('#acts').innerHTML = '';
  const clean = RT.clean; RT.results.push(clean);
  const s = P.stats[RT.lv.id] || (P.stats[RT.lv.id] = { q: 0, clean: 0, hints: 0, err: {}, ms: 0, last: '' });
  s.q++; if (clean) s.clean++;
  RT.streak = clean ? RT.streak + 1 : 0; P.bestStreak = Math.max(P.bestStreak, RT.streak);
  // 2 מטבעות על פתרון בלי טעות (רמז אחד מותר), 1 אחרי טעות או כמה רמזים, 1 על שאלת ההמשך
  const pay = RT.q.again || RT.err || (RT.hintN || 0) > 1 ? 1 : 2; addCoins(pay);
  let msg = (clean ? pick(PRAISE) : pick(PRAISE_H)).replace('{n}', nm());
  if (RT.q.proc) msg += ` ${RT.q.proc}`;
  if (clean && [3, 5, 8].includes(RT.streak)) { setTimeout(() => addCoins(RT.streak === 3 ? 2 : 3), 500); msg = `<b class="streakmsg">רצף של ${RT.streak}!</b> ${msg} קיבלת בונוס!`; SFX.great(); confetti(110, .5, .3); RT.big = true; }
  else { clean ? SFX.ok() : SFX.ok(); confetti(clean ? 45 : 20, .5, .35); }
  // אחרי שאלה שנעזרה בה: עוד שאלה אחת מאותו סוג, פעם אחת בסיבוב
  if (!clean && !RT.extra && RT.q.gi != null) { RT.extra = true; RT.round.splice(RT.qi + 1, 0, Object.assign(RT.lv.gen(RT.q.gi, RT.r || 0), { again: true })); }
  try { navigator.vibrate && navigator.vibrate(clean ? 25 : 12); } catch (e) { }
  say(msg); buddyMood('happy', RT.big); RT.big = false; paintTrail(true); saveP();
  $('#acts').innerHTML = `<button class="btn main big" id="nextq">${RT.qi === RT.round.length - 1 ? 'לסיכום!' : 'המשך'}</button>`;
  RT.waitNext = () => { RT.waitNext = null; RT.qi++; if (RT.qi < RT.round.length) nextQ(); else roundDone(); };
  $('#nextq').onclick = () => RT.waitNext && RT.waitNext();
  $('#nextq').focus({ preventScroll: true });
}
function nextQ() {
  RT.q = RT.round[RT.qi]; RT.pi = 0; RT.clean = true; RT.err = false; RT.hintN = 0; buddyMood(); paintTrail(); mountPart();
  if (RT.q.again) { const b = $('#bubble'); if (b) b.innerHTML = '<b>עוד אחת מאותו סוג, עכשיו את כבר יודעת איך!</b> ' + b.innerHTML; }
  const w = $('#work'); if (w) w.scrollIntoView({ block: 'nearest' });
}
function paintTrail(justDone) {
  const t = $('#trail'); if (!t) return;
  t.innerHTML = RT.round.map((_, i) => `<span class="${RT.results[i] === true ? 'ok' : RT.results[i] === false ? 'help' : ''} ${i === RT.qi && !justDone ? 'now' : ''}"></span>`).join('') + `<span class="home">${face(P.buddy, RT.results.length === RT.round.length ? 'happy' : '')}</span>`;
  const st = $('#streak'); if (st) { st.textContent = RT.streak >= 2 ? `רצף ${RT.streak}` : ''; st.classList.toggle('on', RT.streak >= 2); }
}
