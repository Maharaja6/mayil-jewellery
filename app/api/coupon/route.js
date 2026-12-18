import { NextResponse } from "next/server";
import { checkCoupon } from "@/lib/coupon";

export async function POST(req) {
  const { code, subtotal } = await req.json();
  return NextResponse.json(await checkCoupon(code, Number(subtotal) || 0));
}
