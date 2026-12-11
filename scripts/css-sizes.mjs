import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

// Compress stdin without a filename or timestamp, as with gzip -9nc.
export function gzipSize(css) {
  return execFileSync('gzip', ['-9nc'], { input: css }).length;
}

export function bundleSizes(root) {
  return {
    core: gzipSize(readFileSync(new URL('dist/karui.min.css', root))),
    full: gzipSize(readFileSync(new URL('dist/karui.full.min.css', root))),
  };
}
