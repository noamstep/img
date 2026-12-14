// בדיקה מקצה לקצה בדפדפן: שבוע שלם של שימוש, כולל מבחן שבועי. הרצה: node tests/e2e.cjs [תיקיית צילומים]
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const SHOTS = process.argv[2] || path.join(ROOT, 'tests', 'shots');
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.png': 'image/png', '.webmanifest': 'application/manifest+json' };
const errors = [];

(async () => {
  fs.mkdirSync(SHOTS, { recursive: true });
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, locale: 'he-IL' });
  // מגיש את הקבצים ישר מהדיסק, בלי שרת
  await ctx.route('http://pisga.test/**', route => {
    const file = path.join(ROOT, new URL(route.request().url()).pathname.replace(/^\/$/, '/index.html'));
    if (!file.startsWith(ROOT) || !fs.existsSync(file)) return route.fulfill({ status: 404, body: 'not found' });
    route.fulfill({ status: 200, contentType: TYPES[path.extname(file)] || 'application/octet-stream', body: fs.readFileSync(file) });
  });
  const page = await ctx.newPage();
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('pageerror', e => errors.push('pageerror: ' + e.message));
  const open = date => page.goto(`http://pisga.test/index.html?date=${date}`, { waitUntil: 'networkidle' });
  const shot = name => page.screenshot({ path: path.join(SHOTS, name + '.png') });
  const act = (a, extra = '') => page.click(`[data-act="${a}"]${extra}`);
  const V = () => page.evaluate(() => { const v = window.__pisga.V(); return { name: v.name, kind: v.ses && v.ses.slots[v.i] && v.ses.slots[v.i].kind, mode: v.mode, ans: v.q && v.q.ans, num: v.q && v.q.num, checked: v.checked, i: v.i, n: v.ses && v.ses.slots.length, phase: v.ses && v.ses.slots[v.i] && v.ses.slots[v.i].phase }; });

  // עוברת על משימה שלמה. wrongAt: מספרי השאלות שבהן עונים לא נכון
  async function playSession(wrongAt = [], shots = {}) {
    let qn = 0;
    for (let guard = 0; guard < 80; guard++) {
      const v = await V();
      if (v.name !== 'session') break;
      if (v.kind === 'lesson') {
        if (shots.lesson) await shot(shots.lesson + '-a');
        while (await page.$('[data-act="step"]')) await act('step');
        if (shots.lesson) { await shot(shots.lesson + '-b'); shots.lesson = null; }
        await act('next'); continue;
      }
      qn++;
      const wrong = wrongAt.includes(qn);
      if (v.mode === 'mc') await act('pick', `[data-i="${wrong ? (v.ans + 1) % 4 : v.ans}"]`);
      else { const s = String(wrong ? v.num + 1 : v.num); for (const ch of s) await act('key', `[data-k="${ch}"]`); }
      if (shots[v.mode]) { await shot(shots[v.mode]); shots[v.mode] = null; }
      if (qn === 2 && await page.$('[data-act="hint"]')) await act('hint');
      await act('check');
      if (wrong && shots.wrong) { await shot(shots.wrong); shots.wrong = null; }
      if (!wrong && shots.right) { await shot(shots.right); shots.right = null; }
      await act('next');
    }
    return qn;
  }

  // יום ראשון: פתיחה, מיפוי, משימה ראשונה
  await open('2026-12-13');
  await shot('01-onboard');
  await page.fill('#f-name', 'נועה');
  await act('onb-go');
  await shot('02-welcome');
  await act('diag-start');
  for (let i = 0; i < 14; i++) {
    const ans = await page.evaluate(() => { const v = window.__pisga.V(); return v.qs[v.i].ans; });
    if (i < 6) await act('exam-pick', `[data-i="${ans}"]`);
    if (i === 2) await shot('03-diag');
    if (i < 13) await page.click('.run-foot [data-act="exam-go"]:last-child');
  }
  await act('exam-ask'); await act('exam-submit');
  await shot('04-diag-end');
  await act('home');
  await shot('05-home-day1');
  await act('mission');
  const n1 = await playSession([3], { lesson: '06-lesson', mc: '07-question-mc', input: '08-question-input', wrong: '09-wrong', right: '10-right' });
  await page.waitForTimeout(500);
  await shot('11-session-end');
  await act('home');
  await shot('12-home-done');

  // שני עד חמישי: משימה ביום. ביום רביעי מדלגים, כדי לראות את האוהל
  const counts = [n1];
  for (const d of ['2026-12-14', '2026-12-15', '2026-12-17']) { await open(d); await act('mission'); counts.push(await playSession([2, 5])); await act('home'); }
  await shot('13-home-after-tent');
  // שישי: יום הערבוב ואז המבחן
  await open('2026-12-18');
  await act('mission'); counts.push(await playSession([4])); await page.waitForTimeout(300); await shot('14-mix-end'); await act('home');
  await shot('15-home-test');
  await act('test-intro'); await shot('16-test-intro');
  await act('test-start');
  for (let i = 0; i < 14; i++) {
    const ans = await page.evaluate(() => { const v = window.__pisga.V(); return v.qs[v.i].ans; });
    await act('exam-pick', `[data-i="${i % 5 === 4 ? (ans + 1) % 4 : ans}"]`);
    if (i === 0) await shot('17-test');
    if (i < 13) await page.click('.run-foot [data-act="exam-go"]:last-child');
  }
  await act('exam-ask'); await act('exam-submit');
  await shot('18-test-end');
  if (await page.$('[data-act="fix"]')) { await act('fix'); await playSession(); await act('home'); } else await act('home');
  await act('tab', '[data-to="trail"]'); await shot('19-trail');
  await page.screenshot({ path: path.join(SHOTS, '19b-trail-full.png'), fullPage: true });
  await act('tab', '[data-to="profile"]'); await page.screenshot({ path: path.join(SHOTS, '20-profile.png'), fullPage: true });
  await act('tab', '[data-to="parent"]'); await page.screenshot({ path: path.join(SHOTS, '21-parent.png'), fullPage: true });
  // אחרי שבוע בלי תרגול: הרצף נעצר
  await open('2026-12-27');
  await shot('22-home-streak-lost');

  const S = await page.evaluate(() => window.__pisga.S());
  console.log('שאלות בכל משימה:', counts.join(', '));
  console.log(`גובה ${S.meters}, משימות ${Object.keys(S.missions).length}, מבחנים ${Object.keys(S.tests).length}, מיומנויות ${Object.keys(S.skills).length}, רצף ${S.streak.count}, אוהלים ${S.streak.tents}`);
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth > innerWidth);
  console.log('גלילה אופקית:', overflow);
  console.log(errors.length ? 'שגיאות:\n' + errors.join('\n') : 'אין שגיאות בקונסול');
  await browser.close();
  if (errors.length || Object.keys(S.missions).length !== 5 || !S.tests[1]) process.exit(1);
})().catch(e => { console.error(e); console.error(errors.join('\n')); process.exit(1); });
