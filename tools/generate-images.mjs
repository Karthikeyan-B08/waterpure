// Generates one AI product image per product, then uploads it to Cloudinary.
// Run from this folder:   node generate-images.mjs
// Useful options:         node generate-images.mjs --dry        (only show the prompts, no downloads)
//                         node generate-images.mjs --limit 3    (do only the first 3 products as a test)

import fs from 'fs';
import path from 'path';

// ---------- 1. Settings from the .env file ----------
const env = {};
if (fs.existsSync('.env')) {
  fs.readFileSync('.env', 'utf8').split(/\r?\n/).forEach((line) => {
    const m = line.match(/^\s*([A-Z_]+)\s*=\s*(.*?)\s*$/);
    if (m) env[m[1]] = m[2];
  });
}
const CLOUD_NAME = env.CLOUDINARY_CLOUD_NAME;
const UPLOAD_PRESET = env.CLOUDINARY_UPLOAD_PRESET;

const args = process.argv.slice(2);
const DRY = args.includes('--dry');
const limitIndex = args.indexOf('--limit');
const LIMIT = limitIndex >= 0 ? Number(args[limitIndex + 1]) : Infinity;

// ---------- 2. Read the product list from the app's own file ----------
// So the images always match the names in the app. No second list to keep in sync.
const source = fs.readFileSync('../mobile/src/data/products.js', 'utf8');
const products = [];
let category = '';
source.split(/\r?\n/).forEach((line) => {
  const cat = line.match(/^\s{2}(\w+):\s*\[/);
  if (cat) category = cat[1];
  const item = line.match(/^\s*\['(.+?)',\s*\d+,/);
  if (item && category) {
    const name = item[1];
    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/-$/, ''); // same rule as the app
    products.push({ name, slug, category });
  }
});

// ---------- 3. Build a prompt for each product ----------
const what = {
  Purifiers: 'a home water purifier appliance',
  Dispensers: 'a water dispenser',
  Pumps: 'a small water pump for an RO water purifier',
  Filters: 'a water filter part',
  Spares: 'a spare part for a water purifier',
};
const makePrompt = (p) =>
  `Professional e-commerce product photo of ${p.name}, ${what[p.category]}, ` +
  `single product centered, plain light grey studio background, soft shadow underneath, ` +
  `clean realistic lighting, sharp detail, no text, no logo, no people`;

const seedOf = (slug) => [...slug].reduce((s, c) => (s * 31 + c.charCodeAt(0)) % 100000, 7);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// ---------- 4. Download from Pollinations ----------
async function generate(p) {
  const url =
    `https://image.pollinations.ai/prompt/${encodeURIComponent(makePrompt(p))}` +
    `?width=768&height=768&model=flux&nologo=true&seed=${seedOf(p.slug)}`;
  const res = await fetch(url);
  const type = res.headers.get('content-type') || '';
  if (!res.ok || !type.startsWith('image/')) {
    // Free tier limit: the service tells us how many seconds to wait in the Retry-After header.
    const err = new Error(`Pollinations answered ${res.status}`);
    err.retryAfter = Number(res.headers.get('retry-after')) || 0;
    err.body = (await res.text()).slice(0, 300);
    throw err;
  }
  return Buffer.from(await res.arrayBuffer());
}

// ---------- 5. Upload to Cloudinary (unsigned preset, so no secret key needed) ----------
async function upload(p, buffer) {
  const form = new FormData();
  form.append('file', new Blob([buffer], { type: 'image/jpeg' }), `${p.slug}.jpg`);
  form.append('upload_preset', UPLOAD_PRESET);
  form.append('public_id', `waterpure/${p.slug}`);
  const res = await fetch(`https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`, { method: 'POST', body: form });
  const data = await res.json();
  if (!res.ok) throw new Error(`Cloudinary: ${data.error?.message || res.status}`);
}

// ---------- 6. Main loop ----------
const list = products.slice(0, LIMIT);
console.log(`Found ${products.length} products in products.js. Processing ${list.length}.`);

if (DRY) {
  list.forEach((p, i) => console.log(`${i + 1}. [${p.category}] ${p.slug}\n   ${makePrompt(p)}`));
  process.exit(0);
}
if (!CLOUD_NAME || !UPLOAD_PRESET) {
  console.error('Missing CLOUDINARY_CLOUD_NAME or CLOUDINARY_UPLOAD_PRESET in tools/.env');
  process.exit(1);
}

fs.mkdirSync('images', { recursive: true });
let done = 0, failed = [];
for (const p of list) {
  const file = path.join('images', `${p.slug}.jpg`);
  try {
    // Resume support: if the file is already downloaded, do not download again.
    let buffer;
    if (fs.existsSync(file)) {
      buffer = fs.readFileSync(file);
    } else {
      for (let attempt = 1; ; attempt++) {
        try { buffer = await generate(p); break; }
        catch (e) {
          if (attempt === 6) throw e;
          // Wait as long as the service asks (at least 30 s, at most 10 min).
          const wait = Math.min(Math.max((e.retryAfter || 60) + 5, 30), 600);
          console.log(`  ${p.slug}: ${e.message}. Waiting ${wait}s, then retry ${attempt}/5`);
          if (attempt === 1 && e.body) console.log(`  Service message: ${e.body}`);
          await sleep(wait * 1000);
        }
      }
      fs.writeFileSync(file, buffer);
      await sleep(30000); // stay well under the free limit
    }
    await upload(p, buffer);
    done++;
    console.log(`OK ${done}/${list.length}  ${p.slug}`);
  } catch (e) {
    failed.push(p.slug);
    console.log(`FAILED ${p.slug}: ${e.message}`);
  }
}
console.log(`\nFinished. ${done} uploaded, ${failed.length} failed.`);
if (failed.length) console.log('Run the script again. It skips finished images and retries the failed ones.\n' + failed.join('\n'));
