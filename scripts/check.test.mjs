import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { bundleSizes } from './css-sizes.mjs';

const rootUrl = new URL('../', import.meta.url);
const root = fileURLToPath(rootUrl);
const read = rel => readFileSync(join(root, rel), 'utf8');
const sha256 = rel => createHash('sha256').update(readFileSync(join(root, rel))).digest('hex');
const stripComments = css => css.replace(/\/\*[\s\S]*?\*\//g, '');

const compDirs = readdirSync(join(root, 'components'), { withFileTypes: true })
  .filter(d => d.isDirectory())
  .map(d => d.name)
  .sort();

const libraryCssFiles = [
  'base/tokens.css',
  'base/reset.css',
  ...compDirs.map(c => `components/${c}/${c}.css`),
];

function extractImports(css) {
  return [...css.matchAll(/@import\s+"\.\/components\/([^/]+)\/([^"]+)";/g)].map(m => m[1]);
}

function extractBlock(css, marker) {
  const start = css.indexOf(marker);
  assert.notEqual(start, -1, `Missing block: ${marker}`);
  const open = css.indexOf('{', start);
  assert.notEqual(open, -1, `Missing opening brace for: ${marker}`);
  let depth = 0;
  for (let i = open; i < css.length; i++) {
    if (css[i] === '{') depth++;
    else if (css[i] === '}') {
      depth--;
      if (depth === 0) return css.slice(open + 1, i);
    }
  }
  assert.fail(`Unclosed block: ${marker}`);
}

function extractBlocks(css, marker) {
  const blocks = [];
  let from = 0;
  while (true) {
    const start = css.indexOf(marker, from);
    if (start === -1) break;
    const open = css.indexOf('{', start);
    assert.notEqual(open, -1, `Missing opening brace for: ${marker}`);
    let depth = 0;
    let closed = false;
    for (let i = open; i < css.length; i++) {
      if (css[i] === '{') depth++;
      else if (css[i] === '}') {
        depth--;
        if (depth === 0) {
          blocks.push(css.slice(open + 1, i));
          from = i + 1;
          closed = true;
          break;
        }
      }
    }
    if (!closed) assert.fail(`Unclosed block: ${marker}`);
  }
  assert.ok(blocks.length > 0, `Missing block: ${marker}`);
  return blocks.join('\n');
}

function parseHex(hex) {
  let h = hex.trim().replace('#', '');
  if (h.length === 3) h = h.split('').map(c => c + c).join('');
  assert.match(h, /^[0-9a-fA-F]{6}$/, `Invalid hex color: ${hex}`);
  return [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16));
}

function mixRgb(fg, bg, ratio) {
  return fg.map((c, i) => Math.round(c * ratio + bg[i] * (1 - ratio)));
}

