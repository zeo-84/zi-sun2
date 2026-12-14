import { cpSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const ROOT = process.cwd();
const DIST = join(ROOT, 'dist');
const rawVersion = process.env.GITHUB_SHA || process.env.VERSION || Date.now().toString(36);
const version = rawVersion.slice(0, 8);

// ۱) پاک‌سازی و کپی فایل‌های استاتیک
rmSync(DIST, { recursive: true, force: true });
mkdirSync(DIST, { recursive: true });

const entries = ['index.html', 'css', 'js', 'images', 'fonts', 'sw.js', '.nojekyll', 'robots.txt', '_headers'];
for (const entry of entries) {
  const from = join(ROOT, entry);
  if (!existsSync(from)) continue;
  cpSync(from, join(DIST, entry), { recursive: true });
}

// ۲) نسخه‌گذاری فایل‌ها برای دور زدن کش مرورگر
const withVersion = (url) => (url.includes('?') ? url : `${url}?v=${version}`);

let html = readFileSync(join(DIST, 'index.html'), 'utf8');
html = html.replace(
  /\b(href|src|content)="((?:css|js|images|fonts)\/[^"?#]+)"/g,
  (_match, attr, url) => `${attr}="${withVersion(url)}"`
);
html = html.replace(/__VERSION__/g, version);
writeFileSync(join(DIST, 'index.html'), html);

const fontsCssPath = join(DIST, 'css', 'fonts.css');
if (existsSync(fontsCssPath)) {
  let fontsCss = readFileSync(fontsCssPath, 'utf8');
  fontsCss = fontsCss.replace(/(\.\.\/fonts\/[\w.-]+\.woff2)/g, (_m, url) => withVersion(url));
  writeFileSync(fontsCssPath, fontsCss);
}

const swPath = join(DIST, 'sw.js');
if (existsSync(swPath)) {
  const sw = readFileSync(swPath, 'utf8').replace(/__VERSION__/g, version);
  writeFileSync(swPath, sw);
}

// ۳) بنر نسخه (برای بررسی سریع اینکه دیپلوی جدید انجام شده)
writeFileSync(join(DIST, 'version.txt'), `${version}\n${new Date().toISOString()}\n`);

console.log(`Built dist/ with version ${version}`);
