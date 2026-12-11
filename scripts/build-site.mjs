// KarUI component site generator — static HTML, no framework.
// Reads components/*/preview.html + config.js and emits site/ (or deploy/ with --deploy).
import { readFileSync, writeFileSync, mkdirSync, readdirSync, existsSync, copyFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { bundleSizes } from './css-sizes.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const sizes = bundleSizes(new URL('../', import.meta.url));
const { version } = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));
const commandFallbackPages = new Set(['elements', 'dialog', 'drawer']);
const isDeploy = process.argv.includes('--deploy');
const outDir = join(root, isDeploy ? 'deploy' : 'site');
mkdirSync(join(outDir, 'components'), { recursive: true });

const comps = readdirSync(join(root, 'components'), { withFileTypes: true })
  .filter(d => d.isDirectory() && existsSync(join(root, 'components', d.name, 'preview.html')))
  .map(d => d.name)
  .sort();

const metas = Object.fromEntries(
  await Promise.all(
    comps.map(async name => {
      const mod = await import(pathToFileURL(join(root, 'components', name, 'config.js')).href);
      const cfg = mod.default || {};
      return [
        name,
        {
          title: cfg.title || name,
          className: cfg.className || '',
          description: cfg.description || '',
        },
      ];
    })
  )
);

function escapeHtml(s) {
  return String(s)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

function formatInline(text) {
  return escapeHtml(text).replace(/`([^`]+)`/g, '<code>$1</code>');
}

function extractBodyAndScripts(html, lib, compName) {
  const m = html.match(/<body[^>]*>([\s\S]*)<\/body>/);
  const raw = m ? m[1] : '';
  const scripts = [];
  const body = raw
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/g, tag => {
      const rewritten = tag.replace(
        /(from\s+["'])\.\/([^"']+\.js)(["'])/g,
        `$1${lib}/components/${compName}/$2$3`
      );
      scripts.push(rewritten.trim());
      return '';
    })
    .trim();
  return { body, scripts: scripts.join('\n') };
}

function wrapNonStackedTables(html) {
  const parts = html.split(/(<pre\b[^>]*>[\s\S]*?<\/pre>)/g);
  return parts
    .map((part, i) => {
      if (i % 2 === 1) return part;
      return part.replace(/<table\b([^>]*)>([\s\S]*?)<\/table>/g, (match, attrs, inner, offset, str) => {
        if (/\bkar-table--stack\b/.test(attrs)) return match;
        const before = str.slice(Math.max(0, offset - 120), offset);
        if (/<div class="kar-table-wrap">\s*$/.test(before)) return match;
        return `<div class="kar-table-wrap">\n${match}\n</div>`;
      });
    })
    .join('');
}

function cleanPreviewMarkup(html) {
  const parts = html.split(/(<pre\b[^>]*>[\s\S]*?<\/pre>)/g);
  return parts
    .map((part, i) => {
      if (i % 2 === 1) return part;
      return part
        .replaceAll(
          'style="margin-top: var(--kar-space-xl); padding-top: var(--kar-space-lg); border-top: 2px dashed var(--kar-color-border)"',
          'class="section"'
        )
        .replace(/style="([^"]*)"/g, (m, style) => {
          let next = style.replaceAll('font-size: var(--kar-text-xs)', 'font-size: var(--site-text-read)');
          if (next.includes('border: var(--kar-border-width) solid var(--kar-color-border)')) {
            next = next.replaceAll(
              'border: var(--kar-border-width) solid var(--kar-color-border)',
              'background: var(--kar-color-subtle)'
            );
            if (next.includes('padding: var(--kar-space-md)')) {
              next = next.replaceAll('border-radius: var(--kar-radius)', 'border-radius: var(--kar-radius-container)');
            } else if (next.includes('padding: var(--kar-space-xl)')) {
              next = next.replaceAll(
                'border-radius: var(--kar-radius)',
                'border-radius: calc(var(--kar-radius-inner) + var(--kar-space-xl))'
              );
            }
          }
          return `style="${next}"`;
        });
    })
    .join('');
}

function wrapCodeBlocks(html) {
  return html.replace(/<pre\b([^>]*)>([\s\S]*?)<\/pre>/g, (_, attrs, inner) => {
    const cleanAttrs = attrs.replace(/\s*style="margin-top:\s*var\(--kar-space-sm\)"/gi, '');
    const plain = inner.replace(/<[^>]+>/g, '').trim();
    const isSingleLine = plain.length > 0 && !plain.includes('\n');
    const cls = isSingleLine ? 'site-code site-code--line' : 'site-code';
    return `<div class="${cls}">\n<pre${cleanAttrs}>${inner}</pre>\n<button type="button" class="site-copy" aria-label="Copy code">Copy</button>\n</div>`;
  });
}

const copyScript = `<script>
document.addEventListener('click', async e => {
  const btn = e.target.closest('.site-copy');
  if (!btn) return;
  const pre = btn.parentElement && btn.parentElement.querySelector('pre');
  if (!pre) return;
  const text = pre.textContent ?? '';
  let ok = false;
  if (navigator.clipboard && navigator.clipboard.writeText) {
    try { await navigator.clipboard.writeText(text); ok = true; } catch {}
  }
  if (!ok) {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.cssText = 'position:fixed;opacity:0;pointer-events:none';
    document.body.appendChild(ta);
    ta.select();
    document.execCommand('copy');
    ta.remove();
  }
  btn.textContent = 'Copied';
  clearTimeout(btn._copyTimer);
  btn._copyTimer = setTimeout(() => { btn.textContent = 'Copy'; }, 2000);
});
</script>`;

function page({ title, pageTitle, desc, headerExtra = '', content, extraScripts = '', current, pager = null, depth, lang = 'ja' }) {
  const up = depth === 0 ? '.' : '..';
  const lib = isDeploy ? (depth === 0 ? '.' : '..') : (depth === 0 ? '..' : '../..');
  const fallbackScript = commandFallbackPages.has(current)
    ? `\n<script src="${up}/command-fallback.js" defer></script>`
    : '';
  const navCurrent = id => (current === id ? ' aria-current="page"' : '');
  const nav = `
<aside class="site-nav">
  <a class="site-logo" href="${up}/index.html">KarUI</a>
  <nav aria-label="Site">
    <div class="site-nav-group site-nav-group--start">
      <h2>Getting started</h2>
      <div class="site-nav-links">
        <a href="${up}/index.html"${navCurrent('index')}>Introduction</a>
        <a href="${up}/theme.html"${navCurrent('theme')}>Theme</a>
        <a href="${up}/elements.html"${navCurrent('elements')}>Elements</a>
        <a href="${up}/compatibility.html"${navCurrent('compatibility')}>Compatibility</a>
        <a href="${lib}/llms.txt">llms.txt</a>
      </div>
    </div>
    <div class="site-nav-group site-nav-group--components">
      <h2>Components</h2>
      <div class="site-nav-links">
        ${comps.map(c => `<a href="${up}/components/${c}.html"${navCurrent(c)}>${escapeHtml(metas[c].title)}</a>`).join('\n        ')}
      </div>
    </div>
  </nav>
</aside>`;

  const arrow = inner => `<svg class="site-pager-icon" width="1em" height="1em" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${inner}</svg>`;
  const pagerHtml = pager
    ? `<nav class="site-pager" aria-label="Component navigation">
      <span>${pager.prev ? `<a href="${up}/components/${pager.prev}.html">${arrow('<path d="m12 19-7-7 7-7"/><path d="M19 12H5"/>')} ${escapeHtml(metas[pager.prev].title)}</a>` : ''}</span>
      <span>${pager.next ? `<a href="${up}/components/${pager.next}.html">${escapeHtml(metas[pager.next].title)} ${arrow('<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>')}</a>` : ''}</span>
    </nav>`
    : '';

  const footer = `<footer class="site-footer">${pagerHtml ? "\n  " + pagerHtml : ""}
  <div class="site-footer-links">
    <a href="${up}/index.html">KarUI</a>
    <a href="${up}/theme.html">Theme</a>
    <a href="${up}/elements.html">Elements</a>
    <a href="${up}/compatibility.html">Compatibility</a>
    <a href="${lib}/llms.txt">llms.txt</a>
    <a href="${lib}/LICENSE">MIT License</a>
  </div>
</footer>`;

  return `<!doctype html>
<html lang="${lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<link rel="icon" href="${up}/favicon.svg" type="image/svg+xml">
<title>${escapeHtml(pageTitle || `${title} — KarUI`)}</title>
<link rel="stylesheet" href="${lib}/dist/karui.full.min.css">
<link rel="stylesheet" href="${lib}/base/preview.css">
<link rel="stylesheet" href="${up}/site.css">${fallbackScript}
</head>
<body class="kar-ui">
<div class="site-layout">
${nav}
<main class="site-main">
<header class="site-header">
  <h1>${escapeHtml(title)}</h1>
  ${desc ? `<p class="site-lead">${formatInline(desc)}</p>` : ''}${headerExtra ? "\n  " + wrapCodeBlocks(headerExtra) : ""}
</header>
${wrapCodeBlocks(content)}
${footer}
</main>
</div>
${copyScript}${extraScripts ? `\n${extraScripts}` : ''}
</body>
</html>
`;
}

// 1. Per-component pages (live examples first, then usage notes and code)
for (let i = 0; i < comps.length; i++) {
  const c = comps[i];
  const m = metas[c];
  const lib = isDeploy ? '..' : '../..';
  const { body: rawBody, scripts } = extractBodyAndScripts(
    readFileSync(join(root, 'components', c, 'preview.html'), 'utf8'),
    lib,
    c
  );
  const body = cleanPreviewMarkup(wrapNonStackedTables(rawBody))
    .replaceAll('../../site/command-fallback.js', '../command-fallback.js');
  const headerExtra = m.className ? `<p class="site-meta"><code>${escapeHtml(m.className)}</code></p>` : '';
  const content = `<div class="site-preview">\n${body}\n</div>`;
  const pager = {
    prev: i > 0 ? comps[i - 1] : null,
    next: i < comps.length - 1 ? comps[i + 1] : null,
  };
  writeFileSync(
    join(outDir, 'components', `${c}.html`),
    page({ title: m.title, desc: m.description, headerExtra, content, extraScripts: scripts, current: c, pager, depth: 1 })
  );
}

// 2. Elements reference page
const elementsBody = `<section class="site-section">
  <p>Every HTML element rendered inside <code>.kar-ui</code> with no classes — except date and time inputs, which sit in the <code>.kar-date-input</code> wrapper so the calendar/clock icon shows in every browser. Borderless surfaces, silver-ratio headings, and a <code>1rem</code> floor on form controls apply automatically.</p>
</section>
<section class="site-section">
  <h2>Sections</h2>
  <div class="kar-table-wrap">
    <table class="el-table">
          <thead><tr><th>Element</th><th>Example</th></tr></thead>
          <tbody>
            <tr><td><code>article</code></td><td><article data-check="article"><p>First paragraph.</p><p>Second paragraph.</p></article></td></tr>
            <tr><td><code>section</code></td><td><section data-check="section"><p>First paragraph.</p><p>Second paragraph.</p></section></td></tr>
            <tr><td><code>aside</code></td><td><aside data-check="aside"><p>First paragraph.</p><p>Second paragraph.</p></aside></td></tr>
            <tr><td><code>nav</code></td><td><nav data-check="nav" aria-label="Example"><a href="#home">Home</a> · <a href="#docs">Docs</a></nav></td></tr>
            <tr><td><code>nav a[aria-current]</code></td><td><nav aria-label="Example current"><a href="#home">Home</a> · <a href="#docs" aria-current="page" data-check="nav a[aria-current]">Docs</a></nav></td></tr>
            <tr><td><code>header</code></td><td><header data-check="header"><p>First paragraph.</p><p>Second paragraph.</p></header></td></tr>
            <tr><td><code>footer</code></td><td><footer data-check="footer"><p>First paragraph.</p><p>Second paragraph.</p></footer></td></tr>
            <tr><td><code>main</code></td><td><main data-check="main"><p>First paragraph.</p><p>Second paragraph.</p></main></td></tr>
            <tr><td><code>search</code></td><td><search data-check="search"><input type="search" placeholder="Search" aria-label="Search" /></search></td></tr>
            <tr><td><code>address</code></td><td><address data-check="address">1 Example Street, London</address></td></tr>
            <tr><td><code>hgroup</code></td><td><hgroup data-check="hgroup"><h3>Heading</h3><p>Subtitle</p></hgroup></td></tr>
            <tr><td><code>h1</code></td><td><h1 data-check="h1">Heading 1</h1></td></tr>
            <tr><td><code>h2</code></td><td><h2 data-check="h2">Heading 2</h2></td></tr>
            <tr><td><code>h3</code></td><td><h3 data-check="h3">Heading 3</h3></td></tr>
            <tr><td><code>h4</code></td><td><h4 data-check="h4">Heading 4</h4></td></tr>
            <tr><td><code>h5</code></td><td><h5 data-check="h5">Heading 5</h5></td></tr>
            <tr><td><code>h6</code></td><td><h6 data-check="h6">Heading 6</h6></td></tr>
          </tbody>
        </table>
  </div>
</section>
        <section class="site-section">
  <h2>Grouping</h2>
  <div class="kar-table-wrap">
    <table class="el-table">
          <thead><tr><th>Element</th><th>Example</th></tr></thead>
          <tbody>
            <tr><td><code>p</code></td><td><p data-check="p">A paragraph of text.</p></td></tr>
            <tr><td><code>div</code></td><td><div data-check="div"><p>First paragraph.</p><p>Second paragraph.</p></div></td></tr>
            <tr><td><code>blockquote</code></td><td><blockquote data-check="blockquote"><p>Less, but better.</p></blockquote></td></tr>
            <tr><td><code>figure</code></td><td><figure data-check="figure"><img src="./favicon.svg" alt="" width="32" height="32" /><figcaption>A caption</figcaption></figure></td></tr>
            <tr><td><code>figcaption</code></td><td><figure><img src="./favicon.svg" alt="" width="32" height="32" /><figcaption data-check="figcaption">A caption</figcaption></figure></td></tr>
            <tr><td><code>hr</code></td><td><hr data-check="hr" /></td></tr>
            <tr><td><code>pre</code></td><td><pre data-check="pre">const x = 1;
console.log(x);</pre></td></tr>
            <tr><td><code>ul</code></td><td><ul data-check="ul"><li>One</li><li>Two</li></ul></td></tr>
            <tr><td><code>ol</code></td><td><ol data-check="ol"><li>One</li><li>Two</li></ol></td></tr>
            <tr><td><code>li</code></td><td><ul><li data-check="li">One</li><li>Two</li></ul></td></tr>
            <tr><td><code>menu</code></td><td><menu data-check="menu"><li>Copy</li><li>Paste</li></menu></td></tr>
            <tr><td><code>dl</code></td><td><dl data-check="dl"><dt>Term</dt><dd>Description</dd></dl></td></tr>
            <tr><td><code>dt</code></td><td><dl><dt data-check="dt">Term</dt><dd>Description</dd></dl></td></tr>
            <tr><td><code>dd</code></td><td><dl><dt>Term</dt><dd data-check="dd">Description</dd></dl></td></tr>
          </tbody>
        </table>
  </div>
</section>
        <section class="site-section">
  <h2>Text</h2>
  <div class="kar-table-wrap">
    <table class="el-table">
          <thead><tr><th>Element</th><th>Example</th></tr></thead>
          <tbody>
            <tr><td><code>a</code></td><td><a href="#link" data-check="a">A link to somewhere</a></td></tr>
            <tr><td><code>em</code></td><td><em data-check="em">Emphasis</em></td></tr>
            <tr><td><code>strong</code></td><td><strong data-check="strong">Strong</strong></td></tr>
            <tr><td><code>small</code></td><td><small data-check="small">Small print</small></td></tr>
            <tr><td><code>s</code></td><td><s data-check="s">£40</s></td></tr>
            <tr><td><code>cite</code></td><td><cite data-check="cite">The Elements of Style</cite></td></tr>
            <tr><td><code>q</code></td><td><q data-check="q">A short quote</q></td></tr>
            <tr><td><code>dfn</code></td><td><dfn data-check="dfn">Definition</dfn></td></tr>
            <tr><td><code>abbr[title]</code></td><td><abbr title="Cascading Style Sheets" data-check="abbr[title]">CSS</abbr></td></tr>
            <tr><td><code>abbr</code></td><td><abbr data-check="abbr">CSS</abbr></td></tr>
            <tr><td><code>ruby</code></td><td><ruby data-check="ruby">漢<rp>(</rp><rt>kan</rt><rp>)</rp></ruby></td></tr>
            <tr><td><code>rt</code></td><td><ruby>漢<rt data-check="rt">kan</rt></ruby></td></tr>
            <tr><td><code>data</code></td><td><data value="42" data-check="data">Forty-two</data></td></tr>
            <tr><td><code>time</code></td><td><time datetime="2026-11-16" data-check="time">16 November</time></td></tr>
            <tr><td><code>code</code></td><td><code data-check="code">let x = 1</code></td></tr>
            <tr><td><code>var</code></td><td><var data-check="var">x</var></td></tr>
            <tr><td><code>samp</code></td><td><samp data-check="samp">File saved.</samp></td></tr>
            <tr><td><code>kbd</code></td><td><kbd data-check="kbd">Ctrl</kbd></td></tr>
            <tr><td><code>sub</code></td><td>H<sub data-check="sub">2</sub>O</td></tr>
            <tr><td><code>sup</code></td><td>mc<sup data-check="sup">2</sup></td></tr>
            <tr><td><code>i</code></td><td><i data-check="i">Italic</i></td></tr>
            <tr><td><code>b</code></td><td><b data-check="b">Bold</b></td></tr>
            <tr><td><code>u</code></td><td><u data-check="u">Underline</u></td></tr>
            <tr><td><code>mark</code></td><td><mark data-check="mark">Highlight</mark></td></tr>
            <tr><td><code>bdi</code></td><td><bdi data-check="bdi">إيان</bdi></td></tr>
            <tr><td><code>bdo</code></td><td><bdo dir="rtl" data-check="bdo">Reversed</bdo></td></tr>
            <tr><td><code>span</code></td><td><span data-check="span">Span</span></td></tr>
            <tr><td><code>br</code></td><td>Line one<br data-check="br" />line two</td></tr>
            <tr><td><code>wbr</code></td><td>Super<wbr data-check="wbr" />califragilistic</td></tr>
            <tr><td><code>ins</code></td><td><ins data-check="ins">Added</ins></td></tr>
            <tr><td><code>del</code></td><td><del data-check="del">Removed</del></td></tr>
          </tbody>
        </table>
  </div>
</section>
        <section class="site-section">
  <h2>Embedded</h2>
  <div class="kar-table-wrap">
    <table class="el-table">
          <thead><tr><th>Element</th><th>Example</th></tr></thead>
          <tbody>
            <tr><td><code>img</code></td><td><img src="./favicon.svg" alt="" width="32" height="32" data-check="img" /></td></tr>
            <tr><td><code>picture</code></td><td><picture data-check="picture"><img src="./favicon.svg" alt="" width="32" height="32" /></picture></td></tr>
            <tr><td><code>svg</code></td><td><svg width="32" height="32" viewBox="0 0 32 32" aria-hidden="true" data-check="svg"><circle cx="16" cy="16" r="12" fill="currentColor" /></svg></td></tr>
            <tr><td><code>canvas</code></td><td><canvas width="64" height="32" data-check="canvas"></canvas></td></tr>
            <tr><td><code>iframe</code></td><td><iframe title="Example" srcdoc="&lt;p style=&quot;font-family:sans-serif&quot;&gt;An iframe&lt;/p&gt;" width="200" height="60" data-check="iframe"></iframe></td></tr>
            <tr><td><code>video</code></td><td><video controls width="200" height="60" data-check="video"><track kind="captions" src="data:text/vtt,WEBVTT" srclang="en" label="English" /></video></td></tr>
            <tr><td><code>audio</code></td><td><audio controls data-check="audio"><track kind="captions" src="data:text/vtt,WEBVTT" srclang="en" label="English" /></audio></td></tr>
            <tr><td><code>embed</code></td><td><embed type="image/svg+xml" src="./favicon.svg" width="32" height="32" data-check="embed" /></td></tr>
            <tr><td><code>object</code></td><td><object type="image/svg+xml" data="./favicon.svg" width="32" height="32" aria-label="Logo" data-check="object"></object></td></tr>
            <tr><td><code>math</code></td><td><math data-check="math"><mi>x</mi><mo>=</mo><mn>2</mn></math></td></tr>
          </tbody>
        </table>
  </div>
</section>
        <section class="site-section">
  <h2>Tables</h2>
  <div class="kar-table-wrap">
    <table class="el-table">
          <thead><tr><th>Element</th><th>Example</th></tr></thead>
          <tbody>
            <tr><td><code>table</code></td><td><table data-check="table"><tr><th>Head</th></tr><tr><td>Cell</td></tr></table></td></tr>
            <tr><td><code>caption</code></td><td><table><caption data-check="caption">Caption</caption><colgroup><col /><col /></colgroup><thead><tr><th>Head</th><th>Head</th></tr></thead><tbody><tr><td>Cell</td><td>Cell</td></tr></tbody><tfoot><tr><td>Foot</td><td>Foot</td></tr></tfoot></table></td></tr>
            <tr><td><code>th</code></td><td><table><caption>Caption</caption><colgroup><col /><col /></colgroup><thead><tr><th data-check="th">Head</th><th>Head</th></tr></thead><tbody><tr><td>Cell</td><td>Cell</td></tr></tbody><tfoot><tr><td>Foot</td><td>Foot</td></tr></tfoot></table></td></tr>
            <tr><td><code>tr</code></td><td><table><caption>Caption</caption><colgroup><col /><col /></colgroup><thead><tr><th>Head</th><th>Head</th></tr></thead><tbody><tr data-check="tr"><td>Cell</td><td>Cell</td></tr></tbody><tfoot><tr><td>Foot</td><td>Foot</td></tr></tfoot></table></td></tr>
            <tr><td><code>td</code></td><td><table><caption>Caption</caption><colgroup><col /><col /></colgroup><thead><tr><th>Head</th><th>Head</th></tr></thead><tbody><tr><td data-check="td">Cell</td><td>Cell</td></tr></tbody><tfoot><tr><td>Foot</td><td>Foot</td></tr></tfoot></table></td></tr>
            <tr><td><code>thead</code></td><td><table><thead data-check="thead"><tr><th>Head</th></tr></thead></table></td></tr>
            <tr><td><code>tbody</code></td><td><table><tbody data-check="tbody"><tr><td>Cell</td></tr></tbody></table></td></tr>
            <tr><td><code>tfoot</code></td><td><table><tfoot data-check="tfoot"><tr><td>Foot</td></tr></tfoot></table></td></tr>
            <tr><td><code>colgroup / col</code></td><td><table><colgroup data-check="colgroup / col"><col /></colgroup><tr><td>Cell</td></tr></table></td></tr>
          </tbody>
        </table>
  </div>
</section>
        <section class="site-section">
  <h2>Forms</h2>
  <div class="kar-table-wrap">
    <table class="el-table">
          <thead><tr><th>Element</th><th>Example</th></tr></thead>
          <tbody>
            <tr><td><code>form</code></td><td><form data-check="form" onsubmit="return false"><label for="el-f1">Name</label><input id="el-f1" /></form></td></tr>
            <tr><td><code>fieldset</code></td><td><fieldset data-check="fieldset"><legend>Legend</legend><p>Inside a fieldset.</p></fieldset></td></tr>
            <tr><td><code>legend</code></td><td><fieldset><legend data-check="legend">Legend</legend><p>Inside a fieldset.</p></fieldset></td></tr>
            <tr><td><code>label</code></td><td><label data-check="label"><input type="checkbox" /> Remember me</label></td></tr>
            <tr><td><code>input (no type)</code></td><td><input aria-label="Text" placeholder="Text" data-check="input (no type)" /></td></tr>
            <tr><td><code>input[type=&quot;text&quot;]</code></td><td><input type="text" aria-label="text" data-check="input[type=&quot;text&quot;]" /></td></tr>
            <tr><td><code>input[type=&quot;email&quot;]</code></td><td><input type="email" aria-label="email" data-check="input[type=&quot;email&quot;]" /></td></tr>
            <tr><td><code>input[type=&quot;password&quot;]</code></td><td><input type="password" aria-label="password" data-check="input[type=&quot;password&quot;]" /></td></tr>
            <tr><td><code>input[type=&quot;number&quot;]</code></td><td><input type="number" aria-label="number" data-check="input[type=&quot;number&quot;]" /></td></tr>
            <tr><td><code>input[type=&quot;search&quot;]</code></td><td><input type="search" aria-label="search" data-check="input[type=&quot;search&quot;]" /></td></tr>
            <tr><td><code>input[type=&quot;tel&quot;]</code></td><td><input type="tel" aria-label="tel" data-check="input[type=&quot;tel&quot;]" /></td></tr>
            <tr><td><code>input[type=&quot;url&quot;]</code></td><td><input type="url" aria-label="url" data-check="input[type=&quot;url&quot;]" /></td></tr>
            <tr><td><code>input[type=&quot;date&quot;]</code></td><td><div class="kar-date-input"><input type="date" aria-label="date" data-check="input[type=&quot;date&quot;]" /></div></td></tr>
            <tr><td><code>input[type=&quot;time&quot;]</code></td><td><div class="kar-date-input"><input type="time" aria-label="time" data-check="input[type=&quot;time&quot;]" /></div></td></tr>
            <tr><td><code>input[type=&quot;datetime-local&quot;]</code></td><td><div class="kar-date-input"><input type="datetime-local" aria-label="datetime-local" data-check="input[type=&quot;datetime-local&quot;]" /></div></td></tr>
            <tr><td><code>input[type=&quot;month&quot;]</code></td><td><div class="kar-date-input"><input type="month" aria-label="month" data-check="input[type=&quot;month&quot;]" /></div></td></tr>
            <tr><td><code>input[type=&quot;week&quot;]</code></td><td><div class="kar-date-input"><input type="week" aria-label="week" data-check="input[type=&quot;week&quot;]" /></div></td></tr>
            <tr><td><code>input[type=&quot;color&quot;]</code></td><td><input type="color" aria-label="color" data-check="input[type=&quot;color&quot;]" /></td></tr>
            <tr><td><code>input[type=&quot;range&quot;]</code></td><td><input type="range" aria-label="range" data-check="input[type=&quot;range&quot;]" /></td></tr>
            <tr><td><code>input[type=&quot;checkbox&quot;]</code></td><td><input type="checkbox" aria-label="checkbox" data-check="input[type=&quot;checkbox&quot;]" /></td></tr>
            <tr><td><code>input[type=&quot;radio&quot;]</code></td><td><input type="radio" aria-label="radio" data-check="input[type=&quot;radio&quot;]" /></td></tr>
            <tr><td><code>input[type=&quot;file&quot;]</code></td><td><input type="file" aria-label="file" data-check="input[type=&quot;file&quot;]" /></td></tr>
            <tr><td><code>input[type=&quot;checkbox&quot;][role=&quot;switch&quot;]</code></td><td><input type="checkbox" role="switch" aria-label="Switch" data-check="input[type=&quot;checkbox&quot;][role=&quot;switch&quot;]" /></td></tr>
            <tr><td><code>input[type=&quot;submit&quot;]</code></td><td><input type="submit" aria-label="submit" value="Submit" data-check="input[type=&quot;submit&quot;]" /></td></tr>
            <tr><td><code>input[type=&quot;reset&quot;]</code></td><td><input type="reset" aria-label="reset" value="Reset" data-check="input[type=&quot;reset&quot;]" /></td></tr>
            <tr><td><code>input[type=&quot;button&quot;]</code></td><td><input type="button" aria-label="button" value="Button" data-check="input[type=&quot;button&quot;]" /></td></tr>
            <tr><td><code>input[type=&quot;image&quot;]</code></td><td><input type="image" src="./favicon.svg" alt="Go" width="24" height="24" data-check="input[type=&quot;image&quot;]" /></td></tr>
            <tr><td><code>button</code></td><td><button type="button" data-check="button">Button</button></td></tr>
            <tr><td><code>select</code></td><td><select aria-label="Select" data-check="select"><option>One</option><option>Two</option></select></td></tr>
            <tr><td><code>select[multiple]</code></td><td><select multiple aria-label="Multiple" data-check="select[multiple]"><option>One</option><option>Two</option></select></td></tr>
            <tr><td><code>optgroup</code></td><td><select aria-label="Grouped"><optgroup label="Group" data-check="optgroup"><option>One</option></optgroup></select></td></tr>
            <tr><td><code>option</code></td><td><select aria-label="Option"><option data-check="option">One</option></select></td></tr>
            <tr><td><code>datalist</code></td><td><input list="el-dl" aria-label="With suggestions" placeholder="Type" /><datalist id="el-dl" data-check="datalist"><option value="One"></option><option value="Two"></option></datalist></td></tr>
            <tr><td><code>textarea</code></td><td><textarea rows="2" aria-label="Textarea" data-check="textarea"></textarea></td></tr>
            <tr><td><code>output</code></td><td><output data-check="output">42</output></td></tr>
            <tr><td><code>progress</code></td><td><progress value="60" max="100" data-check="progress">60%</progress></td></tr>
            <tr><td><code>meter</code></td><td><meter value="0.6" data-check="meter">60%</meter></td></tr>
            <tr><td><code>small after an invalid field</code></td><td><input aria-invalid="true" aria-label="Invalid" value="nope" /><small data-check="small after an invalid field">Error message</small></td></tr>
          </tbody>
        </table>
  </div>
</section>
        <section class="site-section">
  <h2>Interactive</h2>
  <div class="kar-table-wrap">
    <table class="el-table">
          <thead><tr><th>Element</th><th>Example</th></tr></thead>
          <tbody>
            <tr><td><code>details</code></td><td><details data-check="details" open><summary>Summary</summary><p>First paragraph.</p><p>Second paragraph.</p></details></td></tr>
            <tr><td><code>summary</code></td><td><details><summary data-check="summary">Summary</summary><p>Details content.</p></details></td></tr>
            <tr><td><code>dialog</code></td><td><button type="button" commandfor="el-dialog" command="show-modal">Open dialog</button><dialog id="el-dialog" data-check="dialog"><p>A bare dialog.</p><button type="button" commandfor="el-dialog" command="close">Close</button></dialog></td></tr>
            <tr><td><code>[popover]</code></td><td><button type="button" popovertarget="el-popover">Open popover</button><div id="el-popover" popover data-check="[popover]"><p>A bare popover.</p><button type="button" popovertarget="el-popover" popovertargetaction="hide">Close</button></div></td></tr>
            <tr><td><code>[aria-busy=&quot;true&quot;]</code></td><td><div aria-busy="true" data-check="[aria-busy=&quot;true&quot;]">Loading region (hover for the cursor)</div></td></tr>
          </tbody>
        </table>
  </div>
  <p>For Safari before 26.2, use the <a href="./command-fallback.js" download>dialog fallback</a>
    or call <code>showModal()</code> and <code>close()</code> from your own buttons.
    For popovers, use <code>popovertarget</code> and <code>popovertargetaction</code> on browsers with the Popover API.</p>
</section>


    <section class="site-section">
  <h2>Not rendered</h2>
  <p>These don't draw anything on the page, so there's nothing to style: <code>html</code>, <code>head</code>, <code>body</code>,
      <code>title</code>, <code>base</code>, <code>link</code>, <code>meta</code>, <code>style</code>, <code>script</code>,
      <code>noscript</code>, <code>template</code>, <code>slot</code>, <code>source</code>, <code>track</code>, <code>map</code>,
      <code>area</code>, and the hidden input (<code>input[type="hidden"]</code>).</p>
</section>`;

writeFileSync(
  join(outDir, 'elements.html'),
  page({
    title: 'Elements',
    desc: 'Every HTML element inside .kar-ui, and how KarUI styles it.',
    content: elementsBody,
    current: 'elements',
    depth: 0,
  })
);

// 3. Landing page (pitch + copyable install + interactive preview + component index)
const installRoot = isDeploy ? '.' : '..';
const heroExtra = `<pre>&lt;link rel="stylesheet" href="karui.min.css"&gt;
&lt;body class="kar-ui"&gt;</pre>
<div class="site-actions">
  <a class="kar-button kar-button--solid" href="#components">コンポーネント一覧</a>
  <a class="kar-button" href="./theme.html">Theme</a>
  <a class="kar-button kar-button--borderless" href="./elements.html">Elements</a>
</div>`;

const intro = `<section class="site-section">
  <h2>プレビュー</h2>
  <p>サイト自体が KarUI で組まれています。面の段差（0 / 4 / 8 / 12%）と余白の役割（8 / 16 / 32px）だけで構成した操作部品です。</p>
  <div class="site-workbench">
    <div class="site-panel">
      <h3>フォームと操作</h3>
      <div class="site-field">
        <label for="home-name">プロジェクト名</label>
        <input id="home-name" type="text" value="ui.kar.how" placeholder="example.com">
      </div>
      <div class="site-field">
        <label for="home-preset">サーフェス</label>
        <select id="home-preset">
          <option>Borderless (既定)</option>
          <option>Solid</option>
          <option>Subtle</option>
        </select>
      </div>
      <label><input type="checkbox" role="switch" checked> ダークモード対応</label>
      <div class="site-inline">
        <button class="kar-button--solid" type="button">保存</button>
        <button type="button">取消</button>
        <button class="kar-button--borderless" type="button">省略</button>
      </div>
    </div>
    <div class="site-panel">
      <h3>状態と開示</h3>
      <div class="site-inline">
        <span class="kar-tag kar-tag--pill kar-success">Stable</span>
        <span class="kar-tag kar-tag--pill">CSS only</span>
        <span class="kar-badge kar-badge--solid">${comps.length}</span>
      </div>
      <div class="site-inline" role="radiogroup" aria-label="Surface tier">
        <label><input type="radio" name="home-tier" checked> Step 0 (bg)</label>
        <label><input type="radio" name="home-tier"> Step 1 (subtle)</label>
      </div>
      <div class="site-field">
        <label for="home-range">スケール</label>
        <input id="home-range" type="range" min="0" max="100" value="68">
      </div>
      <details class="kar-details--section">
        <summary>設計の要点</summary>
        <p>隣り合う面は常に 1 段だけ変え、枠線の代わりに 8 / 16 / 32px の余白で区切ります。</p>
      </details>
      <div>
        <button type="button" popovertarget="home-popover">ポップオーバーを開く</button>
        <div id="home-popover" popover>
          <p>段 3 の面で浮かびます。影は使いません。</p>
          <button type="button" popovertarget="home-popover" popovertargetaction="hide">閉じる</button>
        </div>
      </div>
    </div>
  </div>
</section>
<section class="site-section">
  <h2>原則</h2>
  <ul>
    <li>文字は白銀比（1 : √2）の階梯。基準 16px から 8 / 11.3 / 16 / 22.6 / 32 / 45.3 / 64px</li>
    <li>角丸は同心円。外側 = 内側 + 間の余白</li>
    <li>ボーダーレス。区切りは面の段差（0 / 4 / 8 / 12%）と余白の役割（8 / 16 / 32px）だけ</li>
    <li>影は使わない。押せるものはピル形、入力欄は角丸、操作部品は丸く</li>
    <li>入力欄は 16px 未満にしない（スマホで拡大させない）</li>
  </ul>
</section>
<section class="site-section">
  <h2>導入</h2>
  <p>v2 では core が既定です。v1 と同じ全 ${comps.length} コンポーネントを使う場合は full を読み込みます。KarUI は CSS のみで使えます。</p>
  <h3>1. パッケージで入れる</h3>
  <p>パッケージ名は <code>@manpuc/karui</code> です。以下の v2 向けの手順は v2 の公開後に使えます。</p>
  <pre>pnpm add @manpuc/karui</pre>
  <p>npm なら <code>npm install @manpuc/karui</code>、bun なら <code>bun add @manpuc/karui</code>、yarn なら <code>yarn add @manpuc/karui</code> です。CSS からはこの1行で読み込めます。</p>
  <pre>@import "@manpuc/karui";</pre>
  <p>full を使う場合は、上の import を次の行に差し替えます。</p>
  <pre>@import "@manpuc/karui/dist/karui.full.min.css";</pre>
  <h3>2. CDN で読み込む</h3>
  <pre>&lt;link rel="stylesheet" href="https://unpkg.com/@manpuc/karui@${version}/dist/karui.min.css"&gt;</pre>
  <p>full を使う場合は、URL のファイル名を <code>karui.full.min.css</code> に差し替えます。</p>
  <h3>3. ファイルを直接置く</h3>
  <p><a href="${installRoot}/dist/karui.min.css" download>karui.min.css</a>（core、gzip -9 で ${sizes.core} bytes）か、
    <a href="${installRoot}/dist/karui.full.min.css" download>karui.full.min.css</a>（full、gzip -9 で ${sizes.full} bytes）をダウンロードして読み込みます。</p>
  <pre>&lt;link rel="stylesheet" href="karui.min.css"&gt;</pre>
  <h3>4. クラスを付ける</h3>
  <p>適用したい範囲の要素に <code>kar-ui</code> クラスを付けます。通常は <code>body</code> で十分です。このクラスの中だけでスタイルが効くので、既存の CSS とは衝突しません。</p>
  <pre>&lt;body class="kar-ui"&gt;</pre>
  <p>配色は既定で OS・ブラウザの設定に追従します。ライト固定は <code>:root { color-scheme: light; }</code>、ダーク固定は <code>:root { color-scheme: dark; }</code> をレイヤー外で指定します。<code>light-dark()</code> 非対応時はライト配色になります。詳しい規則は <a href="${installRoot}/llms.txt">llms.txt</a> にあります。</p>
  <h3>部品ごとに読み込む場合</h3>
  <p>必要な部品だけを使いたい時は、土台の 2 枚に部品の CSS を足します。</p>
  <pre>@import "base/tokens.css";
@import "base/reset.css";
@import "components/button/button.css";</pre>
</section>
<section class="site-section" id="components">
  <h2>コンポーネント (${comps.length})</h2>
  <ul class="site-comp-grid">
    ${comps
      .map(
        c => `<li><a href="./components/${c}.html"><span>${escapeHtml(metas[c].title)}</span>${metas[c].className ? `<span class="site-comp-class">${escapeHtml(metas[c].className)}</span>` : ''}</a></li>`
      )
      .join('\n    ')}
  </ul>
</section>`;

writeFileSync(
  join(outDir, 'index.html'),
  page({
    title: 'KarUI',
    pageTitle: 'KarUI — Minimal CSS Component Library',
    desc: `クラスレスを土台にした軽い CSS コンポーネントライブラリ。白銀比の文字階梯、同心円の角丸、ボーダーレスな面の段差だけで組みます。gzip -9 で core ${sizes.core} bytes、full ${sizes.full} bytes。`,
    headerExtra: heroExtra,
    content: intro,
    current: 'index',
    depth: 0,
  })
);

// 4. Theme playground page
const theme = `<section class="site-section">
  <h2>トークン</h2>
  <p>トークンを動かすと、その場でプレビューと出力 CSS が変わります。面の段差は文字色と背景色から混ぜて作るので、色を変えるだけで段差は保たれます。</p>
  <div class="site-controls">
    <div class="site-control">
      <label for="t-radius">角丸の基準（--kar-radius-inner）</label>
      <div class="site-control-row">
        <input type="range" id="t-radius" min="0" max="16" value="8">
        <span id="t-radius-v">8px</span>
      </div>
    </div>
    <div class="site-control">
      <label for="t-fg">文字色</label>
      <input type="color" id="t-fg" value="#000000">
    </div>
    <div class="site-control">
      <label for="t-bg">背景色</label>
      <input type="color" id="t-bg" value="#ffffff">
    </div>
    <div class="site-control">
      <label for="t-scheme">プレビューの配色</label>
      <select id="t-scheme">
        <option value="system">システム設定（既定）</option>
        <option value="light">ライト固定</option>
        <option value="dark">ダーク固定</option>
      </select>
    </div>
  </div>
  <p>色を変更すると、指定した文字色と背景色の組み合わせが両方の配色で使われます。</p>
</section>
<section class="site-section">
  <h2>プレビュー</h2>
  <div id="pg" class="kar-ui site-playground">
    <div class="kar-card">
      <div class="kar-card__header">カード</div>
      <div class="kar-card__body">
        <label for="pg-input">入力欄</label>
        <input id="pg-input" type="text" placeholder="16px を保ちます">
        <div class="site-inline">
          <button class="kar-button--solid" type="button">保存</button>
          <button type="button">取消</button>
        </div>
      </div>
    </div>
    <table>
      <thead><tr><th>Name</th><th>Status</th></tr></thead>
      <tbody><tr><td>Ada</td><td>Online</td></tr><tr><td>Grace</td><td>Away</td></tr></tbody>
    </table>
  </div>
</section>
<section class="site-section">
  <h2>出力</h2>
  <pre id="t-out"></pre>
</section>
<script>
  const pg = document.getElementById('pg');
  const out = document.getElementById('t-out');
  const radius = document.getElementById('t-radius');
  const radiusValue = document.getElementById('t-radius-v');
  const foreground = document.getElementById('t-fg');
  const background = document.getElementById('t-bg');
  const scheme = document.getElementById('t-scheme');

  function render() {
    const radiusPx = radius.value + 'px';
    const customColors = foreground.value !== foreground.defaultValue
      || background.value !== background.defaultValue;
    pg.style.setProperty('--kar-radius-inner', radiusPx);
    pg.dataset.scheme = scheme.value;
    radiusValue.textContent = radiusPx;

    const lines = ['  --kar-radius-inner: ' + radiusPx + ';'];
    for (const [token, value] of [
      ['--kar-color-fg', foreground.value],
      ['--kar-color-bg', background.value],
    ]) {
      if (customColors) {
        pg.style.setProperty(token, value);
        lines.push('  ' + token + ': ' + value + ';');
      } else {
        pg.style.removeProperty(token);
      }
    }
    if (scheme.value !== 'system') lines.push('  color-scheme: ' + scheme.value + ';');
    out.textContent = ':root {\\n' + lines.join('\\n') + '\\n}';
  }

  for (const control of [radius, foreground, background]) control.addEventListener('input', render);
  scheme.addEventListener('change', render);
  render();
</script>`;

writeFileSync(
  join(outDir, 'theme.html'),
  page({ title: 'Theme', desc: 'Token playground.', content: theme, current: 'theme', depth: 0 })
);

// The repository and site use the same feature and integration tables.
const compatibilityDoc = readFileSync(join(root, 'COMPATIBILITY.md'), 'utf8');
const compatibilityTables = compatibilityDoc.match(/<table>[\s\S]*?<\/table>/g);
if (compatibilityTables?.length !== 2) throw new Error('Expected browser and framework compatibility tables.');
const [browsers, frameworks] = compatibilityTables;
const compatibility = `<section class="site-section">
  <h2 id="compat-browsers">Browsers</h2>
  <p>Versions are the first stable release with each feature. The compiled bundles flatten CSS nesting.</p>
  <div class="kar-table-wrap site-compat-table" role="region" aria-labelledby="compat-browsers" tabindex="0">${browsers}</div>
</section>
<section class="site-section">
  <h2 id="compat-frameworks">Frameworks</h2>
  <p>Load the CSS globally in the bundler, then add <code>.kar-ui</code> to a wrapper or the body. Use <code>className</code> in React JSX. Keep portalled markup inside the wrapper or use explicit component classes.</p>
  <div class="kar-table-wrap site-compat-table" role="region" aria-labelledby="compat-frameworks" tabindex="0">${frameworks}</div>
  <p>Bundlers can also resolve a CSS import in the global stylesheet.</p>
  <pre><code>@import "@manpuc/karui/dist/karui.min.css";</code></pre>
  <p>For plain HTML, use a pinned published stylesheet URL in the document head. This example loads the 2.0.0 release.</p>
  <pre><code>&lt;link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@manpuc/karui@2.0.0/dist/karui.min.css"&gt;</code></pre>
  <p>Unlayered app CSS takes precedence over KarUI's normal declarations. For layered resets and utilities, put <code>@layer reset, kar-ui, utilities;</code> before the first import. For SSR, render the scope and any fixed-theme attribute in the initial HTML.</p>
  <p><a href="https://github.com/manpuc/ui.kar.how/blob/main/COMPATIBILITY.md">Browser release notes and integration details</a></p>
</section>`;
writeFileSync(
  join(outDir, 'compatibility.html'),
  page({ title: 'Compatibility', desc: 'Browser features and framework setup.', content: compatibility, current: 'compatibility', depth: 0, lang: 'en' })
);

// Refresh deploy/ static assets when --deploy is passed
if (isDeploy) {
  copyFileSync(join(root, 'site', 'site.css'), join(outDir, 'site.css'));
  copyFileSync(join(root, 'site', 'favicon.svg'), join(outDir, 'favicon.svg'));
  copyFileSync(join(root, 'index.css'), join(outDir, 'index.css'));
  copyFileSync(join(root, 'core.css'), join(outDir, 'core.css'));
  copyFileSync(join(root, 'site', 'command-fallback.js'), join(outDir, 'command-fallback.js'));
  copyFileSync(join(root, 'llms.txt'), join(outDir, 'llms.txt'));
  copyFileSync(join(root, 'LICENSE'), join(outDir, 'LICENSE'));

  mkdirSync(join(outDir, 'base'), { recursive: true });
  for (const f of readdirSync(join(root, 'base'))) {
    if (f.endsWith('.css')) copyFileSync(join(root, 'base', f), join(outDir, 'base', f));
  }

  mkdirSync(join(outDir, 'dist'), { recursive: true });
  if (existsSync(join(root, 'dist'))) {
    for (const f of readdirSync(join(root, 'dist'))) {
      copyFileSync(join(root, 'dist', f), join(outDir, 'dist', f));
    }
  }

  for (const c of comps) {
    mkdirSync(join(outDir, 'components', c), { recursive: true });
    copyFileSync(join(root, 'components', c, `${c}.css`), join(outDir, 'components', c, `${c}.css`));
    const jsFile = join(root, 'components', c, `${c}.js`);
    if (existsSync(jsFile)) {
      copyFileSync(jsFile, join(outDir, 'components', c, `${c}.js`));
    }
  }
}

console.log(`built ${comps.length} component pages + index/theme/elements/compatibility -> ${isDeploy ? 'deploy' : 'site'}/`);
