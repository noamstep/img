// ציורי החיות: פרצופים ב-SVG שנבנים מחלקים משותפים
const SPECIES = {
  lion: { name: 'אריה', c: '#f5b23d' },
  panda: { name: 'פנדה', c: '#ffffff' },
  fox: { name: 'שועל', c: '#ff8a3d' },
  bunny: { name: 'ארנבת', c: '#ece6f2' },
  elephant: { name: 'פיל', c: '#a3b3c7' },
  monkey: { name: 'קוף', c: '#9a6233' },
  tiger: { name: 'טיגריס', c: '#ff9d3c' },
  koala: { name: 'קואלה', c: '#a9b3bf' },
  penguin: { name: 'פינגווין', c: '#2b3242' },
  owl: { name: 'ינשוף', c: '#a0703f' },
  frog: { name: 'צפרדע', c: '#72c24e' },
  pig: { name: 'חזרזיר', c: '#ffb6c4' },
  bear: { name: 'דוב', c: '#a8693a' },
  cat: { name: 'חתולה', c: '#f2a65a' },
  mouse: { name: 'עכבר', c: '#b9bfc9' },
  giraffe: { name: 'ג׳ירפה', c: '#f7c856' }
};
const BUDDIES = ['lion', 'panda', 'fox', 'bunny'];
const ZOO_ORDER = ['elephant', 'monkey', 'tiger', 'koala', 'penguin', 'owl', 'frog', 'pig', 'bear', 'cat', 'mouse', 'giraffe', 'lion', 'panda', 'fox', 'bunny'];

