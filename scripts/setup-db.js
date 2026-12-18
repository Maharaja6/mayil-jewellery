// Creates the database, the tables and some sample products.
// Run with:  npm run db:setup
const fs = require("fs");
const path = require("path");
const mysql = require("mysql2/promise");

// tiny env file reader so this script works without extra packages.
// By default it reads .env.local. To work on another database (for example the online one),
// give the file name:  node scripts/setup-db.js .env.cloud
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

const dbName = process.env.DB_NAME || "mayil_jewellery";

const categories = [
  ["Chokers", "chokers"],
  ["Necklaces", "necklaces"],
  ["Harams", "harams"],
  ["Earrings", "earrings"],
  ["Bangles & Bracelets", "bangles-bracelets"],
  ["Bridal Sets", "bridal-sets"],
  ["American Diamonds", "american-diamonds"],
  ["Anklets", "anklets"],
  ["Hip Belts", "hip-belts"],
  ["Hair Accessories", "hair-accessories"],
  ["Daily Wear", "daily-wear"],
];

// [name, slug, category slug, price, mrp, stock, description]
const products = [
  ["Mayil Kasu Attigai", "mayil-kasu-attigai", "necklaces", 390, 499, 25, "Gold-tone attigai with a row of coin pendants. Light enough for a full day at a function."],
  ["Lakshmi Coin Haram", "lakshmi-coin-haram", "harams", 820, 926, 12, "Long haram with embossed Lakshmi coins, finished in antique gold polish."],
  ["Ruby Leaf Choker", "ruby-leaf-choker", "chokers", 920, 1030, 8, "Choker with ruby-red stones set in a leaf pattern. Adjustable thread back."],
  ["Kemp Temple Choker", "kemp-temple-choker", "chokers", 465, 543, 20, "Classic kemp stone choker in an antique gold finish."],
  ["Beaded Palakka Set", "beaded-palakka-set", "necklaces", 670, 770, 15, "Necklace and earring set with palakka stones and small pearl drops."],
  ["Pearl Drop Jhumka", "pearl-drop-jhumka", "earrings", 350, 499, 40, "Dome jhumkas with a pearl drop. Screw-back, comfortable for long wear."],
  ["Peacock Stud Earrings", "peacock-stud-earrings", "earrings", 180, 240, 60, "Small peacock studs for everyday use."],
  ["Temple Mala Long", "temple-mala-long", "harams", 690, 793, 10, "Long temple mala with Lakshmi pendant and mixed stones."],
  ["Bridal Kundan Set", "bridal-kundan-set", "bridal-sets", 2450, 2999, 5, "Full set: necklace, haram, earrings and maang tikka in kundan work."],
  ["Wedding Day Haram Set", "wedding-day-haram-set", "bridal-sets", 1860, 2300, 7, "Haram set with matching earrings and tikka, made for muhurtham sarees."],
  ["Starlight AD Necklace", "starlight-ad-necklace", "american-diamonds", 670, 803, 18, "American diamond necklace with a silver-tone finish."],
  ["AD Solitaire Studs", "ad-solitaire-studs", "american-diamonds", 260, 340, 50, "Round AD studs that go with both western and traditional wear."],
  ["Gold Tone Kada Pair", "gold-tone-kada-pair", "bangles-bracelets", 540, 650, 22, "Pair of kada bangles with fine engraving. Size 2.4 and 2.6 available."],
  ["Silk Thread Bangle Box", "silk-thread-bangle-box", "bangles-bracelets", 299, 380, 35, "Box of 12 silk thread bangles in matching colours."],
  ["Ghungroo Anklet Pair", "ghungroo-anklet-pair", "anklets", 220, 299, 45, "Oxidised anklets with small ghungroo bells."],
  ["Temple Vaddanam", "temple-vaddanam", "hip-belts", 1150, 1399, 6, "Adjustable hip belt with temple motifs, for sarees and lehengas."],
  ["Jada Billai Set", "jada-billai-set", "hair-accessories", 480, 590, 14, "Jadai billai with matching rakodi and kunjalam."],
  ["Everyday Chain Pendant", "everyday-chain-pendant", "daily-wear", 199, 260, 80, "Short chain with a small pendant, skin-friendly and light."],
  ["Mini Hoop Earrings", "mini-hoop-earrings", "daily-wear", 149, 199, 90, "Plain gold-tone mini hoops for everyday use."],
];

async function addColumn(conn, table, column, definition) {
  const [rows] = await conn.query(
    "SELECT COUNT(*) AS n FROM information_schema.columns WHERE table_schema = ? AND table_name = ? AND column_name = ?",
    [dbName, table, column]
  );
  if (!rows[0].n) await conn.query(`ALTER TABLE \`${table}\` ADD COLUMN \`${column}\` ${definition}`);
}

