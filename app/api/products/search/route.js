import { NextResponse } from "next/server";
import { query } from "@/lib/db";

export async function GET(req) {
  const q = (new URL(req.url).searchParams.get("q") || "").trim();
  if (q.length < 2) return NextResponse.json([]);
  const rows = await query(
    "SELECT id, name, slug, price FROM products WHERE name LIKE ? ORDER BY name LIMIT 8",
    [`%${q}%`]
  );
  return NextResponse.json(rows);
}