function headG(sp, mood) {
  const s = SPECIES[sp] || SPECIES.lion, c = s.c, dk = '#2b2230';
  const eyesN = (y = -4, gap = 14, r = 5.5) => `<g class="eyes"><circle cx="${-gap}" cy="${y}" r="${r}" fill="${dk}"/><circle cx="${gap}" cy="${y}" r="${r}" fill="${dk}"/><circle cx="${-gap + 2}" cy="${y - 2}" r="1.9" fill="#fff"/><circle cx="${gap + 2}" cy="${y - 2}" r="1.9" fill="#fff"/></g>`;
  const eyesH = (y = -4, gap = 14) => `<path d="M${-gap - 6} ${y + 1}q6-8 12 0M${gap - 6} ${y + 1}q6-8 12 0" stroke="${dk}" stroke-width="3.6" fill="none" stroke-linecap="round"/>`;
  const closed = mood === 'happy' || mood === 'sleep';
  const eyesS = (y = -4, gap = 14) => `<path d="M${-gap - 6} ${y - 1}q6 6 12 0M${gap - 6} ${y - 1}q6 6 12 0" stroke="${dk}" stroke-width="3.2" fill="none" stroke-linecap="round"/>`;
  const eyesW = (y = -4, gap = 14, r = 5.5) => `<g class="eyes"><circle cx="${-gap}" cy="${y}" r="${r + 2.4}" fill="#fff" stroke="${dk}" stroke-width="1.4"/><circle cx="${gap}" cy="${y}" r="${r + 2.4}" fill="#fff" stroke="${dk}" stroke-width="1.4"/><circle cx="${-gap}" cy="${y}" r="${r - 1.6}" fill="${dk}"/><circle cx="${gap}" cy="${y}" r="${r - 1.6}" fill="${dk}"/><circle cx="${-gap + 1.5}" cy="${y - 1.5}" r="1.3" fill="#fff"/><circle cx="${gap + 1.5}" cy="${y - 1.5}" r="1.3" fill="#fff"/></g>`;
  const eyes = (y, gap, r) => mood === 'happy' ? eyesH(y, gap) : mood === 'sleep' ? eyesS(y, gap) : mood === 'wow' ? eyesW(y, gap, r) : eyesN(y, gap, r);
  const cheeks = (y = 9, gap = 23) => `<circle cx="${-gap}" cy="${y}" r="6" fill="#ff6f86" opacity=".32"/><circle cx="${gap}" cy="${y}" r="6" fill="#ff6f86" opacity=".32"/>`;
  const mouth = (y = 15) => mood === 'happy' ? `<path d="M-8 ${y}q8 10 16 0Z" fill="#c2364b"/>` : mood === 'wow' ? `<ellipse cx="0" cy="${y + 3}" rx="4.2" ry="5.4" fill="#7a2233"/>` : mood === 'sleep' ? `<circle cx="0" cy="${y + 2}" r="2.2" fill="${dk}" opacity=".7"/>` : mood === 'think' ? `<path d="M-5 ${y + 2}h10" stroke="${dk}" stroke-width="2.6" stroke-linecap="round"/>` : `<path d="M-6 ${y}q6 6 12 0" stroke="${dk}" stroke-width="2.6" fill="none" stroke-linecap="round"/>`;
  const nose = (y = 8, col = '#3a2a2a', rx = 5, ry = 3.6) => `<ellipse cx="0" cy="${y}" rx="${rx}" ry="${ry}" fill="${col}"/>`;
  const head = (col = c, r = 33, cy = 0) => `<circle cy="${cy}" r="${r}" fill="${col}"/><path d="M${-r * .62} ${cy + r * .78}A${r} ${r} 0 0 0 ${r} ${cy}A${r * .88} ${r * .88} 0 0 1 ${-r * .62} ${cy + r * .78}Z" fill="#000" opacity=".08"/>`;
  const whisk = `<g stroke="${dk}" stroke-width="1.3" opacity=".55"><path d="M-12 10l-18-3M-12 13l-18 3M12 10l18-3M12 13l18 3"/></g>`;
  let g = '';
  switch (sp) {
    case 'lion':
      g = Array.from({ length: 12 }, (_, i) => { const a = i * Math.PI / 6; return `<circle cx="${(36 * Math.cos(a)).toFixed(1)}" cy="${(36 * Math.sin(a)).toFixed(1)}" r="13" fill="#c9662a"/>`; }).join('') +
        `<circle r="38" fill="#c9662a"/><circle cx="-21" cy="-23" r="8" fill="${c}"/><circle cx="21" cy="-23" r="8" fill="${c}"/>` + head(c, 29) +
        `<ellipse cy="10" rx="15" ry="11" fill="#ffe3ac"/>` + eyes(-5, 12) + nose(5) + mouth(14) + cheeks(7, 20); break;
    case 'panda':
      g = `<circle cx="-25" cy="-25" r="11" fill="${dk}"/><circle cx="25" cy="-25" r="11" fill="${dk}"/>` + head('#fff') + `<circle r="33" fill="none" stroke="#d9dde3" stroke-width="1.5"/>` +
        `<ellipse cx="-13" cy="-3" rx="8" ry="10.5" fill="${dk}" transform="rotate(25 -13 -3)"/><ellipse cx="13" cy="-3" rx="8" ry="10.5" fill="${dk}" transform="rotate(-25 13 -3)"/>` +
        (closed ? `<path d="M-17 -2q4-5 8 0M9 -2q4-5 8 0" stroke="#fff" stroke-width="2.6" fill="none" stroke-linecap="round"/>` : `<circle cx="-12" cy="-3" r="3.6" fill="#fff"/><circle cx="12" cy="-3" r="3.6" fill="#fff"/><circle cx="-11.5" cy="-3" r="2" fill="${dk}"/><circle cx="12.5" cy="-3" r="2" fill="${dk}"/>`) +
        nose(9, dk) + mouth(16) + cheeks(10, 24); break;
    case 'fox':
      g = `<path d="M-31-8L-27-46L-5-27Z" fill="${c}"/><path d="M31-8L27-46L5-27Z" fill="${c}"/><path d="M-28-30L-27-46L-17-36Z" fill="${dk}"/><path d="M28-30L27-46L17-36Z" fill="${dk}"/>` + head(c, 32) +
        `<path d="M-31 2Q0 44 31 2Q16-3 0 9Q-16-3-31 2Z" fill="#fff"/>` + eyes(-6, 13) + nose(12, dk, 4.5, 3.4) + mouth(19) + cheeks(8, 22); break;
    case 'bunny':
      g = `<ellipse cx="-13" cy="-44" rx="9" ry="25" fill="${c}"/><ellipse cx="13" cy="-44" rx="9" ry="25" fill="${c}"/><ellipse cx="-13" cy="-42" rx="4.2" ry="17" fill="#ffb3c6"/><ellipse cx="13" cy="-42" rx="4.2" ry="17" fill="#ffb3c6"/>` + head(c, 31, 4) +
        eyes(0, 12) + nose(11, '#ff7f9f', 4, 3) + `<rect x="-4" y="17" width="8" height="6" rx="1.5" fill="#fff" stroke="#d6cfe0"/>` + mouth(15) + cheeks(12, 21); break;
    case 'elephant':
      g = `<ellipse cx="-34" cy="0" rx="21" ry="25" fill="#8c9db3"/><ellipse cx="34" cy="0" rx="21" ry="25" fill="#8c9db3"/><ellipse cx="-34" cy="2" rx="12" ry="16" fill="#f2b8c6"/><ellipse cx="34" cy="2" rx="12" ry="16" fill="#f2b8c6"/>` + head(c, 31) +
        `<path d="M-7 4Q-9 30 3 41Q12 46 15 38Q4 30 7 4Z" fill="${c}"/><path d="M-3 22h8M-1 30h7" stroke="#7e8ea3" stroke-width="1.6"/>` + eyes(-7, 13) + cheeks(6, 21) +
        (mood === 'happy' ? `<path d="M10 16q6 6 12 0" stroke="${dk}" stroke-width="2.4" fill="none"/>` : ''); break;
    case 'monkey':
      g = `<circle cx="-34" cy="2" r="11" fill="${c}"/><circle cx="34" cy="2" r="11" fill="${c}"/><circle cx="-34" cy="2" r="6" fill="#f1c999"/><circle cx="34" cy="2" r="6" fill="#f1c999"/>` + head(c, 32) +
        `<circle cx="-11" cy="-4" r="13" fill="#f1c999"/><circle cx="11" cy="-4" r="13" fill="#f1c999"/><ellipse cy="13" rx="20" ry="14" fill="#f1c999"/>` +
        eyes(-5, 11, 5) + `<circle cx="-3" cy="8" r="1.6" fill="${dk}"/><circle cx="3" cy="8" r="1.6" fill="${dk}"/>` + mouth(16) + cheeks(11, 20); break;
    case 'tiger':
      g = `<circle cx="-24" cy="-24" r="10" fill="${c}"/><circle cx="24" cy="-24" r="10" fill="${c}"/><circle cx="-24" cy="-24" r="5" fill="#fff"/><circle cx="24" cy="-24" r="5" fill="#fff"/>` + head(c, 33) +
        `<g stroke="${dk}" stroke-width="3.2" stroke-linecap="round" fill="none"><path d="M-7-32L0-22L7-32M-3-27h6"/><path d="M-33-6l11 2M-32 4l10-1M33-6l-11 2M32 4l-10-1"/></g>` +
        `<ellipse cy="12" rx="16" ry="11" fill="#fff"/>` + eyes(-6, 13) + nose(7, '#e2627a', 4.6, 3.4) + mouth(15) + cheeks(6, 22); break;
    case 'koala':
      g = `<circle cx="-32" cy="-17" r="16" fill="${c}"/><circle cx="32" cy="-17" r="16" fill="${c}"/><circle cx="-32" cy="-17" r="9" fill="#f3f3f3"/><circle cx="32" cy="-17" r="9" fill="#f3f3f3"/>` + head(c, 31) +
        eyes(-7, 14, 4.8) + `<ellipse cy="7" rx="8" ry="11" fill="${dk}"/><ellipse cx="-2" cy="2" rx="2.2" ry="3" fill="#fff" opacity=".5"/>` + mouth(20) + cheeks(10, 22); break;
    case 'penguin':
      g = head(c, 34) + `<circle cx="-11" cy="-2" r="15" fill="#fff"/><circle cx="11" cy="-2" r="15" fill="#fff"/><ellipse cy="12" rx="21" ry="16" fill="#fff"/>` +
        eyes(-4, 10, 5) + `<path d="M-7 7L0 3L7 7L0 15Z" fill="#ffa62b"/>` + cheeks(10, 21); break;
    case 'owl':
      g = `<path d="M-30-14L-26-40L-12-28Z" fill="#7a5230"/><path d="M30-14L26-40L12-28Z" fill="#7a5230"/>` + head(c, 33) +
        `<ellipse cy="16" rx="18" ry="14" fill="#e9c891"/><circle cx="-13" cy="-5" r="12" fill="#fff3c4" stroke="#ffd23f" stroke-width="3"/><circle cx="13" cy="-5" r="12" fill="#fff3c4" stroke="#ffd23f" stroke-width="3"/>` +
        (closed ? eyesH(-4, 13) : `<circle cx="-13" cy="-5" r="6" fill="${dk}"/><circle cx="13" cy="-5" r="6" fill="${dk}"/><circle cx="-11" cy="-7" r="2" fill="#fff"/><circle cx="15" cy="-7" r="2" fill="#fff"/>`) +
        `<path d="M-5 6L5 6L0 14Z" fill="#ff9f1c"/>`; break;
    case 'frog':
      g = `<circle cx="-16" cy="-26" r="13" fill="${c}"/><circle cx="16" cy="-26" r="13" fill="${c}"/>` + `<ellipse cy="5" rx="38" ry="29" fill="${c}"/><path d="M-24 28A38 29 0 0 0 38 5A34 25 0 0 1-24 28Z" fill="#000" opacity=".08"/>` +
        `<circle cx="-16" cy="-27" r="8" fill="#fff"/><circle cx="16" cy="-27" r="8" fill="#fff"/>` +
        (closed ? `<path d="M-21-26q5-6 10 0M11-26q5-6 10 0" stroke="${dk}" stroke-width="3" fill="none" stroke-linecap="round"/>` : `<circle cx="-15" cy="-27" r="4.2" fill="${dk}"/><circle cx="17" cy="-27" r="4.2" fill="${dk}"/>`) +
        `<circle cx="-4" cy="-6" r="1.6" fill="${dk}"/><circle cx="4" cy="-6" r="1.6" fill="${dk}"/><path d="M-22 6Q0 ${mood === 'happy' ? 26 : 18} 22 6" stroke="${dk}" stroke-width="3" fill="${mood === 'happy' ? '#c2364b' : 'none'}" stroke-linecap="round"/>` + cheeks(8, 27); break;
    case 'pig':
      g = `<path d="M-30-12L-26-40L-10-30Z" fill="#ff99b0"/><path d="M30-12L26-40L10-30Z" fill="#ff99b0"/>` + head(c, 33) +
        eyes(-8, 13, 5) + `<ellipse cy="8" rx="13" ry="9" fill="#ff8fa6"/><ellipse cx="-4.5" cy="8" rx="2.4" ry="3.4" fill="#b8475e"/><ellipse cx="4.5" cy="8" rx="2.4" ry="3.4" fill="#b8475e"/>` + mouth(21) + cheeks(10, 24); break;
    case 'bear':
      g = `<circle cx="-25" cy="-25" r="11" fill="${c}"/><circle cx="25" cy="-25" r="11" fill="${c}"/><circle cx="-25" cy="-25" r="6" fill="#d9a06b"/><circle cx="25" cy="-25" r="6" fill="#d9a06b"/>` + head(c, 33) +
        `<ellipse cy="11" rx="15" ry="11" fill="#e3b98a"/>` + eyes(-6, 13) + nose(6, dk) + mouth(14) + cheeks(6, 23); break;
    case 'cat':
      g = `<path d="M-31-6L-26-42L-6-28Z" fill="${c}"/><path d="M31-6L26-42L6-28Z" fill="${c}"/><path d="M-26-16L-24-34L-14-26Z" fill="#ffb3c6"/><path d="M26-16L24-34L14-26Z" fill="#ffb3c6"/>` + head(c, 32) +
        `<path d="M-10-30q10 6 20 0" stroke="#d98a3c" stroke-width="3" fill="none"/>` + eyes(-5, 13) + `<path d="M-4 6h8l-4 4Z" fill="#ff7f9f"/>` + mouth(14) + whisk + cheeks(9, 23); break;
    case 'mouse':
      g = `<circle cx="-27" cy="-25" r="17" fill="${c}"/><circle cx="27" cy="-25" r="17" fill="${c}"/><circle cx="-27" cy="-25" r="10" fill="#ffb3c6"/><circle cx="27" cy="-25" r="10" fill="#ffb3c6"/>` + head(c, 29, 4) +
        eyes(-1, 11, 5) + nose(11, '#ff7f9f', 4, 3.2) + mouth(17) + whisk + cheeks(12, 19); break;
    case 'giraffe':
      g = `<path d="M-12-26L-15-46M12-26L15-46" stroke="#d9a63a" stroke-width="5" stroke-linecap="round"/><circle cx="-15" cy="-47" r="5.5" fill="#8a5a2b"/><circle cx="15" cy="-47" r="5.5" fill="#8a5a2b"/>` +
        `<ellipse cx="-33" cy="-14" rx="12" ry="6" fill="${c}" transform="rotate(-25 -33 -14)"/><ellipse cx="33" cy="-14" rx="12" ry="6" fill="${c}" transform="rotate(25 33 -14)"/>` + head(c, 31) +
        `<g fill="#c9832e"><circle cx="-18" cy="-18" r="5"/><circle cx="20" cy="-14" r="4"/><circle cx="2" cy="-26" r="3.5"/><circle cx="-24" cy="4" r="3.5"/></g>` +
        `<ellipse cy="15" rx="18" ry="12" fill="#ffe2a0"/>` + eyes(-5, 12) + `<circle cx="-5" cy="13" r="1.8" fill="${dk}"/><circle cx="5" cy="13" r="1.8" fill="${dk}"/>` + mouth(19) + cheeks(6, 21); break;
  }
  return g;
}
// ===== קישוטים שאפשר לקנות ולהלביש על כל חיה =====
const ACC = {
  crown: { name: 'כתר', vb: '-24 -56 48 32', g: '<path d="M-16-30L-19-47L-8-38L0-51L8-38L19-47L16-30Z" fill="#ffd23f" stroke="#e0a800" stroke-width="1.5" stroke-linejoin="round"/><circle cx="0" cy="-36" r="2.6" fill="#e5458b"/><circle cx="-9" cy="-34" r="2" fill="#1e9be0"/><circle cx="9" cy="-34" r="2" fill="#1e9be0"/>' },
  party: { name: 'כובע מסיבה', vb: '-20 -72 44 46', g: '<path d="M-13-29L3-63L16-31Z" fill="#e5458b"/><path d="M-8-39L11-43M-3-50L8-53" stroke="#ffd23f" stroke-width="3.2" stroke-linecap="round"/><circle cx="3" cy="-64" r="4.8" fill="#ffd23f"/>' },
  bow: { name: 'פפיון', vb: '0 -46 34 32', g: '<g transform="translate(17 -30) rotate(18)"><path d="M0 0L-14-9V9ZM0 0L14-9V9Z" fill="#ff5c8a" stroke="#e5458b" stroke-width="1.2" stroke-linejoin="round"/><circle r="4.2" fill="#e5458b"/></g>' },
  flower: { name: 'פרח', vb: '-36 -44 34 34', g: '<g transform="translate(-19 -27)"><g fill="#fff"><circle cy="-7" r="5.2"/><circle cx="6.6" cy="-2.2" r="5.2"/><circle cx="4.1" cy="5.7" r="5.2"/><circle cx="-4.1" cy="5.7" r="5.2"/><circle cx="-6.6" cy="-2.2" r="5.2"/></g><circle r="4.4" fill="#ffd23f"/></g>' },
  cap: { name: 'כובע מצחייה', vb: '-28 -50 70 36', g: '<path d="M-24-21Q-23-45 0-45Q23-45 24-21Z" fill="#1e9be0"/><path d="M-2-24Q24-31 39-18Q20-17-2-19Z" fill="#1678b5"/><circle cx="0" cy="-45" r="3" fill="#fff"/>' },
  glasses: { name: 'משקפי שמש', vb: '-26 -16 52 22', eyes: 1, g: '<rect x="-23" y="-12" width="19" height="14" rx="6.5" fill="#1b2433"/><rect x="4" y="-12" width="19" height="14" rx="6.5" fill="#1b2433"/><path d="M-5-7h10" stroke="#1b2433" stroke-width="3"/><path d="M-19-8h6M8-8h6" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".55"/>' }
};
const ACC_PRICE = 10, EYE_DY = { frog: -23, bunny: 4, mouse: 3, koala: -3, owl: -1, pig: -4, elephant: -3 }, HAT_DY = { mouse: 5, bunny: 2, elephant: 1 };
function accG(sp) {
  const id = typeof P !== 'undefined' && P.acc && P.acc[sp], a = id && ACC[id]; if (!a) return '';
  return `<g class="acc-on" transform="translate(0 ${(a.eyes ? EYE_DY[sp] : HAT_DY[sp]) || 0})">${a.g}</g>`;
}
function face(sp, mood) { return `<svg class="face" viewBox="-52 -54 104 104" aria-hidden="true">${headG(sp, mood)}${accG(sp)}</svg>`; }

