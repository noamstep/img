// מצייר את אייקון האפליקציה לשלושה גדלים. הרצה: node tests/make-icons.cjs
const { chromium } = require('playwright');
const path = require('path');

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><defs><linearGradient id="s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1c2757"/><stop offset=".6" stop-color="#4b5fc7"/><stop offset="1" stop-color="#f0a3b4"/></linearGradient></defs>
<rect width="512" height="512" fill="url(#s)"/><circle cx="120" cy="330" r="46" fill="#ffe3a6"/>
<path d="M40 512 270 170l210 342z" fill="#232e63"/><path d="M270 170 480 512H360L250 300z" fill="#161d45"/>
<path d="M270 170l-52 78 24 10 14-18 20 28 16-20 24 24 14-12z" fill="#fff"/>
<path d="M270 172V92" stroke="#fff" stroke-width="12" stroke-linecap="round"/><path d="M270 92h74l-20 27 20 27h-74z" fill="#ff5d8f"/></svg>`;

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  for (const n of [512, 192, 180]) {
    await page.setViewportSize({ width: n, height: n });
    await page.setContent(`<body style="margin:0">${svg.replace('<svg ', `<svg width="${n}" height="${n}" `)}</body>`);
    await page.screenshot({ path: path.join(__dirname, '..', `icon-${n}.png`) });
  }
  await browser.close();
  console.log('נוצרו שלושה אייקונים');
})();
