// Scans images/collection/ (-> collection.json) and images/hero/ (-> hero.json) for the website.
// Run locally with:  node scripts/build-collection.js
// (The GitHub Action runs it automatically whenever you add or change images.)
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const DIR = path.join(ROOT, 'images', 'collection');
const OUT = path.join(ROOT, 'collection.json');
const IMAGE = /\.(jpe?g|png|webp|gif|avif)$/i;

// Optional extras: images/collection/details.json
// { "ornaments/snowy-owl.jpg": { "name": "Snowy Owl", "note": "Felted wool", "featured": true } }
let details = {};
try { details = JSON.parse(fs.readFileSync(path.join(DIR, 'details.json'), 'utf8')); } catch (e) {}

// "03-crocheted_christmas-tree.jpg" -> "Crocheted Christmas Tree"
const pretty = (s) => s.replace(IMAGE, '').replace(/^\d+[-_ ]+/, '').replace(/[-_]+/g, ' ')
  .trim().replace(/\b\w/g, (c) => c.toUpperCase());
const natural = (a, b) => a.localeCompare(b, undefined, { numeric: true, sensitivity: 'base' });
const urlPath = (...parts) => parts.map(encodeURIComponent).join('/');

const items = [];
const categories = [];
const entries = fs.existsSync(DIR) ? fs.readdirSync(DIR, { withFileTypes: true }) : [];

function add(folder, file) {
  const key = folder ? `${folder}/${file}` : file;
  const extra = details[key] || {};
  const category = folder ? pretty(folder) : 'More';
  if (!categories.includes(category)) categories.push(category);
  const rel = folder ? urlPath(folder, file) : urlPath(file);
  const hasThumb = fs.existsSync(path.join(ROOT, 'thumbs', folder, file));
  items.push({
    src: 'images/collection/' + rel,
    thumb: hasThumb ? 'thumbs/' + rel : undefined,
    category,
    name: extra.name || pretty(file),
    note: extra.note || '',
    featured: !!extra.featured,
  });
}

entries.filter((e) => e.isDirectory()).map((e) => e.name).sort(natural).forEach((folder) => {
  fs.readdirSync(path.join(DIR, folder)).filter((f) => IMAGE.test(f)).sort(natural).forEach((f) => add(folder, f));
});
entries.filter((e) => e.isFile() && IMAGE.test(e.name)).map((e) => e.name).sort(natural).forEach((f) => add('', f));

// Featured pieces first; otherwise keep folder and filename order.
items.sort((a, b) => Number(b.featured) - Number(a.featured));

fs.writeFileSync(OUT, JSON.stringify({ categories, items }, null, 2) + '\n');
console.log(`collection.json: ${items.length} pieces in ${categories.length} categories`);

// Hero carousel photos: every image in images/hero/ (file name becomes the alt text)
const HERO = path.join(ROOT, 'images', 'hero');
const hero = (fs.existsSync(HERO) ? fs.readdirSync(HERO) : []).filter((f) => IMAGE.test(f)).sort(natural)
  .map((f) => ({ src: 'images/hero/' + urlPath(f), alt: pretty(f) }));
fs.writeFileSync(path.join(ROOT, 'hero.json'), JSON.stringify({ images: hero }, null, 2) + '\n');
console.log(`hero.json: ${hero.length} photos`);