// ===== חיה שלמה עם גוף: ראש, בטן, ידיים, רגליים וזנב שזזים בנפרד =====
const BODY = {
  lion: { b: '#f5b23d', belly: '#ffe3ac', limb: '#e79f2a', foot: '#c9662a', tail: 'tuft', tc: '#c9662a' },
  panda: { b: '#ffffff', belly: '#ffffff', limb: '#2b2230', foot: '#2b2230', tail: 'nub', tc: '#2b2230', line: '#d9dde3' },
  fox: { b: '#ff8a3d', belly: '#ffffff', limb: '#e8722a', foot: '#2b2230', tail: 'bush', tc: '#ff8a3d' },
  bunny: { b: '#ece6f2', belly: '#ffffff', limb: '#ddd4e8', foot: '#ddd4e8', tail: 'pom', tc: '#ffffff' },
  elephant: { b: '#a3b3c7', belly: '#c3cedb', limb: '#8c9db3', foot: '#7e8ea3', tail: 'thin', tc: '#7e8ea3' },
  monkey: { b: '#9a6233', belly: '#f1c999', limb: '#84522a', foot: '#f1c999', tail: 'curl', tc: '#84522a' },
  tiger: { b: '#ff9d3c', belly: '#ffffff', limb: '#f08a28', foot: '#f08a28', tail: 'stripe', tc: '#ff9d3c', stripes: 1 },
  koala: { b: '#a9b3bf', belly: '#f3f3f3', limb: '#96a1ae', foot: '#7f8a97', tail: 'none' },
  penguin: { b: '#2b3242', belly: '#ffffff', limb: '#2b3242', foot: '#ffa62b', tail: 'none', flip: 1 },
  owl: { b: '#a0703f', belly: '#e9c891', limb: '#7a5230', foot: '#ff9f1c', tail: 'none', flip: 1, feathers: 1 },
  frog: { b: '#72c24e', belly: '#d9f2a8', limb: '#5aa83a', foot: '#5aa83a', tail: 'none', wide: 1 },
  pig: { b: '#ffb6c4', belly: '#ffd3dc', limb: '#ff99b0', foot: '#e2627a', tail: 'pig', tc: '#ff8fa6' },
  bear: { b: '#a8693a', belly: '#e3b98a', limb: '#935a30', foot: '#7c4a26', tail: 'nub', tc: '#935a30' },
  cat: { b: '#f2a65a', belly: '#ffe3c2', limb: '#e3924a', foot: '#ffffff', tail: 'cat', tc: '#f2a65a' },
  mouse: { b: '#b9bfc9', belly: '#e8ebf0', limb: '#a5acb8', foot: '#ffb3c6', tail: 'mouse', tc: '#ffb3c6' },
  giraffe: { b: '#f7c856', belly: '#ffe9a8', limb: '#e9b53c', foot: '#8a5a2b', tail: 'tuft', tc: '#8a5a2b', spots: 1, neck: 1 }
};
function tailG(o) {
  const c = o.tc;
  switch (o.tail) {
    case 'tuft': return `<path d="M0 0Q22 2 26-18" fill="none" stroke="${o.limb}" stroke-width="4.5" stroke-linecap="round"/><circle cx="26" cy="-21" r="7" fill="${c}"/>`;
    case 'bush': return `<path d="M0 2Q30 10 34-18Q30-34 18-26Q22-10 0-6Z" fill="${c}"/><path d="M34-18Q30-34 18-26Q26-24 27-14Z" fill="#fff"/>`;
    case 'pom': return `<circle cx="6" cy="-2" r="9" fill="${c}"/>`;
    case 'nub': return `<circle cx="4" cy="-2" r="7" fill="${c}"/>`;
    case 'thin': return `<path d="M0 0Q18 4 20-10" fill="none" stroke="${c}" stroke-width="3.5" stroke-linecap="round"/><path d="M20-10l4-6l-7 1Z" fill="${c}"/>`;
    case 'curl': return `<path d="M0 0Q30 4 30-18Q30-34 18-30Q10-26 16-18Q20-14 23-19" fill="none" stroke="${c}" stroke-width="5" stroke-linecap="round"/>`;
    case 'stripe': return `<path d="M0 0Q26 2 28-22" fill="none" stroke="${c}" stroke-width="7" stroke-linecap="round"/><path d="M15 0l3-6M24-8l5-3M27-18l5 0" stroke="#2b2230" stroke-width="3" stroke-linecap="round"/>`;
    case 'pig': return `<path d="M0 0q10-2 9-9q-2-7-8-4q-4 4 2 7q7 2 11-4" fill="none" stroke="${c}" stroke-width="3.5" stroke-linecap="round"/>`;
    case 'cat': return `<path d="M0 0Q28 6 30-16Q30-30 22-30" fill="none" stroke="${c}" stroke-width="7" stroke-linecap="round"/>`;
    case 'mouse': return `<path d="M0 0Q26 10 34-8Q38-20 30-24" fill="none" stroke="${c}" stroke-width="3" stroke-linecap="round"/>`;
  }
  return '';
}
function animal(sp, mood, cls = '') {
  const o = BODY[sp] || BODY.lion, w = o.wide ? 30 : 25, hy = o.neck ? -38 : -28;
  const body = `<ellipse cx="0" cy="38" rx="${w}" ry="27" fill="${o.b}" ${o.line ? `stroke="${o.line}" stroke-width="1.5"` : ''}/><path d="M${-w * .5} 62A${w} 27 0 0 0 ${w} 38A${w * .86} 24 0 0 1 ${-w * .5} 62Z" fill="#000" opacity=".1"/>`;
  const belly = `<ellipse cx="0" cy="43" rx="${w * .62}" ry="18" fill="${o.belly}" ${o.line ? `stroke="${o.line}" stroke-width="1"` : ''}/>`;
  const extra = (o.stripes ? `<g stroke="#2b2230" stroke-width="3" stroke-linecap="round"><path d="M-25 32l9 2M-24 42l8 1M25 32l-9 2M24 42l-8 1"/></g>` : '') +
    (o.spots ? `<g fill="#c9832e"><circle cx="-17" cy="30" r="4"/><circle cx="18" cy="36" r="3.5"/><circle cx="-19" cy="46" r="3"/><circle cx="17" cy="50" r="3"/></g>` : '') +
    (o.feathers ? `<g fill="none" stroke="#c9a368" stroke-width="2" stroke-linecap="round"><path d="M-8 36q4 4 8 0q4 4 8 0M-6 45q3 4 6 0q3 4 6 0"/></g>` : '');
  const neck = o.neck ? `<rect x="-9" y="-16" width="18" height="34" rx="8" fill="${o.b}"/><circle cx="3" cy="-4" r="3" fill="#c9832e"/><circle cx="-4" cy="8" r="2.6" fill="#c9832e"/>` : '';
  const arm = side => o.flip
    ? `<g class="arm ${side < 0 ? 'al' : 'ar'}" style="transform-origin:${side * (w - 3)}px 22px"><path d="M${side * (w - 4)} 20Q${side * (w + 16)} 30 ${side * (w + 4)} 52Q${side * (w - 6)} 40 ${side * (w - 4)} 20Z" fill="${o.limb}"/></g>`
    : `<g class="arm ${side < 0 ? 'al' : 'ar'}" style="transform-origin:${side * (w - 5)}px 24px"><ellipse cx="${side * (w + 1)}" cy="36" rx="7.5" ry="14" fill="${o.limb}" transform="rotate(${side * -14} ${side * (w - 5)} 24)"/></g>`;
  const foot = side => `<g class="ft ${side < 0 ? 'fl' : 'fr'}"><ellipse cx="${side * 13}" cy="64" rx="11" ry="6.5" fill="${o.foot}"/></g>`;
  return `<svg class="ani ${cls}" data-sp="${sp}" data-mood="${mood || ''}" viewBox="-74 -98 148 176" aria-hidden="true">
<ellipse class="shd" cx="0" cy="69" rx="30" ry="5" fill="#000" opacity=".14"/>
<g class="all"><g transform="translate(${w - 6} 52)"><g class="tl">${tailG(o)}</g></g>
${foot(-1)}${foot(1)}
<g class="bd">${body}${belly}${extra}</g>${neck}
${arm(-1)}${arm(1)}
<g class="hd" style="transform-origin:0px ${hy + 30}px"><g class="hg" transform="translate(0 ${hy}) scale(.92)">${headG(sp, mood)}${accG(sp)}</g></g></g>
</svg>`;
}

