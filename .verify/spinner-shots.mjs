import { chromium } from 'playwright-core';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';

const rootDir = path.resolve(import.meta.dirname, '..', 'deploy');
const shotsDir = path.resolve(import.meta.dirname, '..', 'tasks', 'screenshots');
fs.mkdirSync(shotsDir, { recursive: true });

const mimeTypes = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.svg': 'image/svg+xml',
};

const server = http.createServer((req, res) => {
  const urlPath = (req.url || '/').split('?')[0];
  let filePath = path.join(rootDir, urlPath === '/' ? 'index.html' : urlPath);
  if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
    filePath = path.join(filePath, 'index.html');
  }
  if (!fs.existsSync(filePath)) {
    res.writeHead(404);
    res.end('Not found');
    return;
  }
  const ext = path.extname(filePath);
  res.writeHead(200, { 'Content-Type': mimeTypes[ext] || 'application/octet-stream' });
  fs.createReadStream(filePath).pipe(res);
});

await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
const { port } = server.address();
const baseUrl = `http://127.0.0.1:${port}`;

async function launchBrowser() {
  for (const channel of ['msedge', 'chrome', undefined]) {
    try {
      return await chromium.launch(channel ? { channel } : {});
    } catch {}
  }
  throw new Error('Could not launch Chromium/Edge/Chrome');
}

const browser = await launchBrowser();
const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 4 });
const page = await ctx.newPage();

await page.goto(`${baseUrl}/components/spinner.html`, { waitUntil: 'networkidle' });
await page.addStyleTag({ content: '.kar-spinner { animation-play-state: paused !important; }' });

const targets = [
  ['spinner-sm.png', '.kar-spinner.kar-spinner--sm'],
  ['spinner-md.png', '.kar-spinner:not(.kar-spinner--sm):not(.kar-spinner--lg)'],
  ['spinner-lg.png', '.kar-spinner.kar-spinner--lg'],
];

for (const [file, sel] of targets) {
  const box = await page.locator(sel).first().boundingBox();
  await page.screenshot({
    path: path.join(shotsDir, file),
    clip: { x: Math.max(0, box.x - 4), y: Math.max(0, box.y - 4), width: box.width + 8, height: box.height + 8 },
  });
}

await page.locator('.site-pager').scrollIntoViewIfNeeded();
await page.locator('.site-pager').screenshot({ path: path.join(shotsDir, 'pager-after.png') });

await page.emulateMedia({ forcedColors: 'active' });
const mdLoc = page.locator('.kar-spinner:not(.kar-spinner--sm):not(.kar-spinner--lg)').first();
await mdLoc.scrollIntoViewIfNeeded();
const mdBox = await mdLoc.boundingBox();
await page.screenshot({
  path: path.join(shotsDir, 'spinner-forced.png'),
  clip: { x: Math.max(0, mdBox.x - 4), y: Math.max(0, mdBox.y - 4), width: mdBox.width + 8, height: mdBox.height + 8 },
});

await browser.close();
server.close();
console.log('Saved spinner & pager screenshots.');
