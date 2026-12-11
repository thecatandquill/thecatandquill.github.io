// Shrinks big photos and makes small thumbnails for the collection grid.
// Run automatically by the GitHub Action (needs the "sharp" package); safe to run again anytime.
const fs = require('fs');
const path = require('path');
let sharp;
try { sharp = require('sharp'); } catch (e) { console.log('sharp not installed; skipping image optimization'); process.exit(0); }

const ROOT = path.join(__dirname, '..');
const FULL = 1600;          // longest side for full-size photos (px)
const THUMB = 640;          // grid thumbnail size (px, square)
const BIG = 600 * 1024;     // leave photos alone if already this small
const OK = /\.(jpe?g|png|webp)$/i;

function* walk(dir) {
  if (!fs.existsSync(dir)) return;
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) yield* walk(p);
    else if (OK.test(e.name)) yield p;
  }
}
const encode = (img, file, q) => {
  const ext = path.extname(file).toLowerCase();
  if (ext === '.png') return img.png({ compressionLevel: 9 }).toBuffer();
  if (ext === '.webp') return img.webp({ quality: q }).toBuffer();
  return img.jpeg({ quality: q, mozjpeg: true }).toBuffer();
};

(async () => {
  // 1. Shrink oversized originals in place (only if it makes them clearly smaller)
  for (const dir of ['hero', 'collection']) {
    for (const f of walk(path.join(ROOT, 'images', dir))) {
      const size = fs.statSync(f).size;
      const meta = await sharp(f).metadata();
      if (Math.max(meta.width, meta.height) <= FULL && size <= BIG) continue;
      const out = await encode(sharp(f).rotate().resize({ width: FULL, height: FULL, fit: 'inside', withoutEnlargement: true }), f, 78);
      if (out.length < size * 0.9) {
        fs.writeFileSync(f, out);
        console.log(`optimized ${path.relative(ROOT, f)}: ${Math.round(size / 1024)} KB -> ${Math.round(out.length / 1024)} KB`);
      }
    }
  }
  // 2. Rebuild thumbnails from scratch (same input gives the same bytes, so unchanged photos create no diff)
  const base = path.join(ROOT, 'images', 'collection');
  const thumbs = path.join(ROOT, 'thumbs');
  fs.rmSync(thumbs, { recursive: true, force: true });
  fs.mkdirSync(thumbs, { recursive: true });
  for (const f of walk(base)) {
    const out = path.join(thumbs, path.relative(base, f));
    fs.mkdirSync(path.dirname(out), { recursive: true });
    fs.writeFileSync(out, await encode(sharp(f).rotate().resize({ width: THUMB, height: THUMB, fit: 'cover' }), f, 72));
  }
  console.log('thumbnails done');
})();
