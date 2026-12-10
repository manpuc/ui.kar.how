import { chromium } from 'playwright-core';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';

const rootDir = path.resolve(import.meta.dirname, '..', 'deploy');
const shotsDir = path.resolve(import.meta.dirname, '..', 'tasks', 'screenshots');
const args = new Set(process.argv.slice(2));

const mimeTypes = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.json': 'application/json',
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

function collectHtmlPages() {
  const pages = ['index.html', 'elements.html', 'theme.html'];
  const compDir = path.join(rootDir, 'components');
  for (const f of fs.readdirSync(compDir).sort()) {
    if (f.endsWith('.html')) pages.push(`components/${f}`);
  }
  return pages;
}

if (args.has('--before-shots') || args.has('--after-shots')) {
  const prefix = args.has('--before-shots') ? 'before' : 'after';
  fs.mkdirSync(shotsDir, { recursive: true });
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  for (const name of ['banner', 'breadcrumbs']) {
    await page.goto(`${baseUrl}/components/${name}.html`, { waitUntil: 'networkidle' });
    await page.screenshot({ path: path.join(shotsDir, `${prefix}-${name}.png`), fullPage: true });
  }
  await ctx.close();
}

const pages = collectHtmlPages();
const findings = [];
const overflows = [];
const consoleErrors = [];

for (const width of [1440, 390]) {
  const ctx = await browser.newContext({ viewport: { width, height: 900 } });
  const page = await ctx.newPage();
  page.on('console', msg => {
    if (msg.type() === 'error') consoleErrors.push({ width, url: page.url(), text: msg.text() });
  });
  page.on('pageerror', err => {
    consoleErrors.push({ width, url: page.url(), text: err.message });
  });

  for (const rel of pages) {
    await page.goto(`${baseUrl}/${rel}`, { waitUntil: 'networkidle' });
    const res = await page.evaluate(() => {
      const vw = window.innerWidth;
      const docOverflow = document.documentElement.scrollWidth > document.documentElement.clientWidth;
      const overflowEls = [];
      if (docOverflow) {
        for (const el of document.querySelectorAll('*')) {
          const r = el.getBoundingClientRect();
          if (r.width > 0 && r.right > vw + 1) {
            overflowEls.push(`${el.tagName.toLowerCase()}${el.className ? '.' + String(el.className).trim().split(/\s+/).join('.') : ''} (right=${Math.round(r.right)})`);
            if (overflowEls.length >= 5) break;
          }
        }
      }

      const shortSel = el => {
        const tag = el.tagName.toLowerCase();
        const cls = typeof el.className === 'string' && el.className.trim()
          ? '.' + el.className.trim().split(/\s+/).slice(0, 2).join('.')
          : '';
        const p = el.parentElement;
        const pTag = p ? p.tagName.toLowerCase() : '';
        const pCls = p && typeof p.className === 'string' && p.className.trim()
          ? '.' + p.className.trim().split(/\s+/)[0]
          : '';
        return p ? `${pTag}${pCls} > ${tag}${cls}` : `${tag}${cls}`;
      };

      const nearestComp = el => {
        const sec = el.closest('[id], .preview, .kar-card, main');
        if (!sec) return '-';
        if (sec.id) return `#${sec.id}`;
        return typeof sec.className === 'string' ? '.' + sec.className.trim().split(/\s+/)[0] : sec.tagName.toLowerCase();
      };

      const small = [];
      for (const el of document.querySelectorAll('*')) {
        let hasDirectText = false;
        let text = '';
        for (const n of el.childNodes) {
          if (n.nodeType === 3 && n.textContent.trim().length > 0) {
            hasDirectText = true;
            text += n.textContent.trim() + ' ';
          }
        }
        if (!hasDirectText) continue;
        if (el.closest('[aria-hidden="true"]')) continue;
        const style = getComputedStyle(el);
        if (style.display === 'none' || style.visibility === 'hidden' || parseFloat(style.opacity) === 0) continue;
        const rect = el.getBoundingClientRect();
        if (rect.width === 0 || rect.height === 0) continue;

        const fsPx = parseFloat(style.fontSize);
        if (fsPx < 13.99) {
          small.push({
            component: nearestComp(el),
            selector: shortSel(el),
            fontSize: Math.round(fsPx * 100) / 100,
            text: text.trim().slice(0, 60),
          });
        }
      }
      return { docOverflow, overflowEls, small };
    });

    if (res.docOverflow) {
      overflows.push({ width, page: rel, elements: res.overflowEls });
    }
    for (const item of res.small) {
      findings.push({ width, page: rel, ...item });
    }
  }
  await ctx.close();
}

await browser.close();
server.close();

const summary = {
  totalFindings: findings.length,
  uniqueAt1440: findings.filter(f => f.width === 1440).length,
  uniqueAt390: findings.filter(f => f.width === 390).length,
  overflows,
  consoleErrors,
  findings: findings.filter(f => f.width === 1440),
};

console.log(JSON.stringify(summary, null, 2));
