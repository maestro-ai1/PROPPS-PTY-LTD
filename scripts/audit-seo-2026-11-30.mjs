// Technical audit: sitemap URLs (status, redirect, canonical, hreflang, lastmod), robots, llms files.
const base = 'https://aupropmoney.com';
const get = (u, o = {}) => fetch(u, { redirect: 'manual', headers: { 'user-agent': 'Mozilla/5.0 (audit)' }, ...o });
const xml = await (await get(base + '/sitemap.xml')).text();
const locs = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
const entries = [...xml.matchAll(/<url>([\s\S]*?)<\/url>/g)].map((m) => m[1]);
console.log('sitemap urls', locs.length, 'with lastmod', entries.filter((e) => /<lastmod>/.test(e)).length, 'with hreflang', entries.filter((e) => /hreflang/.test(e)).length);
let bad = 0;
const redirects = [];
for (const u of locs) {
  const r = await get(u);
  if (r.status !== 200) { bad++; redirects.push(`${r.status} ${u} -> ${r.headers.get('location')}`); continue; }
  const h = await r.text();
  const canon = (h.match(/<link rel="canonical" href="([^"]+)"/) || [])[1];
  const noindex = /<meta name="robots" content="[^"]*noindex/i.test(h);
  const h1 = (h.match(/<h1[\s>]/g) || []).length;
  if (canon !== u || noindex || h1 !== 1) { bad++; redirects.push(`CHECK ${u} canon=${canon} noindex=${noindex} h1=${h1}`); }
}
console.log('problems', bad); redirects.forEach((x) => console.log(x));
// internal links that redirect (links missing trailing slash, www, http)
const pages = ['/', '/shop/', '/blog/', '/locations/', '/locations/sydney/', '/shop/new-notes/'];
const hrefs = new Set();
for (const p of pages) { const h = await (await get(base + p)).text(); for (const m of h.matchAll(/href="(\/[^"#?]*)"/g)) hrefs.add(m[1]); }
const redirecting = [];
for (const hh of hrefs) { if (hh.startsWith('/_next') || hh.startsWith('/images') || /\.[a-z0-9]{2,4}$/.test(hh)) continue; const r = await get(base + hh); if (r.status >= 300) redirecting.push(`${r.status} ${hh} -> ${r.headers.get('location')}`); }
console.log('internal hrefs checked', hrefs.size, 'redirecting', redirecting.length); redirecting.slice(0, 25).forEach((x) => console.log(x));
for (const f of ['/robots.txt', '/llms.txt', '/llms-full.txt', '/.well-known/ai-catalog.json', '/sitemap.xml']) { const r = await get(base + f); console.log(f, r.status, (await r.text()).length + ' bytes'); }
const robots = await (await get(base + '/robots.txt')).text();
for (const bot of ['GPTBot', 'ClaudeBot', 'PerplexityBot', 'Google-Extended', 'Bytespider', 'cohere-ai', 'OAI-SearchBot', 'CCBot', 'Applebot-Extended']) console.log('robots mentions', bot, new RegExp('User-Agent: ' + bot, 'i').test(robots));
