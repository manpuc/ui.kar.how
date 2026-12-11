import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';
import { gzipSize } from './css-sizes.mjs';

const root = new URL('../', import.meta.url);
const coreBudget = 10_000;
const bundles = [
  { name: 'karui', entry: 'core.css' },
  { name: 'karui.full', entry: 'index.css' },
];

const outputs = await Promise.all(bundles.flatMap(({ name, entry }) =>
  [false, true].map(async minify => {
    const outfile = `dist/${name}${minify ? '.min' : ''}.css`;
    const { outputFiles: [file] } = await build({
      absWorkingDir: fileURLToPath(root),
      entryPoints: [entry],
      outfile,
      bundle: true,
      // Lower nesting for browsers that gained layers before nesting.
      supported: { nesting: false },
      minify,
      write: false,
    });
    return { outfile, contents: file.contents, minify, name };
  })
));

const sizes = Object.fromEntries(outputs.filter(file => file.minify)
  .map(({ name, contents }) => [name, gzipSize(contents)]));
if (sizes.karui > coreBudget) {
  throw new Error(`karui.min.css is ${sizes.karui} bytes (gzip -9), exceeding the ${coreBudget}-byte core budget.`);
}

mkdirSync(new URL('dist/', root), { recursive: true });
for (const { outfile, contents } of outputs) {
  writeFileSync(new URL(outfile, root), contents);
}

const sizeLine = `Core: ${sizes.karui} bytes · Full: ${sizes['karui.full']} bytes (gzip -9).`;
for (const name of ['README.md', 'llms.txt']) {
  const file = new URL(name, root);
  const doc = readFileSync(file, 'utf8');
  const marker = /(?<=<!-- bundle-sizes -->\n)[^\n]+(?=\n<!-- \/bundle-sizes -->)/;
  if (!marker.test(doc)) throw new Error(`Missing bundle size markers in ${name}.`);
  const updated = doc.replace(marker, sizeLine);
  if (doc !== updated) writeFileSync(file, updated);
}
console.log(sizeLine);
