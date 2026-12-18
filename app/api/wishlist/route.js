import { NextResponse } from "next/server";
import { one, query } from "@/lib/db";
import { getUser } from "@/lib/auth";

// toggles a product in the wishlist: adds it if missing, removes it if already there
export async function POST(req) {
  const user = await getUser();
  if (!user) return NextResponse.json({ error: "Please log in" }, { status: 401 });
  const productId = Number((await req.json()).productId);
  if (!productId) return NextResponse.json({ error: "Bad request" }, { status: 400 });

  const exists = await one("SELECT 1 AS x FROM wishlist WHERE user_id = ? AND product_id = ?", [user.id, productId]);
  if (exists) {
    await query("DELETE FROM wishlist WHERE user_id = ? AND product_id = ?", [user.id, productId]);
    return NextResponse.json({ wished: false });
  }
  await query("INSERT IGNORE INTO wishlist (user_id, product_id) VALUES (?, ?)", [user.id, productId]);
  return NextResponse.json({ wished: true });
}
