import { chromium } from 'playwright-core';
import fs from 'node:fs';

const exe = fs.readdirSync(new URL('./browsers', import.meta.url).pathname)
  .find(d => d.startsWith('chromium_headless_shell'));
const exePath = new URL(`./browsers/${exe}/chrome-headless-shell-linux64/chrome-headless-shell`, import.meta.url).pathname;
const url = 'file:///home/hatch/workspace/modest-ui-personal/demo/index.html';
const results = [];
const check = (name, actual, expected, tol = 0.6) => {
  const ok = Math.abs(actual - expected) <= tol;
  results.push({ name, actual: Math.round(actual * 100) / 100, expected, ok });
};

const browser = await chromium.launch({ executablePath: exePath });

// --- Desktop context ---
const page = await (await browser.newContext({ viewport: { width: 1024, height: 900 } })).newPage();
await page.goto(url);
const px = (sel, prop = 'fontSize') => page.$eval(sel, (el, p) => parseFloat(getComputedStyle(el)[p]), prop);
const radius = sel => page.$eval(sel, el => parseFloat(getComputedStyle(el).borderTopLeftRadius));

// 1. Type scale
for (const [k, v] of Object.entries({ xs: 8, sm: 11.31, base: 16, lg: 22.62, xl: 32, '2xl': 45.25, '3xl': 64 }))
  check(`scale ${k}`, await px(`[data-size="${k}"]`), v);
// Headings
check('h1', await px('#headings h1'), 45.25);
check('h2', await px('#headings h2'), 32);
check('h3', await px('#headings h3'), 22.62);
check('h6', await px('#headings h6'), 11.31);

// 2. Concentric radii
check('input radius', await radius('#demo-input'), 8);
check('card radius', await radius('#demo-card'), 24);
check('dialog shadow none', await page.$eval('#demo-dialog', el => getComputedStyle(el).boxShadow === 'none' ? 0 : 1), 0, 0.01);
check('dialog radius', await radius('#demo-dialog'), 24);
check('toast radius', await radius('.kar-toast'), 16);
check('banner radius', await radius('.kar-banner'), 24);
check('details radius', await radius('#components details'), 24);

// 3. Token follow: change inner radius -> containers follow
await page.evaluate(() => document.documentElement.style.setProperty('--kar-radius-inner', '10px'));
check('input radius after token change', await radius('#demo-input'), 10);
check('card radius after token change', await radius('#demo-card'), 26);
await page.evaluate(() => document.documentElement.style.removeProperty('--kar-radius-inner'));

// 6 (desktop part). Input floor
for (const id of ['#f-name', '#f-role', '#f-note', '#f-small'])
  check(`input floor ${id}`, await px(id), 16, 0.01);

// 7. Borderless + round controls
const bw = sel => page.$eval(sel, el => parseFloat(getComputedStyle(el).borderTopWidth));
check('input border width', await bw('#demo-input'), 0, 0.01);
check('card border width', await bw('#demo-card'), 0, 0.01);
check('dialog border width', await bw('#demo-dialog'), 0, 0.01);
check('checkbox radius (round, 50%)', await radius('#form input[type="checkbox"]:not([role="switch"])'), 50, 0.01);
check('switch radius (pill, 9999px)', await radius('#form input[role="switch"]'), 9999, 0.01);

const bg = sel => page.$eval(sel, el => getComputedStyle(el).backgroundColor);
const rgb = s => s.startsWith('color(')
  ? s.match(/[\d.]+/g).slice(0, 3).map(v => Math.round(parseFloat(v) * 255))
  : s.match(/\d+/g).slice(0, 3).map(Number);
check('surface step1 (card) 245', rgb(await bg('#demo-card'))[0], 245, 1);
check('surface step2 (input) 235', rgb(await bg('#demo-input'))[0], 235, 1);
check('surface step3 (swatch) 224', rgb(await bg('.swatch-3'))[0], 224, 1);
check('section gap 32', await page.$eval('#surfaces', el => parseFloat(getComputedStyle(el).marginTop)), 32, 0.6);

const gap = await page.$eval('#demo-input', el => {
  const prev = el.previousElementSibling.getBoundingClientRect();
  return el.getBoundingClientRect().top - prev.bottom;
});
check('dialog body gap (label->input)', gap, 16, 1);
const sel = await page.$eval('#f-role', el => {
  const cs = getComputedStyle(el);
  return { app: cs.appearance, padEnd: parseFloat(cs.paddingRight), bg: cs.backgroundColor };
});
check('select appearance none', sel.app === 'none' ? 0 : 1, 0, 0.01);
check('select padding-end for chevron', sel.padEnd, 27.2, 0.6);
check('select surface step2', rgb(sel.bg)[0], 235, 1);

check('button pill', await radius('#form button[type="submit"]'), 9999, 0.01);
const sw = await page.$eval('#form input[role="switch"]', el => { const r = el.getBoundingClientRect(); return { w: r.width, h: r.height }; });
check('switch width 48', sw.w, 48, 1.5);
check('switch height 26', sw.h, 26, 1.5);
check('radio size 18', await page.$eval('#form input[type="radio"]', el => el.getBoundingClientRect().width), 18, 1.5);
check('checkbox size 18', await page.$eval('#form input[type="checkbox"]:not([role="switch"])', el => el.getBoundingClientRect().width), 18, 1.5);

await page.screenshot({ path: '../demo-desktop.png', fullPage: true });

// --- Mobile context (390px, touch -> pointer: coarse) ---
const mob = await (await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true })).newPage();
await mob.goto(url);
const mpx = sel => mob.$eval(sel, el => parseFloat(getComputedStyle(el).fontSize));
for (const id of ['#f-name', '#f-role', '#f-note', '#f-small', '#demo-input'])
  check(`mobile input floor ${id}`, await mpx(id), 16, 0.01);
const overflow = await mob.evaluate(() => document.scrollingElement.scrollWidth - 390);
results.push({ name: 'mobile horizontal overflow px', actual: overflow, expected: 0, ok: overflow <= 1 });
await mob.screenshot({ path: '../demo-mobile.png', fullPage: true });

await browser.close();
const failed = results.filter(r => !r.ok);
for (const r of results) console.log(`${r.ok ? 'PASS' : 'FAIL'}  ${r.name}: ${r.actual} (expected ${r.expected})`);
console.log(failed.length ? `\n${failed.length} FAILED` : '\nALL PASS');
process.exit(failed.length ? 1 : 0);