// אגוז קטן לחלוקה
const NUT = `<svg class="nut" viewBox="-10 -10 20 20" aria-hidden="true"><ellipse rx="8" ry="9" fill="#b9733a"/><path d="M-3-6q-3 6 0 12" stroke="#8a5226" stroke-width="1.6" fill="none"/><ellipse cx="3" cy="-3" rx="2" ry="3" fill="#fff" opacity=".35"/></svg>`;

// עלי ג'ונגל לפס העליון
function jungleSvg() {
  const leaf = (x, y, r, s, col) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})"><path d="M0 0C30-40 90-40 120 0C90 40 30 40 0 0Z" fill="${col}"/><path d="M4 0H112" stroke="#000" stroke-opacity=".12" stroke-width="3"/></g>`;
  return `<svg class="jungle" viewBox="0 0 1600 260" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
<rect width="1600" height="260" fill="var(--jg1)"/>
<circle cx="1250" cy="70" r="46" fill="var(--sun)"/>
<path d="M0 200Q200 140 420 190T860 180T1300 195T1600 170V260H0Z" fill="var(--jg2)"/>
${leaf(-20, 30, 20, 1.3, 'var(--lf1)')}${leaf(-10, 120, -10, 1.1, 'var(--lf2)')}${leaf(60, 230, -40, 1.2, 'var(--lf3)')}
${leaf(1620, 30, 160, 1.3, 'var(--lf1)')}${leaf(1610, 130, 190, 1.1, 'var(--lf2)')}${leaf(1540, 240, 220, 1.2, 'var(--lf3)')}
${leaf(520, -10, 70, .9, 'var(--lf2)')}${leaf(980, -14, 110, .8, 'var(--lf1)')}
<path d="M0 235Q300 205 640 232T1600 225V260H0Z" fill="var(--jg3)"/>
</svg>`;
}


