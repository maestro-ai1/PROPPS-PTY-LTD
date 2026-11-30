// Outbound links found in the rendered HTML: status check (403/429 from big sites means bot blocking, not a dead link).
import fs from 'node:fs';
import path from 'node:path';

const root = '.next/server/app';
const files = [];
const walk = (d) => { for (const f of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, f.name); if (f.isDirectory()) walk(p); else if (f.name.endsWith('.html')) files.push(p); } };
walk(root);
const ext = new Map();
for (const f of files) {
  const html = fs.readFileSync(f, 'utf8');
  for (const m of html.matchAll(/<a [^>]*href="(https?:\/\/[^"#]+)"/g)) {
    const u = m[1].replace(/&amp;/g, '&');
    if (/aupropmoney\.com/.test(u)) continue;
    (ext.get(u) || ext.set(u, new Set()).get(u)).add(f);
  }
}
console.log('unique outbound links', ext.size);
for (const [u, fl] of ext) {
  let code;
  try {
    const r = await fetch(u, { method: 'GET', redirect: 'follow', headers: { 'user-agent': 'Mozilla/5.0 (compatible)' }, signal: AbortSignal.timeout(15000) });
    code = r.status;
  } catch (e) { code = 'ERR ' + (e.cause?.code || e.name); }
  console.log(String(code).padEnd(12), u, '(' + fl.size + ' pages)');
}
