import { NextResponse } from "next/server";
import { getUser } from "@/lib/auth";
import { cancelOrder } from "@/lib/orders";

export async function POST(req) {
  const user = await getUser();
  if (!user) return NextResponse.json({ error: "Please log in" }, { status: 401 });
  const { orderId } = await req.json();
  const ok = await cancelOrder(Number(orderId), user.id);
  if (!ok) return NextResponse.json({ error: "This order can no longer be cancelled" }, { status: 400 });
  return NextResponse.json({ ok: true });
}
