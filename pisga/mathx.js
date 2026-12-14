// כלי מתמטיקה: שברים מדויקים, מחשבון לביטויים בסימון של האפליקציה, והמרה ל־HTML.
// הסימון: {a/b} שבר, ^2 או ^{10} חזקה, * כפל, : חילוק, |x| ערך מוחלט, √{x} שורש.

export const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) { [a, b] = [b, a % b]; } return a || 1; };
export const lcm = (a, b) => a / gcd(a, b) * b;

export function F(n, d = 1) {
  if (d === 0) throw new Error('חילוק באפס');
  if (d < 0) { n = -n; d = -d; }
  const g = gcd(n, d);
  return { n: n / g, d: d / g };
}
const add = (a, b) => F(a.n * b.d + b.n * a.d, a.d * b.d);
const sub = (a, b) => F(a.n * b.d - b.n * a.d, a.d * b.d);
const mul = (a, b) => F(a.n * b.n, a.d * b.d);
const div = (a, b) => F(a.n * b.d, a.d * b.n);
function pow(a, e) {
  if (e.d !== 1 || e.n < 0) throw new Error('חזקה לא נתמכת');
  return F(a.n ** e.n, a.d ** e.n);
}
function root(a) {
  const rn = Math.round(Math.sqrt(a.n)), rd = Math.round(Math.sqrt(a.d));
  if (a.n < 0 || rn * rn !== a.n || rd * rd !== a.d) throw new Error('שורש לא שלם');
  return F(rn, rd);
}

// מחשב ביטוי ומחזיר שבר מצומצם {n,d}
export function ev(src) {
  const s = src.replace(/\s+/g, '').replace(/−/g, '-').replace(/·/g, '*');
  let i = 0;
  const peek = () => s[i];
  const eat = c => { if (s[i] !== c) throw new Error(`ציפיתי ל־${c} במקום ${i} בביטוי ${src}`); i++; };
  function expr() {
    let v = term();
    while (peek() === '+' || peek() === '-') { const op = s[i++]; const r = term(); v = op === '+' ? add(v, r) : sub(v, r); }
    return v;
  }
  function term() {
    let v = unary();
    while (peek() === '*' || peek() === ':') { const op = s[i++]; const r = unary(); v = op === '*' ? mul(v, r) : div(v, r); }
    return v;
  }
  function unary() {
    if (peek() === '-') { i++; const v = unary(); return F(-v.n, v.d); }
    return power();
  }
  function power() {
    const base = primary();
    if (peek() === '^') {
      i++;
      let e;
      if (peek() === '{') { i++; e = expr(); eat('}'); } else e = number();
      return pow(base, e);
    }
    return base;
  }
  function number() {
    const m = /^\d+(\.\d+)?/.exec(s.slice(i));
    if (!m) throw new Error(`ציפיתי למספר במקום ${i} בביטוי ${src}`);
    i += m[0].length;
    const [w, f = ''] = m[0].split('.');
    return F(parseInt(w + f, 10), 10 ** f.length);
  }
  function primary() {
    const c = peek();
    if (c === '(') { i++; const v = expr(); eat(')'); return v; }
    if (c === '[') { i++; const v = expr(); eat(']'); return v; }
    if (c === '{') { i++; const a = expr(); eat('/'); const b = expr(); eat('}'); return div(a, b); }
    if (c === '|') { i++; const v = expr(); eat('|'); return F(Math.abs(v.n), v.d); }
    if (c === '√') { i++; if (peek() === '{') { i++; const v = expr(); eat('}'); return root(v); } return root(primary()); }
    return number();
  }
  const v = expr();
  if (i !== s.length) throw new Error(`נשארו תווים בביטוי ${src}`);
  return v;
}

// ערך מספרי רגיל (לשימוש כשהתוצאה שלמה או עשרונית)
export const N = src => { const v = ev(src); return v.n / v.d; };
// שבר בסימון של האפליקציה
export const fs = v => v.d === 1 ? String(v.n) : (v.n < 0 ? '-' : '') + `{${Math.abs(v.n)}/${v.d}}`;
// מספר עשרוני נקי
export const dn = x => String(+(+x).toFixed(6));

const esc = t => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

function closing(s, i) { // מקבל מיקום של { ומחזיר את מיקום ה־} התואם
  let depth = 0;
  for (let j = i; j < s.length; j++) {
    if (s[j] === '{') depth++;
    else if (s[j] === '}') { depth--; if (depth === 0) return j; }
  }
  return s.length - 1;
}
function topSlash(s) {
  let depth = 0;
  for (let j = 0; j < s.length; j++) {
    if (s[j] === '{') depth++;
    else if (s[j] === '}') depth--;
    else if (s[j] === '/' && depth === 0) return j;
  }
  return -1;
}

export function fmtMath(s) {
  let out = '';
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (c === '{') {
      const j = closing(s, i), inner = s.slice(i + 1, j), k = topSlash(inner);
      out += k < 0 ? fmtMath(inner)
        : `<span class="fr"><span>${fmtMath(inner.slice(0, k).trim())}</span><span>${fmtMath(inner.slice(k + 1).trim())}</span></span>`;
      i = j;
    } else if (c === '^') {
      let body;
      if (s[i + 1] === '{') { const j = closing(s, i + 1); body = s.slice(i + 2, j); i = j; }
      else { const m = /^(\d+|[a-zA-Z])/.exec(s.slice(i + 1)); body = m ? m[0] : ''; i += body.length; }
      out += `<sup>${fmtMath(body)}</sup>`;
    } else if (c === '√') {
      if (s[i + 1] === '{') { const j = closing(s, i + 1); out += `<span class="rt">√<span class="rad">${fmtMath(s.slice(i + 2, j))}</span></span>`; i = j; }
      else out += '√';
    } else if (c === '*') out += '·';
    else if (c === '-') out += '−';
    else if (/[a-zA-Z]/.test(c)) out += `<i>${c}</i>`;
    else out += esc(c);
  }
  return out;
}

// טקסט עם קטעי מתמטיקה בין סימני $
export function fmt(text) {
  return String(text).split('$').map((seg, i) =>
    i % 2 ? `<span class="mx" dir="ltr">${fmtMath(seg)}</span>`
      : esc(seg).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/\n/g, '<br>')
  ).join('');
}
