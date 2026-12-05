// Cuts 16:10 covers (1200x750 WebP) for the 2026-12-05 buyer posts from the shop's own photographs.
const sharp = require('sharp');
const IMG = 'public/images/';
const COVERS = [
  ['prop-sales-near-me-buy-prop-money-online-anywhere-in-australia', 'products/50-dollar-prop-note.webp', 0.5],
  ['movie-props-for-sale-in-australia-cash-props-for-film-and-tv', 'products/film-tv-props.jpg', 0.3],
  ['prop-shop-online-in-australia-what-to-buy-for-cash-scenes', 'products/custom-branded-props.jpeg', 0.55],
  ['prop-american-money-vs-australian-prop-money-what-to-buy', 'products/100-dollar-prop-note.webp', 0.5],
];
(async () => {
  for (const [slug, src, pos] of COVERS) {
    const m = await sharp(IMG + src).metadata();
    const width = Math.min(m.width, Math.round(m.height * 1.6));
    const height = Math.min(m.height, Math.round(width / 1.6));
    const top = Math.round((m.height - height) * pos);
    let left = Math.round((m.width - width) / 2);
    let w = width, h = height, t = top;
    // The two studio desk photos carry a small mark bottom right: cut it off.
    if (src.includes('dollar-prop-note')) { w = 1150; h = 719; left = 100; t = 0; }
    const file = IMG + 'blog/' + slug + '.webp';
    await sharp(IMG + src).extract({ left, top: t, width: w, height: h }).resize(1200, 750).webp({ quality: 76 }).toFile(file);
    console.log(slug.slice(0, 40), m.width + 'x' + m.height);
  }
})();