async function main() {
  const conn = await mysql.createConnection({
    host: process.env.DB_HOST || "localhost",
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER || "root",
    password: process.env.DB_PASSWORD || "",
    multipleStatements: true,
    allowPublicKeyRetrieval: /^(localhost|127\.0\.0\.1)$/.test(process.env.DB_HOST || "localhost"),
    ssl: process.env.DB_SSL === "true" ? { minVersion: "TLSv1.2", rejectUnauthorized: true } : undefined,
  });

  // some online databases do not allow creating a database; then DB_NAME must already exist
  try {
    await conn.query(`CREATE DATABASE IF NOT EXISTS \`${dbName}\` CHARACTER SET utf8mb4`);
  } catch (err) {
    console.log(`Could not create database "${dbName}" (${err.message}). Using the existing one.`);
  }
  await conn.query(`USE \`${dbName}\``);

  await conn.query(`
    CREATE TABLE IF NOT EXISTS users (
      id INT AUTO_INCREMENT PRIMARY KEY,
      name VARCHAR(120) NOT NULL,
      email VARCHAR(160) NOT NULL UNIQUE,
      phone VARCHAR(20),
      password_hash VARCHAR(100) NOT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
    CREATE TABLE IF NOT EXISTS categories (
      id INT AUTO_INCREMENT PRIMARY KEY,
      name VARCHAR(80) NOT NULL,
      slug VARCHAR(80) NOT NULL UNIQUE
    );
    CREATE TABLE IF NOT EXISTS products (
      id INT AUTO_INCREMENT PRIMARY KEY,
      category_id INT NOT NULL,
      name VARCHAR(160) NOT NULL,
      slug VARCHAR(180) NOT NULL UNIQUE,
      description TEXT,
      price DECIMAL(10,2) NOT NULL,
      mrp DECIMAL(10,2) NOT NULL,
      stock INT NOT NULL DEFAULT 0,
      image_url VARCHAR(500),
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (category_id) REFERENCES categories(id)
    );
    CREATE TABLE IF NOT EXISTS coupons (
      id INT AUTO_INCREMENT PRIMARY KEY,
      code VARCHAR(30) NOT NULL UNIQUE,
      percent INT NOT NULL,
      min_order DECIMAL(10,2) NOT NULL DEFAULT 0,
      active TINYINT(1) NOT NULL DEFAULT 1
    );
    CREATE TABLE IF NOT EXISTS orders (
      id INT AUTO_INCREMENT PRIMARY KEY,
      user_id INT NOT NULL,
      invoice_no VARCHAR(30),
      subtotal DECIMAL(10,2) NOT NULL,
      discount DECIMAL(10,2) NOT NULL DEFAULT 0,
      shipping DECIMAL(10,2) NOT NULL DEFAULT 0,
      total DECIMAL(10,2) NOT NULL,
      coupon_code VARCHAR(30),
      status VARCHAR(20) NOT NULL DEFAULT 'pending',
      ship_name VARCHAR(120),
      ship_phone VARCHAR(20),
      ship_address VARCHAR(300),
      ship_city VARCHAR(80),
      ship_state VARCHAR(80),
      ship_pincode VARCHAR(10),
      razorpay_order_id VARCHAR(60),
      razorpay_payment_id VARCHAR(60),
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id)
    );
    CREATE TABLE IF NOT EXISTS order_items (
      id INT AUTO_INCREMENT PRIMARY KEY,
      order_id INT NOT NULL,
      product_id INT NOT NULL,
      name VARCHAR(160) NOT NULL,
      price DECIMAL(10,2) NOT NULL,
      qty INT NOT NULL,
      FOREIGN KEY (order_id) REFERENCES orders(id)
    );
  `);

  await conn.query(`
    CREATE TABLE IF NOT EXISTS wishlist (
      user_id INT NOT NULL,
      product_id INT NOT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      PRIMARY KEY (user_id, product_id),
      FOREIGN KEY (user_id) REFERENCES users(id),
      FOREIGN KEY (product_id) REFERENCES products(id)
    )
  `);

  // columns added after the first version: only add them if they are missing
  await addColumn(conn, "orders", "payment_method", "VARCHAR(20) NULL");
  await addColumn(conn, "orders", "payment_ref", "VARCHAR(60) NULL");

  // early test orders were wrongly marked "paid" without any payment; treat them as cash on delivery
  await conn.query(
    "UPDATE orders SET status = 'placed', payment_method = 'cod' WHERE razorpay_payment_id = 'test-mode'"
  );

  for (const [name, slug] of categories) {
    await conn.query("INSERT IGNORE INTO categories (name, slug) VALUES (?, ?)", [name, slug]);
  }
  for (const [name, slug, cat, price, mrp, stock, desc] of products) {
    await conn.query(
      `INSERT IGNORE INTO products (category_id, name, slug, description, price, mrp, stock)
       SELECT id, ?, ?, ?, ?, ?, ? FROM categories WHERE slug = ?`,
      [name, slug, desc, price, mrp, stock, cat]
    );
  }
  await conn.query("INSERT IGNORE INTO coupons (code, percent, min_order) VALUES ('WELCOME10', 10, 300)");

  console.log(`Database "${dbName}" is ready.`);
  await conn.end();
}

main().catch((err) => {
  console.error("Setup failed:", err.message);
  process.exit(1);
});