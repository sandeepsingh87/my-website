// Copies only the public site into dist/ so internal files (handoff notes,
// prompts, skill folders, scripts, Testing Lab source and docs) are not deployed.
//
// Cloudflare Pages: build command `node scripts/build-site.mjs`, output directory `dist`.
// Local check:      node scripts/build-site.mjs && npx serve dist
//
// To publish a new top-level file or folder, add it to FILES or DIRS below.
import { cpSync, existsSync, mkdirSync, rmSync, statSync } from 'node:fs';
import { basename, dirname, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const out = join(root, 'dist');

const FILES = [
  'index.html', '404.html', 'library.html', 'links.html', 'privacy.html', 'library-data.js',
  'favicon.svg', 'manifest.json', 'profile.jpg', 'profile.webp',
  'robots.txt', 'sitemap.xml', '_redirects'
];

// Folders copied whole, minus dotfiles, Markdown notes and the session template.
const DIRS = ['assets', 'sessions', 'resume', 'Archive'];

// Testing Lab: only the built output. Source, docs and dev.html stay private.
const TESTING_LAB = ['index.html', 'money-transfer/index.html', 'assets'];

const skip = (src) => {
  const name = basename(src);
  if (name.startsWith('.')) return false;
  if (/\.md$/i.test(name)) return false;
  if (name === '_session-template.html') return false;
  return true;
};

rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });

const copy = (rel, filter) => {
  const from = join(root, rel);
  if (!existsSync(from)) throw new Error(`Missing required path: ${rel}`);
  const to = join(out, rel);
  mkdirSync(dirname(to), { recursive: true });
  cpSync(from, to, { recursive: statSync(from).isDirectory(), filter });
};

FILES.forEach((f) => copy(f));
DIRS.forEach((d) => copy(d, skip));
TESTING_LAB.forEach((p) => copy(join('testing-lab', p), skip));

console.log(`Built ${relative(root, out)}${sep} (public files only).`);
