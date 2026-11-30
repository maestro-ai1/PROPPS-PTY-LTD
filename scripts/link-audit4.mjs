// Every /images/... file referenced in the rendered HTML must exist in public/.
import fs from 'node:fs';
import path from 'node:path';

const root = '.next/server/app';
const files = [];
const walk = (d) => { for (const f of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, f.name); if (f.isDirectory()) walk(p); else if (f.name.endsWith('.html')) files.push(p); } };
walk(root);
const refs = new Map();
for (const f of files) {
  const html = fs.readFileSync(f, 'utf8');
  for (const m of html.matchAll(/(?:url=|src=")(?:%2F|\/)images(?:%2F|\/)([^&"\s)]+)/g)) {
    const rel = decodeURIComponent(m[1]).split('?')[0];
    (refs.get(rel) || refs.set(rel, new Set()).get(rel)).add(f);
  }
}
let missing = 0;
for (const [rel, fl] of refs) {
  if (!fs.existsSync(path.join('public/images', rel))) { missing++; console.log('MISSING image', rel, 'on', [...fl][0]); }
}
console.log('unique image refs', refs.size, 'missing', missing);
