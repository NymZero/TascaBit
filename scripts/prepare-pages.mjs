// SPDX-License-Identifier: GPL-3.0-or-later
// Build a fresh Pages artifact. Local development still serves dist/ directly.
import {createHash} from 'node:crypto';
import {mkdirSync, readFileSync, readdirSync, writeFileSync} from 'node:fs';
import {dirname, join, relative, resolve, sep} from 'node:path';

const source = resolve(import.meta.dirname, '../dist');

function readSite(root) {
  const files = new Map();
  for (const entry of readdirSync(root, {recursive:true, withFileTypes:true})) {
    if (entry.isDirectory()) continue;
    if (!entry.isFile()) throw Error('Unsupported site entry: ' + entry.name);
    const path = join(entry.parentPath, entry.name);
    files.set(relative(root, path).split(sep).join('/'), readFileSync(path));
  }
  return files;
}

// Include the whole dependency graph. An unchanged entry point must get a
// new URL even when only a deeply imported module (e.g. record.mjs) changes.
export function revision(files) {
  const hash = createHash('sha256').update(readFileSync(import.meta.filename));
  for (const name of [...files.keys()].sort()) {
    const bytes = files.get(name);
    hash.update(JSON.stringify([name, bytes.length])).update(bytes);
  }
  return hash.digest('hex').slice(0, 16);
}

// Local URL literals, including CSS url(...) and the final string of a
// computed image path such as 'assets/home/' + theme.id + '-preview.webp'.
const url = /(?<=["'(])((?:\.\/)?[\w/-]*\.(?:m?js|css|html|json|webmanifest|ttf|webp|png))(\?[\w=&-]+)?(?=["')])/g;
function versionLinks(text, version) {
  return text.replace(url, (original, path, search) => {
    const params = new URLSearchParams(search);
    // Keep shared installation links and the five allowlisted launch URLs
    // stable, including manifest start_url and guard.js data-start.
    if (path.startsWith('installa-') || params.has('icona')) return original;
    params.set('v', version);
    return path + '?' + params;
  });
}

export function preparePages(output) {
  const files = readSite(source);
  const version = revision(files);
  // Never reuse an earlier output directory or overwrite the sources.
  mkdirSync(output);
  for (const [name, bytes] of files) {
    const path = join(output, name);
    mkdirSync(dirname(path), {recursive:true});
    const text = /\.(?:html|css|m?js|webmanifest)$/.test(name);
    writeFileSync(path, text ? versionLinks(bytes.toString('utf8'), version) : bytes, {flag:'wx'});
  }
  return version;
}

if (import.meta.main) {
  if (process.argv.length !== 3) throw Error('Usage: node scripts/prepare-pages.mjs <new-directory>');
  console.log('TascaBit Pages revision', preparePages(process.argv[2]));
}
