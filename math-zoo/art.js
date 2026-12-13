// ציורי החיות: פרצופים ב-SVG שנבנים מחלקים משותפים
const SPECIES = {
  lion: { name: 'אריה', c: '#f5b23d' },
  panda: { name: 'פנדה', c: '#ffffff' },
  fox: { name: 'שועל', c: '#ff8a3d' },
  bunny: { name: 'ארנבת', c: '#ece6f2' },
  elephant: { name: 'פיל', c: '#a3b3c7' },
  monkey: { name: 'קוף', c: '#9a6233' },
  tiger: { name: 'נמר', c: '#ff9d3c' },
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

function face(sp, mood) {
  const s = SPECIES[sp] || SPECIES.lion, c = s.c, dk = '#2b2230';
  const eyesN = (y = -4, gap = 14, r = 5.5) => `<g class="eyes"><circle cx="${-gap}" cy="${y}" r="${r}" fill="${dk}"/><circle cx="${gap}" cy="${y}" r="${r}" fill="${dk}"/><circle cx="${-gap + 2}" cy="${y - 2}" r="1.9" fill="#fff"/><circle cx="${gap + 2}" cy="${y - 2}" r="1.9" fill="#fff"/></g>`;
  const eyesH = (y = -4, gap = 14) => `<path d="M${-gap - 6} ${y + 1}q6-8 12 0M${gap - 6} ${y + 1}q6-8 12 0" stroke="${dk}" stroke-width="3.6" fill="none" stroke-linecap="round"/>`;
  const eyes = (y, gap, r) => mood === 'happy' ? eyesH(y, gap) : eyesN(y, gap, r);
  const cheeks = (y = 9, gap = 23) => `<circle cx="${-gap}" cy="${y}" r="6" fill="#ff6f86" opacity=".32"/><circle cx="${gap}" cy="${y}" r="6" fill="#ff6f86" opacity=".32"/>`;
  const mouth = (y = 15) => mood === 'happy' ? `<path d="M-8 ${y}q8 10 16 0Z" fill="#c2364b"/>` : mood === 'think' ? `<path d="M-5 ${y + 2}h10" stroke="${dk}" stroke-width="2.6" stroke-linecap="round"/>` : `<path d="M-6 ${y}q6 6 12 0" stroke="${dk}" stroke-width="2.6" fill="none" stroke-linecap="round"/>`;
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
        (mood === 'happy' ? `<path d="M-17 -2q4-5 8 0M9 -2q4-5 8 0" stroke="#fff" stroke-width="2.6" fill="none" stroke-linecap="round"/>` : `<circle cx="-12" cy="-3" r="3.6" fill="#fff"/><circle cx="12" cy="-3" r="3.6" fill="#fff"/><circle cx="-11.5" cy="-3" r="2" fill="${dk}"/><circle cx="12.5" cy="-3" r="2" fill="${dk}"/>`) +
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
        (mood === 'happy' ? eyesH(-4, 13) : `<circle cx="-13" cy="-5" r="6" fill="${dk}"/><circle cx="13" cy="-5" r="6" fill="${dk}"/><circle cx="-11" cy="-7" r="2" fill="#fff"/><circle cx="15" cy="-7" r="2" fill="#fff"/>`) +
        `<path d="M-5 6L5 6L0 14Z" fill="#ff9f1c"/>`; break;
    case 'frog':
      g = `<circle cx="-16" cy="-26" r="13" fill="${c}"/><circle cx="16" cy="-26" r="13" fill="${c}"/>` + `<ellipse cy="5" rx="38" ry="29" fill="${c}"/><path d="M-24 28A38 29 0 0 0 38 5A34 25 0 0 1-24 28Z" fill="#000" opacity=".08"/>` +
        `<circle cx="-16" cy="-27" r="8" fill="#fff"/><circle cx="16" cy="-27" r="8" fill="#fff"/>` +
        (mood === 'happy' ? `<path d="M-21-26q5-6 10 0M11-26q5-6 10 0" stroke="${dk}" stroke-width="3" fill="none" stroke-linecap="round"/>` : `<circle cx="-15" cy="-27" r="4.2" fill="${dk}"/><circle cx="17" cy="-27" r="4.2" fill="${dk}"/>`) +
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
  return `<svg class="face" viewBox="-52 -54 104 104" aria-hidden="true">${g}</svg>`;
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
