import { NextResponse } from "next/server";
import { one } from "@/lib/db";
import { getUser } from "@/lib/auth";
import { finalizeOrder } from "@/lib/orders";

// The customer says "I have paid" after scanning the QR. We cannot see the bank,
// so we keep the UPI reference number and the shop owner checks it against the bank app.
export async function POST(req) {
  const user = await getUser();
  if (!user) return NextResponse.json({ error: "Please log in" }, { status: 401 });

  const { orderId, utr } = await req.json();
  const ref = String(utr || "").trim();
  if (!/^\d{12}$/.test(ref)) {
    return NextResponse.json({ error: "Enter the 12 digit UPI reference number (UTR) from your payment app" }, { status: 400 });
  }
  const order = await one("SELECT id FROM orders WHERE id = ? AND user_id = ? AND payment_method = 'upi'", [orderId, user.id]);
  if (!order) return NextResponse.json({ error: "Order not found" }, { status: 404 });

  const ok = await finalizeOrder(order.id, { status: "confirmed", method: "upi", ref });
  if (!ok) return NextResponse.json({ error: "This order is already confirmed" }, { status: 409 });
  return NextResponse.json({ ok: true, orderId: order.id });
}
