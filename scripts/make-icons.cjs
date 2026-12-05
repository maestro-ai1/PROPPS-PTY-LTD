// Cuts the static favicon set (gold "P" emblem, same mark as the header). Google needs a square icon of 48px or a multiple, at a stable URL.
const fs = require('fs');
const sharp = require('sharp');
const svg = (rounded) => Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 512 512">
<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#1C1A14"/><stop offset="1" stop-color="#0A0A0B"/></linearGradient></defs>
${rounded ? '<rect x="12" y="12" width="488" height="488" rx="108" fill="url(#g)" stroke="#D4AF37" stroke-width="24"/>' : '<rect width="512" height="512" fill="url(#g)"/>'}
<text x="256" y="378" text-anchor="middle" font-family="Georgia, 'Times New Roman', serif" font-weight="700" font-size="360" fill="#F0D890">P</text></svg>`);
const png = (size, rounded = true) => sharp(svg(rounded)).resize(size, size).png().toBuffer();
(async () => {
  fs.writeFileSync('public/icon-96.png', await png(96));
  fs.writeFileSync('public/icon-192.png', await png(192));
  fs.writeFileSync('public/icon-512.png', await png(512));
  fs.writeFileSync('public/apple-touch-icon.png', await png(180, false));
  const sizes = [16, 32, 48];
  const imgs = await Promise.all(sizes.map((s) => png(s)));
  const head = Buffer.alloc(6 + 16 * sizes.length);
  head.writeUInt16LE(1, 2);
  head.writeUInt16LE(sizes.length, 4);
  let offset = head.length;
  sizes.forEach((s, i) => {
    const at = 6 + 16 * i;
    head.writeUInt8(s, at);
    head.writeUInt8(s, at + 1);
    head.writeUInt16LE(1, at + 4);
    head.writeUInt16LE(32, at + 6);
    head.writeUInt32LE(imgs[i].length, at + 8);
    head.writeUInt32LE(offset, at + 12);
    offset += imgs[i].length;
  });
  fs.writeFileSync('public/favicon.ico', Buffer.concat([head, ...imgs]));
  console.log('icons written', offset, 'byte favicon.ico');
})();