// ===== עובדה קצרה על כל חיה (מופיעה בגן החיות) =====
const FACTS = {
  elephant: 'בחדק של הפיל יש אלפי שרירים, והוא משתמש בו כמו ביד.',
  monkey: 'קופים מנקים זה לזה את הפרווה, וככה הם נעשים חברים.',
  tiger: 'הפסים של כל טיגריס שונים, כמו טביעת אצבע.',
  koala: 'קואלה ישנה כמעט כל היום, ואוכלת רק עלי אקליפטוס.',
  penguin: 'פינגווין לא עף, אבל הוא שחיין מצטיין.',
  owl: 'ינשוף יכול לסובב את הראש כמעט עד לאחור.',
  frog: 'צפרדע קופצת למרחק גדול פי כמה מאורך הגוף שלה.',
  pig: 'חזירים חכמים מאוד, ויכולים ללמוד את השם שלהם.',
  bear: 'לדוב יש חוש ריח מצוין, והוא מריח אוכל מרחוק מאוד.',
  cat: 'חתולה ישנה יותר מחצי מהיום.',
  mouse: 'השיניים הקדמיות של עכבר לא מפסיקות לגדול כל החיים.',
  giraffe: 'הג׳ירפה היא החיה הגבוהה ביותר בעולם.',
  lion: 'שאגה של אריה נשמעת ממרחק של קילומטרים.',
  panda: 'פנדה אוכלת במבוק רוב שעות היום.',
  fox: 'לשועל יש שמיעה מצוינת, והוא שומע עכברים מתחת לשלג.',
  bunny: 'ארנבת רואה כמעט את כל מה שמסביב לה, בלי לסובב את הראש.'
};

