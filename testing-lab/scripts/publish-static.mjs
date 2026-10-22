import { cpSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execSync } from 'node:child_process';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');

execSync('npm run build', { cwd: root, stdio: 'inherit' });

const assets = resolve(root, 'assets');
if (existsSync(assets)) rmSync(assets, { recursive: true, force: true });
cpSync(resolve(root, 'dist/assets'), assets, { recursive: true });

for (const outputDir of [root, resolve(root, 'money-transfer')]) {
  mkdirSync(outputDir, { recursive: true });
  const target = resolve(outputDir, 'index.html');
  cpSync(resolve(root, 'dist/index.html'), target);
  writeFileSync(target, readFileSync(target, 'utf8').replace(/\r\n?/g, '\n'));
}
