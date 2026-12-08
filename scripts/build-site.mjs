// KarUI component site generator — static HTML, no framework.
// Reads components/*/preview.html + config.js and emits site/.
import { readFileSync, writeFileSync, mkdirSync, readdirSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const siteDir = join(root, 'site');
mkdirSync(join(siteDir, 'components'), { recursive: true });

const comps = readdirSync(join(root, 'components'), { withFileTypes: true })
  .filter(d => d.isDirectory() && existsSync(join(root, 'components', d.name, 'preview.html')))
  .map(d => d.name)
  .sort();

function meta(name) {
  const src = readFileSync(join(root, 'components', name, 'config.js'), 'utf8');
  const get = k => (src.match(new RegExp(`${k}:\\s*"([^"]*)"`)) || [])[1] || '';
  return { title: get('title') || name, className: get('className'), description: get('description') };
}

function bodyOf(html) {
  const m = html.match(/<body[^>]*>([\s\S]*)<\/body>/);
  return (m ? m[1] : '').replace(/<script[\s\S]*?<\/script>/g, '').trim();
}

// depth 0 = site/*.html, depth 1 = site/components/*.html
function page({ title, desc, content, depth }) {
  const up = depth === 0 ? '.' : '..';       // to site root
  const lib = depth === 0 ? '..' : '../..';  // to project root
  const nav = `
<aside class="site-nav">
  <a class="site-logo" href="${up}/index.html">KarUI</a>
  <nav>
    <a href="${up}/index.html">Introduction</a>
    <a href="${up}/theme.html">Theme</a>
    <a href="${up}/elements.html">Elements</a>
    <h2>Components</h2>
    ${comps.map(c => `<a href="${up}/components/${c}.html">${meta(c).title}</a>`).join('\n    ')}
  </nav>
</aside>`;
  return `<!doctype html>
<html lang="ja">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title} — KarUI</title>
<link rel="stylesheet" href="${lib}/index.css">
<link rel="stylesheet" href="${lib}/base/preview.css">
<link rel="stylesheet" href="${up}/site.css">
</head>
<body class="kar-ui">
<div class="site-layout">
${nav}
<main class="site-main">
<h1>${title}</h1>
${desc ? `<p class="site-lead">${desc}</p>` : ''}
${content}
</main>
</div>
</body>
</html>
`;
}

for (const c of comps) {
  const m = meta(c);
  const body = bodyOf(readFileSync(join(root, 'components', c, 'preview.html'), 'utf8'));
  const content = `${m.className ? `<p><code>${m.className}</code></p>` : ''}\n<div class="site-preview">\n${body}\n</div>`;
  writeFileSync(join(siteDir, 'components', `${c}.html`), page({ title: m.title, desc: m.description, content, depth: 1 }));
}

{
  const src = readFileSync(join(root, 'upstream', 'pages', 'elements.html'), 'utf8')
    .replaceAll('mdst-', 'kar-').replaceAll('mdst', 'kar')
    .replaceAll('src="/favicon.svg"', 'src="./favicon.svg"');
  writeFileSync(join(siteDir, 'elements.html'), page({ title: 'Elements', desc: 'Every HTML element inside .kar-ui, and how KarUI styles it.', content: bodyOf(src), depth: 0 }));
}

const intro = `
<p>KarUI は、クラスレスを土台にした軽い CSS コンポーネントライブラリです。JavaScript なし、全部入りでも gzip 約11KB です。</p>
<h2>原則</h2>
<ul>
  <li>文字は白銀比（1 : √2）の階梯。基準 16px から 8 / 11.3 / 16 / 22.6 / 32 / 45.3 / 64px</li>
  <li>角丸は同心円。外側 = 内側 + 間の余白</li>
  <li>ボーダーレス。区切りは面の段差（0 / 4 / 8 / 12%）と余白の役割（8 / 16 / 32px）だけ</li>
  <li>影は使わない。押せるものはピル形、入力欄は角丸、操作部品は丸く</li>
  <li>入力欄は 16px 未満にしない（スマホで拡大させない）</li>
</ul>
<h2>導入</h2>
<pre>&lt;link rel="stylesheet" href="karui.min.css"&gt;
&lt;body class="kar-ui"&gt;</pre>
<p>詳しい規則は <code>llms.txt</code> にあります。AI エージェントはそれだけで正しく書けます。</p>
<h2>コンポーネント</h2>
<p>${comps.map(c => `<a href="./components/${c}.html">${meta(c).title}</a>`).join(' / ')}</p>
`;
writeFileSync(join(siteDir, 'index.html'), page({ title: 'KarUI', desc: 'A minimal, themeable CSS component library — silver-ratio type, concentric radii, borderless surfaces.', content: intro, depth: 0 }));

const theme = `
<p>トークンを動かすと、その場でプレビューと出力 CSS が変わります。面の段差は文字色と背景色から混ぜて作るので、色を変えるだけで段差は保たれます。</p>
<div>
  <label>角丸の基準（--kar-radius-inner） <input type="range" id="t-radius" min="0" max="16" value="8"> <span id="t-radius-v">8px</span></label>
  <label>文字色 <input type="color" id="t-fg" value="#000000"></label>
  <label>背景色 <input type="color" id="t-bg" value="#ffffff"></label>
  <label>ダーク <input type="checkbox" id="t-dark" role="switch"></label>
</div>
<div id="pg" class="kar-ui" style="padding: 1rem;">
  <h3>プレビュー</h3>
  <div class="kar-card">
    <div class="kar-card__header">カード</div>
    <div class="kar-card__body">
      <label>入力欄</label>
      <input type="text" placeholder="16px を保ちます">
      <button class="kar-button--solid" type="button">保存</button>
      <button type="button">取消</button>
    </div>
  </div>
  <table>
    <thead><tr><th>Name</th><th>Status</th></tr></thead>
    <tbody><tr><td>Ada</td><td>Online</td></tr><tr><td>Grace</td><td>Away</td></tr></tbody>
  </table>
</div>
<h2>出力</h2>
<pre id="t-out"></pre>
<script>
  const pg = document.getElementById('pg');
  const out = document.getElementById('t-out');
  const state = { radius: 8, fg: '#000000', bg: '#ffffff', dark: false };
  function render() {
    pg.style.setProperty('--kar-radius-inner', state.radius + 'px');
    pg.style.setProperty('--kar-radius', state.radius + 'px');
    pg.style.setProperty('--kar-color-fg', state.fg);
    pg.style.setProperty('--kar-color-bg', state.bg);
    pg.style.colorScheme = state.dark ? 'dark' : 'light';
    out.textContent = ':root {\\n  --kar-radius-inner: ' + state.radius + 'px;\\n  --kar-color-fg: ' + state.fg + ';\\n  --kar-color-bg: ' + state.bg + ';\\n' + (state.dark ? '  color-scheme: light dark;\\n' : '') + '}';
    document.getElementById('t-radius-v').textContent = state.radius + 'px';
  }
  document.getElementById('t-radius').addEventListener('input', e => { state.radius = e.target.value; render(); });
  document.getElementById('t-fg').addEventListener('input', e => { state.fg = e.target.value; render(); });
  document.getElementById('t-bg').addEventListener('input', e => { state.bg = e.target.value; render(); });
  document.getElementById('t-dark').addEventListener('change', e => { state.dark = e.target.checked; render(); });
  render();
</script>
`;
writeFileSync(join(siteDir, 'theme.html'), page({ title: 'Theme', desc: 'Token playground.', content: theme, depth: 0 }));

console.log(`built ${comps.length} component pages + index/theme/elements`);