// ===== קישוטים למפה =====
const DECOR = {
  acacia: '<svg viewBox="0 0 80 80"><path d="M38 78L41 44L30 30M41 44L54 32" stroke="#8a5a2b" stroke-width="5" fill="none" stroke-linecap="round"/><ellipse cx="40" cy="24" rx="36" ry="13" fill="#6fae4a"/><ellipse cx="30" cy="20" rx="20" ry="7" fill="#8cc763"/></svg>',
  rock: '<svg viewBox="0 0 80 60"><path d="M6 54Q4 30 24 22Q40 8 58 24Q78 32 74 54Z" fill="#b9ab9a"/><path d="M40 54Q52 34 58 24Q78 32 74 54Z" fill="#000" opacity=".12"/><path d="M22 30q8-6 16-4" stroke="#fff" stroke-width="3" opacity=".5" fill="none" stroke-linecap="round"/></svg>',
  grass: '<svg viewBox="0 0 80 50"><path d="M10 48Q14 20 8 6Q22 22 24 48ZM28 48Q34 14 40 2Q44 26 44 48ZM50 48Q56 24 70 10Q64 32 64 48Z" fill="#c9a94a"/></svg>',
  palm: '<svg viewBox="0 0 90 100"><path d="M44 98Q40 60 50 36" stroke="#a9763c" stroke-width="7" fill="none" stroke-linecap="round"/><g fill="#3fae6a"><path d="M50 36Q22 22 6 38Q28 28 50 36Z"/><path d="M50 36Q78 20 88 40Q70 28 50 36Z"/><path d="M50 36Q44 8 22 6Q42 16 50 36Z"/><path d="M50 36Q62 8 82 12Q60 18 50 36Z"/></g><circle cx="48" cy="40" r="4" fill="#8a5a2b"/><circle cx="55" cy="41" r="4" fill="#8a5a2b"/></svg>',
  shell: '<svg viewBox="0 0 70 60"><path d="M35 54Q4 46 8 22Q20 4 35 6Q50 4 62 22Q66 46 35 54Z" fill="#ffd0e0"/><path d="M35 54L20 12M35 54L35 6M35 54L50 12M35 54L10 28M35 54L60 28" stroke="#f29bb8" stroke-width="2.5" fill="none"/></svg>',
  wave: '<svg viewBox="0 0 100 40"><path d="M4 26Q16 6 28 22Q40 38 52 22Q64 6 76 22Q88 38 96 24" stroke="#fff" stroke-width="6" fill="none" stroke-linecap="round" opacity=".85"/></svg>',
  flower: '<svg viewBox="0 0 60 80"><path d="M30 78V40" stroke="#4cae69" stroke-width="5" stroke-linecap="round"/><path d="M30 60Q16 56 14 46Q26 48 30 60Z" fill="#4cae69"/><g fill="#ff7fb0"><circle cx="30" cy="14" r="10"/><circle cx="44" cy="24" r="10"/><circle cx="38" cy="40" r="10"/><circle cx="22" cy="40" r="10"/><circle cx="16" cy="24" r="10"/></g><circle cx="30" cy="28" r="9" fill="#ffd23f"/></svg>',
  mushroom: '<svg viewBox="0 0 70 70"><path d="M24 66Q22 44 28 38H42Q48 44 46 66Z" fill="#fff3e0"/><path d="M4 40Q6 8 35 6Q64 8 66 40Q35 48 4 40Z" fill="#e5458b"/><circle cx="22" cy="24" r="6" fill="#fff"/><circle cx="44" cy="18" r="5" fill="#fff"/><circle cx="50" cy="34" r="4" fill="#fff"/></svg>',
  lolli: '<svg viewBox="0 0 60 90"><path d="M30 88V44" stroke="#fff" stroke-width="5" stroke-linecap="round"/><circle cx="30" cy="26" r="24" fill="#ffd23f"/><path d="M30 26m-16 0a16 16 0 0 1 32 0a11 11 0 0 1-22 0a6 6 0 0 1 12 0" fill="none" stroke="#ff7a2f" stroke-width="5" stroke-linecap="round"/></svg>'
};
const WORLD_DECOR = { sub: ['acacia', 'rock', 'grass'], div: ['palm', 'shell', 'wave'], frac: ['flower', 'mushroom', 'lolli'] };