function luminance(rgb) {
  const [r, g, b] = rgb.map(v => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrastRatio(a, b) {
  const l1 = luminance(a);
  const l2 = luminance(b);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}

test('bundle sizes stay within budget and match README.md / llms.txt', () => {
  const coreBudget = 10_000;
  const sizes = bundleSizes(rootUrl);
  assert.ok(
    sizes.core <= coreBudget,
    `karui.min.css is ${sizes.core} bytes (gzip -9), exceeding ${coreBudget}-byte budget`
  );
  const expected = `Core: ${sizes.core} bytes · Full: ${sizes.full} bytes (gzip -9).`;
  const marker = /<!-- bundle-sizes -->\n([^\n]+)\n<!-- \/bundle-sizes -->/;
  for (const doc of ['README.md', 'llms.txt']) {
    const match = read(doc).match(marker);
    assert.ok(match, `Missing bundle-sizes marker in ${doc}`);
    assert.equal(match[1], expected, `Bundle size mismatch in ${doc}`);
  }
});

test('entry points, component files, and cascade layers are consistent', () => {
  for (const c of compDirs) {
    for (const file of [`${c}.css`, 'config.js', 'preview.html']) {
      assert.ok(existsSync(join(root, 'components', c, file)), `Missing components/${c}/${file}`);
    }
    const css = read(`components/${c}/${c}.css`);
    assert.ok(css.includes('@layer kar-ui.components'), `components/${c}/${c}.css missing @layer kar-ui.components`);
  }

  for (const base of ['base/tokens.css', 'base/reset.css']) {
    assert.ok(read(base).includes('@layer kar-ui.base'), `${base} missing @layer kar-ui.base`);
  }

  const indexImports = extractImports(read('index.css'));
  const coreImports = extractImports(read('core.css'));

  assert.deepEqual([...indexImports].sort(), compDirs, 'index.css must import every component exactly once');
  for (const c of coreImports) {
    assert.ok(compDirs.includes(c), `core.css imports nonexistent component: ${c}`);
  }

  const fullOnly = compDirs.filter(c => !coreImports.includes(c)).sort();
  const readme = read('README.md');
  const fullMatch = readme.match(/Full includes ([\s\S]*?) in addition to core\./);
  assert.ok(fullMatch, 'README.md missing "Full includes ... in addition to core." sentence');
  const readmeFullOnly = fullMatch[1]
    .replace(/\band\b/g, '')
    .split(',')
    .map(s => s.trim().toLowerCase().replace(/\s+/g, '-'))
    .filter(Boolean)
    .sort();
  assert.deepEqual(readmeFullOnly, fullOnly, 'README.md full-only component list must match index.css - core.css');
});

test('package.json metadata, files, exports, and license are consistent', () => {
  const pkg = JSON.parse(read('package.json'));
  assert.equal(pkg.main, 'dist/karui.min.css');
  assert.equal(pkg.style, 'dist/karui.min.css');
  assert.ok(existsSync(join(root, pkg.main)), `Missing main entry: ${pkg.main}`);

  assert.ok(Array.isArray(pkg.files), 'package.json files must be an array');
  assert.ok(!pkg.files.includes('base'), 'package.json files must not include whole base/ directory');
  assert.ok(!pkg.files.includes('base/preview.css'), 'package.json files must not include base/preview.css');
  assert.ok(pkg.files.includes('base/tokens.css'), 'package.json files must include base/tokens.css');
  assert.ok(pkg.files.includes('base/reset.css'), 'package.json files must include base/reset.css');
  for (const entry of pkg.files) {
    if (!entry.includes('*')) {
      assert.ok(existsSync(join(root, entry)), `package.json files entry does not exist: ${entry}`);
    }
  }

  const requiredExports = [
    '.',
    './dist/*',
    './core.css',
    './index.css',
    './base/tokens.css',
    './base/reset.css',
    './components/*.css',
    './llms.txt',
    './package.json',
  ];
  assert.ok(pkg.exports && typeof pkg.exports === 'object', 'package.json exports must be defined');
  for (const key of requiredExports) {
    assert.ok(key in pkg.exports, `package.json exports missing key: ${key}`);
    const target = pkg.exports[key];
    const values = typeof target === 'string' ? [target] : Object.values(target);
    for (const val of values) {
      if (!val.includes('*')) {
        assert.ok(existsSync(join(root, val)), `package.json export target missing for ${key}: ${val}`);
      }
    }
  }

  assert.equal(pkg.license, 'MIT');
  assert.match(read('LICENSE'), /\bMIT License\b/);
  assert.match(read('README.md'), /\bMIT\b/);
  assert.match(read('llms.txt'), /\bMIT\b/);
});

test('deploy/ artifacts match sources and dist/ preserves Firefox date-input fix', () => {
  const pairs = [
    ['index.css', 'deploy/index.css'],
    ['core.css', 'deploy/core.css'],
    ['llms.txt', 'deploy/llms.txt'],
    ['LICENSE', 'deploy/LICENSE'],
    ['site/site.css', 'deploy/site.css'],
    ['site/favicon.svg', 'deploy/favicon.svg'],
    ['site/command-fallback.js', 'deploy/command-fallback.js'],
  ];
  for (const f of readdirSync(join(root, 'dist'))) {
    pairs.push([`dist/${f}`, `deploy/dist/${f}`]);
  }
  for (const f of readdirSync(join(root, 'base'))) {
    if (f.endsWith('.css')) pairs.push([`base/${f}`, `deploy/base/${f}`]);
  }
  for (const c of compDirs) {
    pairs.push([`components/${c}/${c}.css`, `deploy/components/${c}/${c}.css`]);
    if (existsSync(join(root, 'components', c, `${c}.js`))) {
      pairs.push([`components/${c}/${c}.js`, `deploy/components/${c}/${c}.js`]);
    }
  }
  for (const [src, dst] of pairs) {
    assert.ok(existsSync(join(root, dst)), `Missing deploy file: ${dst}`);
    assert.equal(sha256(src), sha256(dst), `deploy mismatch: ${src} vs ${dst}`);
  }

  for (const bundle of ['dist/karui.full.css', 'dist/karui.full.min.css']) {
    const css = read(bundle);
    assert.match(css, /@supports\s+selector\(::-moz-progress-bar\)/, `${bundle} missing Firefox @supports guard`);
    assert.match(css, /content:\s*none/, `${bundle} missing content: none for Firefox date-input`);
  }
});

test('color tokens meet WCAG AA (>= 4.5:1) contrast across light and dark surfaces', () => {
  const tokensCss = read('base/tokens.css');
  const lightDarkBlock = extractBlock(tokensCss, '@supports (color: light-dark(#000, #fff))');

  const tokenNames = ['fg', 'bg', 'muted', 'danger', 'warning', 'success'];
  const light = {};
  const dark = {};
  for (const name of tokenNames) {
    const m = lightDarkBlock.match(new RegExp(`--kar-color-${name}:\\s*light-dark\\((#[0-9a-fA-F]{3,6}),\\s*(#[0-9a-fA-F]{3,6})\\)`));
    assert.ok(m, `Could not parse light-dark() for --kar-color-${name}`);
    light[name] = parseHex(m[1]);
    dark[name] = parseHex(m[2]);
  }

  const parseStepMix = stepName => {
    const m = lightDarkBlock.match(new RegExp(`--kar-color-${stepName}:\\s*light-dark\\(([\\s\\S]*?)\\);`));
    assert.ok(m, `Could not parse mix percentages for --kar-color-${stepName}`);
    const pcts = [...m[1].matchAll(/(\d+(?:\.\d+)?)%/g)].map(x => Number(x[1]) / 100);
    assert.equal(pcts.length, 2, `Expected 2 mix percentages for --kar-color-${stepName}`);
    return pcts;
  };

  const subtleMix = parseStepMix('subtle');
  const fillMix = parseStepMix('fill');
  const strongMix = parseStepMix('fill-strong');

  const modes = [
    { name: 'light', colors: light, steps: [subtleMix[0], fillMix[0], strongMix[0]] },
    { name: 'dark', colors: dark, steps: [subtleMix[1], fillMix[1], strongMix[1]] },
  ];

  for (const { name, colors, steps } of modes) {
    const surfaces = {
      bg: colors.bg,
      subtle: mixRgb(colors.fg, colors.bg, steps[0]),
      fill: mixRgb(colors.fg, colors.bg, steps[1]),
      strong: mixRgb(colors.fg, colors.bg, steps[2]),
    };

    for (const textName of ['fg', 'muted', 'danger', 'warning', 'success']) {
      for (const [surfName, surfRgb] of Object.entries(surfaces)) {
        const ratio = contrastRatio(colors[textName], surfRgb);
        assert.ok(
          ratio >= 4.5,
          `${name}: ${textName} on ${surfName} contrast ${ratio.toFixed(2)}:1 < 4.5:1`
        );
      }

      const solidRatio = contrastRatio(colors.bg, colors[textName]);
      assert.ok(
        solidRatio >= 4.5,
        `${name}: solid bg on ${textName} contrast ${solidRatio.toFixed(2)}:1 < 4.5:1`
      );

      if (textName !== 'fg') {
        const tint6 = mixRgb(colors[textName], colors.bg, 0.06);
        assert.ok(
          contrastRatio(colors[textName], tint6) >= 4.5,
          `${name}: ${textName} on 6% tint < 4.5:1`
        );
        assert.ok(
          contrastRatio(colors.fg, tint6) >= 4.5,
          `${name}: fg on ${textName} 6% tint < 4.5:1`
        );
      }
    }

    for (const tintName of ['danger', 'success']) {
      const tint12 = mixRgb(colors[tintName], colors.bg, 0.12);
      assert.ok(
        contrastRatio(colors.fg, tint12) >= 4.5,
        `${name}: fg on ${tintName} 12% tint < 4.5:1`
      );
    }
  }
});

test('a11y and CSS quality static guards pass', () => {
  // 1. Components that zero out outline must restore it in forced-colors mode
  for (const c of compDirs) {
    const rel = `components/${c}/${c}.css`;
    const css = stripComments(read(rel));
    if (/outline\s*:\s*(0|none)\b/.test(css)) {
      const fc = extractBlocks(css, '@media (forced-colors: active)');
      assert.match(fc, /:focus-visible[\s\S]*outline\s*:/, `${rel} removes outline without forced-colors :focus-visible restoration`);
      if (c === 'input' || c === 'file-input') {
        assert.match(fc, /\.kar-input--borderless/, `${rel} forced-colors block must cover .kar-input--borderless`);
      }
    }
  }

  // 2. Radio card forced-colors :focus-visible rule must come after :checked
  const radioFc = extractBlock(stripComments(read('components/radio/radio.css')), '@media (forced-colors: active)');
  const checkedPos = radioFc.indexOf(':has(input[type="radio"]:checked)');
  const focusPos = radioFc.indexOf(':has(input[type="radio"]:focus-visible)');
  assert.ok(checkedPos !== -1 && focusPos > checkedPos, 'radio.css forced-colors :focus-visible must appear after :checked');

  // 3. Tabs forced-colors active :focus-visible must appear after normal active :focus-visible in dist/karui.css
  const coreBundle = read('dist/karui.css');
  const normalTabsFocus = coreBundle.search(/\.kar-tabs:where\(:not\(\.kar-tabs--pills,\s*\.kar-tabs--vertical\)\)\s+\.kar-tabs__tab\[data-state="?active"?\]:focus-visible/);
  const fcTabsFocus = coreBundle.search(/\.kar-tabs\s+\.kar-tabs__tab\[data-state="?active"?\]:focus-visible/);
  assert.ok(normalTabsFocus !== -1 && fcTabsFocus > normalTabsFocus, 'dist/karui.css tabs forced-colors focus must follow normal rule');

  // 4. Reduced motion zeroes all transition tokens and covers non-loading animations
  const rmBlock = extractBlock(read('base/tokens.css'), '@media (prefers-reduced-motion: reduce)');
  for (const tok of ['--kar-transition-fast', '--kar-transition', '--kar-transition-slow']) {
    assert.match(rmBlock, new RegExp(`${tok}:\\s*0s`), `tokens.css reduced-motion must zero ${tok}`);
  }
  const allowedUnreducedAnimations = new Set(['spinner', 'skeleton']);
  for (const c of compDirs) {
    const css = stripComments(read(`components/${c}/${c}.css`));
    if (/animation(?:-name)?\s*:|@keyframes/.test(css)) {
      const hasRm = css.includes('prefers-reduced-motion');
      assert.ok(hasRm || allowedUnreducedAnimations.has(c), `components/${c}/${c}.css has animation without prefers-reduced-motion`);
    }
  }

  // 5. Skeleton fallback uses longhand properties to avoid IACVT background shorthand failure
  const skeletonCss = read('components/skeleton/skeleton.css');
  assert.match(skeletonCss, /background-color:\s*var\(--kar-color-subtle\)/);
  assert.match(skeletonCss, /background-image:\s*linear-gradient\(/);

  // 6. RTL: disallow physical horizontal properties in component CSS
  const physicalRe = /(?:margin|padding|border|inset)-(?:left|right)\s*:|^\s*(?:left|right)\s*:|text-align\s*:\s*(?:left|right)|border-(?:top|bottom)-(?:left|right)-radius/;
  for (const c of compDirs) {
    const rel = `components/${c}/${c}.css`;
    const lines = stripComments(read(rel)).split('\n');
    lines.forEach((line, idx) => {
      assert.ok(!physicalRe.test(line), `Physical horizontal property in ${rel}:${idx + 1}: ${line.trim()}`);
    });
  }

  // 7. iOS zoom guard: coarse pointer rule and >= 1rem floor on form controls
  const inputCss = stripComments(read('components/input/input.css'));
  assert.match(inputCss, /@media\s*\(pointer:\s*coarse\)[\s\S]*font-size:\s*max\(1rem,\s*1em\)/);
  for (const rel of [
    'components/input/input.css',
    'components/dropdown/dropdown.css',
    'components/file-input/file-input.css',
    'components/date-input/date-input.css',
    'components/password-input/password-input.css',
  ]) {
    const css = stripComments(read(rel));
    for (const m of css.matchAll(/font-size\s*:\s*([0-9.]+)(rem|px)\b/g)) {
      const px = m[2] === 'rem' ? Number(m[1]) * 16 : Number(m[1]);
      assert.ok(px >= 16, `${rel} sets form control font-size below 1rem: ${m[0]}`);
    }
  }

  // 8. Undefined custom property references without fallback: only intentional --kar-button-tone
  const defined = new Set();
  const undefNoFallback = new Set();
  for (const rel of libraryCssFiles) {
    const css = stripComments(read(rel));
    for (const m of css.matchAll(/(--[a-zA-Z0-9_-]+)\s*:/g)) defined.add(m[1]);
  }
  for (const rel of libraryCssFiles) {
    const css = stripComments(read(rel));
    for (const m of css.matchAll(/var\(\s*(--[a-zA-Z0-9_-]+)\s*([,)])/g)) {
      if (!defined.has(m[1]) && m[2] === ')') undefNoFallback.add(`${rel}: ${m[1]}`);
    }
  }
  assert.deepEqual([...undefNoFallback], ['components/button/button.css: --kar-button-tone']);
});
