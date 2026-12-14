// ציורים: נוף ההר עם המסלול, ואייקונים.

const P = {
  flame: '<path d="M12 2c1 3.5 5 5.5 5 10.5a5 5 0 0 1-10 0c0-2 .8-3.3 2-4.5.2 1.7 1 2.5 2 3C11 8 10.5 5 12 2z" fill="currentColor" stroke="none"/>',
  tent: '<path d="M3 20 12 4l9 16H3z"/><path d="M12 4v16M12 13l-3.5 7M12 13l3.5 7"/>',
  flag: '<path d="M5 22V3"/><path d="M5 4h12l-2.5 4 2.5 4H5" fill="currentColor"/>',
  star: '<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.100L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.900L12 3z" fill="currentColor"/>',
  lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
  check: '<path d="m5 12.5 4.5 4.500L19 7.5"/>',
  x: '<path d="M6 6l12 12M18 6 6 18"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/>',
  home: '<path d="M3 11.5 12 4l9 7.5"/><path d="M5.5 10v10h13V10"/>',
  route: '<path d="M3 20l5.5-11 4 6 3-4 5.5 9H3z"/><path d="M8.5 9V4l3 1.5-3 1.5"/>',
  medal: '<circle cx="12" cy="14" r="6"/><path d="M9 8.5 6.5 3M15 8.5 17.5 3M12 11.500v5M10 13.500l2-2"/>',
  people: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.5-4 3-6 6.5-6s6 2 6.5 6"/><circle cx="17.5" cy="9" r="2.5"/><path d="M17 14c2.5.2 4 1.8 4.5 5"/>',
  bulb: '<path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 0-3.5 10.900c.6.5 1 1.3 1 2.100h5c0-.8.4-1.6 1-2.100A6 6 0 0 0 12 3z"/>',
  back: '<path d="M9 6l6 6-6 6"/>',
  bolt: '<path d="M13 2 5 13.500h6L10 22l9-12.500h-6L13 2z" fill="currentColor" stroke="none"/>',
  refresh: '<path d="M4 12a8 8 0 0 1 14-5.300L20 9"/><path d="M20 4v5h-5"/><path d="M20 12a8 8 0 0 1-14 5.300L4 15"/><path d="M4 20v-5h5"/>',
  peak: '<path d="M2 20 9.5 6l4 7 2.5-3.500L22 20H2z" fill="currentColor"/>',
};
export const icon = (name, size = 22) =>
  `<svg class="ic" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[name]}</svg>`;

// נקודה על השביל: t בין 0 (מחנה הבסיס) ל־1 (הפסגה)
export function trailPoint(t) {
  const y = 196 - t * 162;
  const cx = 112 + t * 136;
  const amp = 32 * (1 - t) * (1 - t) + 4;
  return [cx + Math.sin(t * Math.PI * 5.5) * amp, y];
}

// נוף ההר. progress: כמה מחנות הושלמו (יכול להיות שבר), flags: מספרי השבועות שיש להם דגל
export function scene({ progress = 0, total = 16, flags = [], stageColor = () => '#fff' } = {}) {
  const pts = []; for (let i = 0; i <= 160; i++) pts.push(trailPoint(i / 160));
  const doneN = Math.max(0, Math.min(160, Math.round(progress / total * 160)));
  const line = a => a.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join('');
  let camps = '';
  for (let w = 1; w <= total; w++) {
    const [x, y] = trailPoint(w / total), done = progress >= w, here = Math.floor(progress) + 1 === w;
    if (w === total) continue;
    camps += flags.includes(w)
      ? `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)})"><path d="M0 0v-9" stroke="#fff" stroke-width="1.3"/><path d="M0-9h6.500l-1.5 2 1.5 2H0z" fill="#ffc94a"/></g>`
      : `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${here ? 3.4 : 2.6}" fill="${done ? '#ffc94a' : here ? '#fff' : 'rgba(255,255,255,.55)'}"/>`;
  }
  const [mx, my] = pts[doneN];
  return `<svg viewBox="0 0 400 240" preserveAspectRatio="xMidYMax slice" role="img" aria-label="ההר והמסלול אל הפסגה">
<defs>
<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1c2757"/><stop offset=".5" stop-color="#4b5fc7"/><stop offset=".82" stop-color="#f0a3b4"/><stop offset="1" stop-color="#ffd9a8"/></linearGradient>
<linearGradient id="mt" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#3a4a94"/><stop offset="1" stop-color="#232e63"/></linearGradient>
<linearGradient id="far" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8d93d9"/><stop offset="1" stop-color="#c7a5cf"/></linearGradient>
</defs>
<rect width="400" height="240" fill="url(#sky)"/>
<g fill="#fff"><circle cx="38" cy="26" r="1"/><circle cx="92" cy="14" r=".8"/><circle cx="150" cy="34" r=".9"/><circle cx="330" cy="20" r="1"/><circle cx="372" cy="52" r=".8"/><circle cx="196" cy="12" r=".7"/><circle cx="58" cy="62" r=".7"/></g>
<circle cx="70" cy="176" r="26" fill="#ffe3a6" opacity=".9"/>
<path d="M0 190 46 128l34 30 40-58 44 62 30-26 46 54 60-70 50 56 50-40v104H0z" fill="url(#far)" opacity=".85"/>
<path d="M30 240 248 34l152 172v34H30z" fill="url(#mt)"/>
<path d="M248 34 400 206v34H300L236 120z" fill="#1b2452" opacity=".45"/>
<path d="M248 34l-34 32 14 6 8-10 12 16 10-12 14 14 10-6z" fill="#fff"/>
<path d="M0 240v-22c40-14 78-12 120-2s90 14 140 0 90-8 140 6v18z" fill="#141b40"/>
<path d="${line(pts)}" fill="none" stroke="rgba(255,255,255,.4)" stroke-width="1.6" stroke-dasharray="1 5" stroke-linecap="round"/>
<path d="${line(pts.slice(0, doneN + 1))}" fill="none" stroke="#ffc94a" stroke-width="2.4" stroke-linecap="round"/>
${camps}
<g transform="translate(248 34)"><path d="M0 0v-17" stroke="#fff" stroke-width="1.8" stroke-linecap="round"/><path d="M0-17h13l-3.5 4.500L13-8H0z" fill="#ff5d8f"/></g>
<g transform="translate(${mx.toFixed(1)} ${my.toFixed(1)})" class="me"><circle r="9" fill="#ff5d8f" opacity=".3" class="pulse"/><circle r="5.5" fill="#ff5d8f" stroke="#fff" stroke-width="2"/></g>
</svg>`;
}