// ===== קופסת מתנה =====
const GIFT = '<svg class="gift" viewBox="0 0 80 84" aria-hidden="true"><ellipse cx="40" cy="78" rx="30" ry="5" fill="#000" opacity=".12"/><rect x="10" y="34" width="60" height="42" rx="6" fill="#e5458b"/><rect x="40" y="34" width="30" height="42" rx="6" fill="#000" opacity=".1"/><rect x="34" y="34" width="12" height="42" fill="#ffd23f"/><g class="lid"><rect x="5" y="22" width="70" height="16" rx="6" fill="#f0609e"/><rect x="34" y="22" width="12" height="16" fill="#ffd23f"/><path d="M40 22Q22 2 16 12Q14 22 40 22Q58 2 64 12Q66 22 40 22Z" fill="#ffd23f" stroke="#e0a800" stroke-width="2"/></g></svg>';
const HEART = '<svg viewBox="0 0 24 22"><path d="M12 21C-6 9 4-4 12 5C20-4 30 9 12 21Z" fill="#ff5c8a"/></svg>';

// ===== הנוף של גן החיות =====
const POND = { cx: 900, cy: 346, rx: 132, ry: 34 }, GY0 = 288, GY1 = 408;
function habitatSvg() {
  const tree = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-6" y="-10" width="12" height="46" rx="5" fill="#8a5a2b"/><circle cx="0" cy="-34" r="34" fill="var(--lf1)"/><circle cx="-16" cy="-22" r="22" fill="var(--lf2)"/><circle cx="18" cy="-26" r="20" fill="var(--lf2)"/><circle cx="-8" cy="-46" r="12" fill="var(--lf3)" opacity=".7"/></g>`;
  const cloud = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})" fill="var(--cl)"><ellipse rx="46" ry="18"/><ellipse cx="-28" cy="6" rx="28" ry="13"/><ellipse cx="26" cy="-10" rx="30" ry="20"/></g>`;
  const tuft = (x, y) => `<path d="M${x} ${y}q2-12-3-18q8 6 8 18q2-12 9-16q-3 8-2 16Z" fill="var(--lf1)" opacity=".5"/>`;
  const fl = (x, y, c) => `<g transform="translate(${x} ${y})"><path d="M0 0V-12" stroke="var(--lf1)" stroke-width="2.5"/><circle cy="-15" r="5.5" fill="${c}"/><circle cy="-15" r="2.2" fill="#fff"/></g>`;
  const reed = (x, y) => `<g transform="translate(${x} ${y})"><path d="M0 0Q-2-20 2-34M7 0Q8-16 5-26" stroke="#3f8f52" stroke-width="3" fill="none" stroke-linecap="round"/><ellipse cx="2" cy="-37" rx="3.4" ry="8" fill="#8a5a2b"/></g>`;
  return `<svg class="habbg" viewBox="0 0 1200 420" preserveAspectRatio="none" aria-hidden="true">
<defs><linearGradient id="hsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(--sk1)"/><stop offset="1" style="stop-color:var(--sk2)"/></linearGradient>
<linearGradient id="hwt" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(--wt)"/><stop offset="1" style="stop-color:var(--wt2)"/></linearGradient></defs>
<rect width="1200" height="420" fill="url(#hsky)"/>
<circle cx="170" cy="66" r="40" fill="var(--sun)"/><circle cx="170" cy="66" r="58" fill="var(--sun)" opacity=".22"/>
<g class="cloudsA">${cloud(420, 58, 1)}${cloud(980, 44, .8)}</g><g class="cloudsB">${cloud(720, 104, .6)}${cloud(80, 132, .55)}</g>
<path d="M0 196Q160 128 330 178T700 164T1020 154T1200 174V420H0Z" fill="var(--hl3)"/>
<path d="M0 226Q220 176 460 214T900 202T1200 216V420H0Z" fill="var(--hl2)"/>
${tree(90, 192, 1)}${tree(300, 200, .8)}${tree(640, 192, .95)}${tree(1110, 194, 1.05)}${tree(870, 202, .7)}
<g stroke="#b98a55" stroke-width="5" stroke-linecap="round"><path d="M0 240H1200"/><path d="M0 256H1200"/>${Array.from({ length: 21 }, (_, i) => `<path d="M${i * 60 + 10} 228V268"/>`).join('')}</g>
<path d="M0 262Q300 248 600 260T1200 256V420H0Z" fill="var(--gr1)"/>
<path d="M0 340Q300 322 600 338T1200 330V420H0Z" fill="var(--gr2)" opacity=".5"/>
<ellipse cx="${POND.cx}" cy="${POND.cy + 4}" rx="${POND.rx + 9}" ry="${POND.ry + 7}" fill="var(--sand)"/>
<ellipse cx="${POND.cx}" cy="${POND.cy}" rx="${POND.rx}" ry="${POND.ry}" fill="url(#hwt)"/>
<ellipse class="glint" cx="${POND.cx - 34}" cy="${POND.cy - 10}" rx="58" ry="7" fill="#fff" opacity=".35"/>
<ellipse class="glint g2" cx="${POND.cx + 50}" cy="${POND.cy + 12}" rx="34" ry="4" fill="#fff" opacity=".25"/>
<g fill="#4cae69"><ellipse cx="${POND.cx - 70}" cy="${POND.cy + 16}" rx="20" ry="6"/><ellipse cx="${POND.cx + 84}" cy="${POND.cy - 8}" rx="15" ry="5"/></g><circle cx="${POND.cx - 66}" cy="${POND.cy + 13}" r="4" fill="#ff7fb0"/>
${reed(POND.cx + 128, POND.cy + 10)}${reed(POND.cx - 130, POND.cy - 6)}${reed(POND.cx + 112, POND.cy - 22)}
${[40, 190, 360, 520, 660, 1130, 250, 1060].map((x, i) => tuft(x, 300 + (i % 4) * 30)).join('')}
${[[120, 372, '#ff7fb0'], [260, 318, '#ffd23f'], [430, 394, '#fff'], [560, 330, '#ff7fb0'], [690, 398, '#ffd23f'], [1150, 388, '#fff'], [330, 400, '#ff7fb0'], [1090, 312, '#ffd23f'], [40, 330, '#fff']].map(f => fl(...f)).join('')}
</svg>`;
}
const NOTE = '<svg viewBox="0 0 24 24"><path d="M9 18V5l11-2v12" fill="none" stroke="#7b4bd6" stroke-width="2.6" stroke-linejoin="round"/><ellipse cx="6.5" cy="18" rx="3.5" ry="2.8" fill="#7b4bd6"/><ellipse cx="17.5" cy="15" rx="3.5" ry="2.8" fill="#7b4bd6"/></svg>';
const STAR = '<svg viewBox="0 0 24 24"><path d="M12 1l3.2 7 7.6.8-5.7 5.1 1.7 7.5L12 17.6 5.2 21.4l1.7-7.5L1.2 8.8 8.8 8z" fill="#ffd23f" stroke="#e0a800" stroke-width="1.2" stroke-linejoin="round"/></svg>';
const DROP = '<svg viewBox="0 0 24 24"><path d="M12 2C7 10 5 13 5 16a7 7 0 0 0 14 0c0-3-2-6-7-14Z" fill="#69c6ee" stroke="#fff" stroke-width="1.2"/></svg>';
const BALL = '<svg viewBox="-26 -26 52 52" aria-hidden="true"><circle r="24" fill="#fff" stroke="#d6dde6" stroke-width="2"/><path d="M-24 0A24 24 0 0 1 0-24Q-4-8-24 0Z" fill="#ff5a5f"/><path d="M24 0A24 24 0 0 1 0 24Q4 8 24 0Z" fill="#1e9be0"/><path d="M0-24A24 24 0 0 1 24 0Q8-4 0-24Z" fill="#ffd23f"/><path d="M0 24A24 24 0 0 1-24 0Q-8 4 0 24Z" fill="#2fbf71"/><circle r="5" fill="#fff"/><ellipse cx="-8" cy="-12" rx="6" ry="3.4" fill="#fff" opacity=".6" transform="rotate(-35 -8 -12)"/></svg>';
