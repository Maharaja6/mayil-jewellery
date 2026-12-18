import crypto from "crypto";
import { NextResponse } from "next/server";
import { one } from "@/lib/db";
import { getUser } from "@/lib/auth";
import { finalizeOrder } from "@/lib/orders";

// called by the browser after Razorpay reports success; we re-check the signature here
export async function POST(req) {
  const user = await getUser();
  if (!user) return NextResponse.json({ error: "Please log in" }, { status: 401 });

  const { orderId, razorpay_order_id, razorpay_payment_id, razorpay_signature } = await req.json();
  const order = await one("SELECT * FROM orders WHERE id = ? AND user_id = ?", [orderId, user.id]);
  if (!order || order.razorpay_order_id !== razorpay_order_id) {
    return NextResponse.json({ error: "Order not found" }, { status: 404 });
  }

  const expected = crypto
    .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET || "")
    .update(`${razorpay_order_id}|${razorpay_payment_id}`)
    .digest("hex");
  if (expected !== razorpay_signature) {
    return NextResponse.json({ error: "Payment could not be verified" }, { status: 400 });
  }

  await finalizeOrder(order.id, { status: "paid", method: "razorpay", ref: razorpay_payment_id });
  return NextResponse.json({ ok: true, orderId: order.id });
}
