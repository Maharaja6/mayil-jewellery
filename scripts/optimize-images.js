// Makes small, website-ready copies of your images. Your original PNG files are NOT touched.
//
//   public/products/<slug>.png   ->  public/products/<slug>.jpg   (square 1000 x 1000)
//   public/reviews/review-N.png  ->  public/reviews/review-N.jpg  (720 x 1080)
//
// Run with:  node scripts/optimize-images.js
// Needs the "sharp" package:  npm install sharp
const fs = require("fs");
const path = require("path");
const sharp = require("sharp");

const publicDir = path.join(__dirname, "..", "public");
const SQUARE = 1000;

function kb(file) {
  return Math.round(fs.statSync(file).size / 1024);
}

// These two are very wide products. If they were cropped to a square, their ends would be cut off.
const keepWhole = ["temple-vaddanam", "jada-billai-set"];

// Product photos must be square on the site.
//  - Almost square photos, and wide photos where the jewellery sits in the middle, are cropped.
//  - Photos that must stay whole are placed in the middle, and the empty space above and below is
//    filled with a blurred copy of the same photo. The top and bottom edge fade into it.
async function makeSquare(input, output, slug) {
  const { width, height } = await sharp(input).metadata();
  const ratio = width / height;
  const fitWhole = keepWhole.includes(slug) || (ratio > 1.03 && ratio < 1.2);

  if (!fitWhole) {
    await sharp(input).resize(SQUARE, SQUARE, { fit: "cover" }).jpeg({ quality: 82, mozjpeg: true }).toFile(output);
    return "cropped to square";
  }

  const background = await sharp(input).resize(SQUARE, SQUARE, { fit: "cover" }).blur(30).toBuffer();
  const resized = await sharp(input).resize(SQUARE, SQUARE, { fit: "inside" }).toBuffer();
  const { width: w, height: h } = await sharp(resized).metadata();

  // soft edge: the photo fades out over its top and bottom 3% so no hard line shows
  const fade = Math.max(8, Math.round(h * 0.03));
  const mask = Buffer.from(
    `<svg width="${w}" height="${h}"><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1">` +
      `<stop offset="0" stop-color="white" stop-opacity="0"/>` +
      `<stop offset="${fade / h}" stop-color="white" stop-opacity="1"/>` +
      `<stop offset="${1 - fade / h}" stop-color="white" stop-opacity="1"/>` +
      `<stop offset="1" stop-color="white" stop-opacity="0"/>` +
      `</linearGradient></defs><rect width="${w}" height="${h}" fill="url(#g)"/></svg>`
  );
  const photo = await sharp(resized).composite([{ input: mask, blend: "dest-in" }]).png().toBuffer();

  await sharp(background)
    .composite([{ input: photo, gravity: "centre" }])
    .jpeg({ quality: 82, mozjpeg: true })
    .toFile(output);
  return "kept whole on blurred background";
}

async function main() {
  const productsDir = path.join(publicDir, "products");
  const reviewsDir = path.join(publicDir, "reviews");
  let before = 0;
  let after = 0;

  console.log("Product photos:");
  for (const file of fs.readdirSync(productsDir).filter((f) => /\.png$/i.test(f)).sort()) {
    const input = path.join(productsDir, file);
    const output = path.join(productsDir, file.replace(/\.png$/i, ".jpg"));
    const how = await makeSquare(input, output, file.replace(/\.png$/i, ""));
    before += kb(input);
    after += kb(output);
    console.log(`  ${file}: ${kb(input)} KB -> ${kb(output)} KB (${how})`);
  }

  console.log("Review screenshots:");
  for (const file of fs.readdirSync(reviewsDir).filter((f) => /^review-\d+\.png$/i.test(f)).sort()) {
    const input = path.join(reviewsDir, file);
    const output = path.join(reviewsDir, file.replace(/\.png$/i, ".jpg"));
    await sharp(input).resize(720, 1080, { fit: "cover" }).jpeg({ quality: 82, mozjpeg: true }).toFile(output);
    before += kb(input);
    after += kb(output);
    console.log(`  ${file}: ${kb(input)} KB -> ${kb(output)} KB`);
  }

  console.log(`\nTotal: ${Math.round(before / 1024)} MB -> ${Math.round(after / 1024)} MB`);
  console.log("Next step: node scripts/link-images.js");
}

main().catch((err) => {
  console.error("Failed:", err.message);
  process.exit(1);
});