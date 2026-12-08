import { chromium } from 'playwright-core';
import fs from 'node:fs';
const exe = fs.readdirSync(new URL('./browsers', import.meta.url).pathname).find(d => d.startsWith('chromium_headless_shell'));
const exePath = new URL(`./browsers/${exe}/chrome-headless-shell-linux64/chrome-headless-shell`, import.meta.url).pathname;
const browser = await chromium.launch({ executablePath: exePath });
const page = await (await browser.newContext({ viewport: { width: 1024, height: 900 } })).newPage();
let fail = 0;
const comps = ['avatar','breadcrumbs','color-picker','drawer','dropdown','otp-input','skeleton','spinner','stepper','tabs','toolbar','tooltip'];
for (const c of comps) {
  const errors = [];
  page.removeAllListeners('pageerror'); page.removeAllListeners('console');
  page.on('pageerror', e => errors.push(String(e)));
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  await page.goto(`file:///home/hatch/workspace/modest-ui-personal/components/${c}/preview.html`);
  const h = await page.evaluate(() => document.body.scrollHeight);
  console.log(`${errors.length ? 'ERR ' : 'OK  '}${c}: height=${h}${errors.length ? ' errors=' + errors.slice(0,2).join(' | ') : ''}`);
  if (errors.length || h < 50) fail++;
}
// spot checks
await page.goto('file:///home/hatch/workspace/modest-ui-personal/components/dropdown/preview.html');
const sel = await page.$eval('select', el => { const cs = getComputedStyle(el); return { fs: parseFloat(cs.fontSize), bw: parseFloat(cs.borderTopWidth), bg: cs.backgroundColor }; });
console.log('select:', JSON.stringify(sel));
if (sel.fs < 16 || sel.bw !== 0) fail++;
await page.goto('file:///home/hatch/workspace/modest-ui-personal/components/tabs/preview.html');
const tab = await page.$eval('.kar-tabs__tab[data-state="active"]', el => { const cs = getComputedStyle(el); return { r: cs.borderTopLeftRadius, bg: cs.backgroundColor, color: cs.color }; }).catch(() => null);
console.log('active tab:', JSON.stringify(tab));
await page.goto('file:///home/hatch/workspace/modest-ui-personal/components/otp-input/preview.html');
const otp = await page.$eval('.kar-otp-input > input', el => { const cs = getComputedStyle(el); return { bw: parseFloat(cs.borderTopWidth), fs: parseFloat(cs.fontSize) }; }).catch(() => null);
console.log('otp:', JSON.stringify(otp));
if (otp && otp.bw !== 0) fail++;
await browser.close();
console.log(fail ? `${fail} PROBLEMS` : 'ALL OK');
process.exit(fail ? 1 : 0);
