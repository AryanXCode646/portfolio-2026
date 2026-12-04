import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const OUTPUT_DIR = path.join(ROOT_DIR, '_site');

const STATIC_FILES = [
  'index.html',
  'favicon.svg',
  'robots.txt',
  'sitemap.xml',
  '.nojekyll',
  '_headers'
];

const STATIC_DIRS = ['css', 'js'];

/**
 * Copy a directory recursively while skipping dotfiles and non-production files.
 * @param {string} srcDir
 * @param {string} destDir
 */
function copyDir(srcDir, destDir) {
  fs.mkdirSync(destDir, { recursive: true });
  const entries = fs.readdirSync(srcDir, { withFileTypes: true });
  for (const entry of entries) {
    if (entry.name.startsWith('.')) continue;
    const srcPath = path.join(srcDir, entry.name);
    const destPath = path.join(destDir, entry.name);
    if (entry.isDirectory()) {
      copyDir(srcPath, destPath);
    } else if (entry.isFile()) {
      fs.copyFileSync(srcPath, destPath);
    }
  }
}

/**
 * Build the production static output directory (_site) from an explicit allowlist.
 * @returns {{ outputDir: string, fileCount: number }}
 */
export function buildSite() {
  fs.rmSync(OUTPUT_DIR, { recursive: true, force: true });
  fs.mkdirSync(OUTPUT_DIR, { recursive: true });

  let fileCount = 0;

  for (const file of STATIC_FILES) {
    const srcPath = path.join(ROOT_DIR, file);
    if (!fs.existsSync(srcPath)) {
      throw new Error(`Missing required production asset: ${file}`);
    }
    fs.copyFileSync(srcPath, path.join(OUTPUT_DIR, file));
    fileCount += 1;
  }

  for (const dir of STATIC_DIRS) {
    const srcDir = path.join(ROOT_DIR, dir);
    if (!fs.existsSync(srcDir)) {
      throw new Error(`Missing required production directory: ${dir}`);
    }
    copyDir(srcDir, path.join(OUTPUT_DIR, dir));
    fileCount += fs.readdirSync(path.join(OUTPUT_DIR, dir)).length;
  }

  return { outputDir: OUTPUT_DIR, fileCount };
}

if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  const result = buildSite();
  console.log(`Built ${result.fileCount} production assets into ${path.relative(ROOT_DIR, result.outputDir)}/`);
}
