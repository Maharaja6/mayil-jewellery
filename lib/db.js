import mysql from "mysql2/promise";

// one pool shared by every request (kept on global so hot reload doesn't open new ones)
const globalForDb = globalThis;

const host = process.env.DB_HOST || "localhost";

export const pool =
  globalForDb.__pool ||
  mysql.createPool({
    host,
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER || "root",
    password: process.env.DB_PASSWORD || "",
    database: process.env.DB_NAME || "mayil_jewellery",
    waitForConnections: true,
    // on a hosting platform every server instance has its own pool, so keep it small there (DB_POOL_SIZE=3)
    connectionLimit: Number(process.env.DB_POOL_SIZE || 10),
    decimalNumbers: true,
    allowPublicKeyRetrieval: /^(localhost|127\.0\.0\.1)$/.test(host),
    // cloud databases (TiDB Cloud and others) only accept encrypted connections: set DB_SSL=true
    ssl: process.env.DB_SSL === "true" ? { minVersion: "TLSv1.2", rejectUnauthorized: true } : undefined,
  });

if (process.env.NODE_ENV !== "production") globalForDb.__pool = pool;

export async function query(sql, params = []) {
  const [rows] = await pool.query(sql, params);
  return rows;
}

export async function one(sql, params = []) {
  const rows = await query(sql, params);
  return rows[0] || null;
}