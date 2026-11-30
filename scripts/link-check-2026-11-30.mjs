// Static link check: internal links vs sitemap routes, outbound links by HEAD/GET with delay.
import fs from 'node:fs';
import path from 'node:path';
const walk = (d, o = []) => { for (const f of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, f.name); if (f.isDirectory()) walk(p, o); else if (/\.(js|ts|tsx|cjs|mjs|md)$/.test(f.name)) o.push(p); } return o; };
const files = [...walk('src'), 'public/llms.txt'];
const sm = await (await fetch('https://aupropmoney.com/sitemap.xml')).text();
const routes = new Set([...sm.matchAll(/<loc>https:\/\/aupropmoney\.com([^<]*)</g)].map((m) => m[1]));
const extra = ['/cart/', '/checkout/', '/admin/', '/keyword-map/', '/keyword-map/summary/', '/order/', '/confirm/', '/invoice/', '/thank-you-order/'];
const internal = new Map(); const external = new Map();
for (const f of files) {
  const s = fs.readFileSync(f, 'utf8');
  for (const m of s.matchAll(/(?:\]\(|href=["'`{]+|href: ['"`])(\/[a-z0-9\-/_.]*)/gi)) { const u = m[1]; if (u.startsWith('/_next') || u.startsWith('/images') || /\.[a-z0-9]{2,5}$/i.test(u)) continue; (internal.get(u) || internal.set(u, new Set()).get(u)).add(f); }
  for (const m of s.matchAll(/https?:\/\/[^\s"'`)<>\]\\]+/g)) { const u = m[0].replace(/[.,;]+$/, ''); if (/aupropmoney\.com|localhost|schema\.org|w3\.org|\$\{|example\.com/.test(u)) continue; (external.get(u) || external.set(u, new Set()).get(u)).add(f); }
}
const bad = [];
for (const [u, fs_] of internal) { const n = u.endsWith('/') ? u : u + '/'; if (!routes.has(n) && !extra.some((e) => n.startsWith(e)) && !n.startsWith('/locations/')) bad.push(`INTERNAL not in sitemap: ${u}  <- ${[...fs_][0]}`); }
console.log('internal unique', internal.size, 'suspect', bad.length); bad.forEach((x) => console.log(x));
console.log('external unique', external.size);
let n = 0; const dead = [];
for (const [u, fs_] of external) {
  try { let r = await fetch(u, { method: 'HEAD', redirect: 'follow', headers: { 'user-agent': 'Mozilla/5.0' }, signal: AbortSignal.timeout(15000) }); if (r.status >= 400) r = await fetch(u, { method: 'GET', redirect: 'follow', headers: { 'user-agent': 'Mozilla/5.0' }, signal: AbortSignal.timeout(15000) }); if (r.status >= 400) dead.push(`${r.status} ${u} <- ${[...fs_][0]}`); }
  catch (e) { dead.push(`ERR ${u} <- ${[...fs_][0]} (${e.cause?.code || e.name})`); }
  if (++n % 10 === 0) await new Promise((r) => setTimeout(r, 400));
}
console.log('external problems', dead.length); dead.forEach((x) => console.log(x));
