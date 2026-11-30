// Audit rendered HTML from the local build (.next/server/app): every internal href on every page.
import fs from 'node:fs';
import path from 'node:path';

const root = '.next/server/app';
const files = [];
const walk = (d) => { for (const f of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, f.name); if (f.isDirectory()) walk(p); else if (f.name.endsWith('.html')) files.push(p); } };
walk(root);
const redirects = JSON.parse(fs.readFileSync('src/config/post-redirects.json', 'utf8'));
const pageOf = (f) => '/' + path.relative(root, f).replace(/\\/g, '/').replace(/index\.html$/, '').replace(/\.html$/, '');
const known = new Set(files.map((f) => { let p = pageOf(f); if (!p.endsWith('/')) p += '/'; return p; }));
known.add('/');
const noSlash = new Map(), missing = new Map(), oldSlug = new Map(), absOther = new Map();
for (const f of files) {
  const html = fs.readFileSync(f, 'utf8');
  const page = pageOf(f);
  for (const m of html.matchAll(/href="([^"#]+)"/g)) {
    let u = m[1].replace(/&amp;/g, '&');
    if (/^(mailto:|tel:|javascript:)/.test(u)) continue;
    if (/^https?:\/\//.test(u)) {
      if (/aupropmoney\.com/.test(u) && !/^https:\/\/aupropmoney\.com/.test(u)) absOther.set(u, page);
      if (/proppsptyltd|propps\.com\.au|vercel\.app/.test(u)) absOther.set(u, page);
      continue;
    }
    if (!u.startsWith('/') || u.startsWith('/_next') || u.startsWith('/images') || /\.[a-z0-9]{2,5}(\?.*)?$/i.test(u)) continue;
    u = u.split('?')[0];
    if (!u.endsWith('/')) { (noSlash.get(u) || noSlash.set(u, new Set()).get(u)).add(page); }
    const n = u.endsWith('/') ? u : u + '/';
    const slug = (n.match(/^\/blog\/([^/]+)\//) || [])[1];
    if (slug && redirects[slug]) (oldSlug.get(n) || oldSlug.set(n, new Set()).get(n)).add(page);
    else if (!known.has(n) && !/^\/(api|\.well-known|cart|admin|checkout|order|confirm|invoice|thank-you-order|keyword-map)/.test(n)) (missing.get(n) || missing.set(n, new Set()).get(n)).add(page);
  }
}
console.log('pages scanned', files.length);
console.log('hrefs without trailing slash (308 redirect):', noSlash.size);
for (const [u, p] of noSlash) console.log('  ', u, 'on', [...p].slice(0, 3).join(' '), p.size > 3 ? `(+${p.size - 3})` : '');
console.log('hrefs to old redirected blog slugs:', oldSlug.size);
for (const [u, p] of oldSlug) console.log('  ', u, 'on', [...p].slice(0, 3).join(' '));
console.log('hrefs to pages that do not exist:', missing.size);
for (const [u, p] of missing) console.log('  ', u, 'on', [...p].slice(0, 3).join(' '));
console.log('old/other-host absolute links:', absOther.size);
for (const [u, p] of absOther) console.log('  ', u, 'on', p);
