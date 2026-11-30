// Interlink audit: links without a trailing slash (they 308-redirect) and links to old/redirected post slugs.
import fs from 'node:fs';
import path from 'node:path';

const walk = (d, o = []) => {
  for (const f of fs.readdirSync(d, { withFileTypes: true })) {
    const p = path.join(d, f.name);
    if (f.isDirectory()) walk(p, o);
    else if (/\.(js|ts|tsx|cjs|mjs)$/.test(f.name)) o.push(p);
  }
  return o;
};
const redirects = JSON.parse(fs.readFileSync('src/config/post-redirects.json', 'utf8'));
const redirectedSlugs = new Set(Object.keys(redirects));
const noSlash = new Map();
const toRedirected = new Map();
const re = /(?:\]\(|href=["'`]|href: ['"`]|href=\{`)(\/[a-zA-Z0-9\-_/]*)/g;
for (const f of walk('src')) {
  const s = fs.readFileSync(f, 'utf8');
  for (const m of s.matchAll(re)) {
    const u = m[1];
    if (u === '/' || /^\/(api|_next|images|js|\.well-known)/.test(u)) continue;
    const file = f.split(path.sep).join('/');
    if (!u.endsWith('/')) (noSlash.get(u) || noSlash.set(u, new Set()).get(u)).add(file);
    const slug = (u.match(/^\/blog\/([^/]+)/) || [])[1];
    if (slug && redirectedSlugs.has(slug)) (toRedirected.get(u) || toRedirected.set(u, new Set()).get(u)).add(file);
  }
}
console.log('links without trailing slash:', noSlash.size);
for (const [u, fl] of [...noSlash].slice(0, 80)) console.log('  ', u, '<-', [...fl].slice(0, 2).join(', '));
console.log('links to redirected old post slugs:', toRedirected.size);
for (const [u, fl] of toRedirected) console.log('  ', u, '<-', [...fl].slice(0, 2).join(', '));
