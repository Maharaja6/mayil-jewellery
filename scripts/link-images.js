// Connects the photos in public/products/ to the products in the database.
// A photo is matched by its file name: public/products/<product-slug>.jpg (or .jpeg, .png, .webp)
// If both a .jpg and a .png exist, the .jpg is used (it is the smaller, website-ready copy).
// A product with no photo goes back to the drawn placeholder.
// Run with:  node scripts/link-images.js
const fs = require("fs");
const path = require("path");
const mysql = require("mysql2/promise");

// tiny env file reader so this script works without extra packages.
// By default it reads .env.local. To work on another database (for example the online one),
// give the file name:  node scripts/link-images.js .env.cloud
const envName = process.argv[2] || ".env.local";
const envFile = path.join(__dirname, "..", envName);
if (process.argv[2] && !fs.existsSync(envFile)) {
  console.error(`File ${envName} not found in the project folder.`);
  process.exit(1);
}
if (fs.existsSync(envFile)) {
  for (const line of fs.readFileSync(envFile, "utf8").split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z_]+)\s*=\s*(.*)\s*$/);
    if (m && !process.env[m[1]]) process.env[m[1]] = m[2];
  }
}

const folder = path.join(__dirname, "..", "public", "products");
const extensions = ["jpg", "jpeg", "png", "webp"];

async function main() {
  const conn = await mysql.createConnection({
    host: process.env.DB_HOST || "localhost",
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER || "root",
    password: process.env.DB_PASSWORD || "",
    database: process.env.DB_NAME || "mayil_jewellery",
    allowPublicKeyRetrieval: /^(localhost|127\.0\.0\.1)$/.test(process.env.DB_HOST || "localhost"),
    ssl: process.env.DB_SSL === "true" ? { minVersion: "TLSv1.2", rejectUnauthorized: true } : undefined,
  });

  const [products] = await conn.query("SELECT id, slug FROM products ORDER BY id");
  const missing = [];
  let linked = 0;

  for (const p of products) {
    const ext = extensions.find((e) => fs.existsSync(path.join(folder, `${p.slug}.${e}`)));
    if (!ext) {
      // no photo: clear any old link so the site shows the placeholder instead of a broken image
      await conn.query("UPDATE products SET image_url = NULL WHERE id = ?", [p.id]);
      missing.push(p.slug);
      continue;
    }
    await conn.query("UPDATE products SET image_url = ? WHERE id = ?", [`/products/${p.slug}.${ext}`, p.id]);
    linked++;
  }

  console.log(`Linked ${linked} of ${products.length} products.`);
  if (missing.length) {
    console.log("No photo found yet for:");
    missing.forEach((s) => console.log("  public/products/" + s + ".png"));
  }
  await conn.end();
}

main().catch((err) => {
  console.error("Failed:", err.message);
  process.exit(1);
});