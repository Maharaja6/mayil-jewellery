import { NextResponse } from "next/server";
import { pool } from "@/lib/db";
import { getUser } from "@/lib/auth";
import { checkCoupon } from "@/lib/coupon";
import { shippingFor } from "@/lib/format";
import { finalizeOrder } from "@/lib/orders";

export async function POST(req) {
  const user = await getUser();
  if (!user) return NextResponse.json({ error: "Please log in to place an order" }, { status: 401 });

  const { items, address, coupon, paymentMethod } = await req.json();
  const a = address || {};
  const keyId = process.env.RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_KEY_SECRET;

  if (!["cod", "razorpay", "upi"].includes(paymentMethod)) {
    return NextResponse.json({ error: "Please choose a payment option" }, { status: 400 });
  }
  if (paymentMethod === "razorpay" && (!keyId || !keySecret)) {
    return NextResponse.json({ error: "Razorpay is not set up on this store yet. Choose another option." }, { status: 400 });
  }
  if (paymentMethod === "upi" && !process.env.NEXT_PUBLIC_UPI_ID) {
    return NextResponse.json({ error: "UPI payment is not set up on this store yet. Choose another option." }, { status: 400 });
  }
  if (!items?.length) return NextResponse.json({ error: "Your cart is empty" }, { status: 400 });
  if (![a.name, a.phone, a.address, a.city, a.state, a.pincode].every((v) => v && String(v).trim())) {
    return NextResponse.json({ error: "Please fill in the full delivery address" }, { status: 400 });
  }
  if (!/^\d{6}$/.test(a.pincode)) return NextResponse.json({ error: "Pincode should be 6 digits" }, { status: 400 });

  // prices always come from the database, never from the browser
  const ids = items.map((i) => Number(i.id));
  const [products] = await pool.query("SELECT id, name, price, stock FROM products WHERE id IN (?)", [ids]);
  const lines = [];
  for (const item of items) {
    const p = products.find((x) => x.id === Number(item.id));
    const qty = Math.max(1, Number(item.qty) || 1);
    if (!p) return NextResponse.json({ error: "One of the items is no longer available" }, { status: 400 });
    if (p.stock < qty) return NextResponse.json({ error: `Only ${p.stock} of "${p.name}" left in stock` }, { status: 400 });
    lines.push({ ...p, qty });
  }

  const subtotal = lines.reduce((n, l) => n + l.price * l.qty, 0);
  const c = coupon ? await checkCoupon(coupon, subtotal) : { ok: false, discount: 0 };
  const discount = c.ok ? c.discount : 0;
  const shipping = shippingFor(subtotal - discount, a.state);
  const total = Math.round((subtotal - discount + shipping) * 100) / 100;

  // the order is saved as "pending" first; it only becomes real once payment/COD is settled
  const conn = await pool.getConnection();
  let orderId;
  try {
    await conn.beginTransaction();
    const [res] = await conn.query(
      `INSERT INTO orders (user_id, subtotal, discount, shipping, total, coupon_code, status, payment_method,
         ship_name, ship_phone, ship_address, ship_city, ship_state, ship_pincode)
       VALUES (?, ?, ?, ?, ?, ?, 'pending', ?, ?, ?, ?, ?, ?, ?)`,
      [user.id, subtotal, discount, shipping, total, c.ok ? c.code : null, paymentMethod,
       a.name, a.phone, a.address, a.city, a.state, a.pincode]
    );
    orderId = res.insertId;
    for (const l of lines) {
      await conn.query("INSERT INTO order_items (order_id, product_id, name, price, qty) VALUES (?, ?, ?, ?, ?)",
        [orderId, l.id, l.name, l.price, l.qty]);
    }
    await conn.commit();
  } catch (err) {
    await conn.rollback();
    console.error(err);
    return NextResponse.json({ error: "Could not save your order. Please try again." }, { status: 500 });
  } finally {
    conn.release();
  }

  if (paymentMethod === "cod") {
    await finalizeOrder(orderId, { status: "placed", method: "cod" });
    return NextResponse.json({ orderId, done: true });
  }

  if (paymentMethod === "upi") {
    return NextResponse.json({ orderId, total, upi: true });
  }

  const rz = await fetch("https://api.razorpay.com/v1/orders", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: "Basic " + Buffer.from(`${keyId}:${keySecret}`).toString("base64"),
    },
    body: JSON.stringify({ amount: Math.round(total * 100), currency: "INR", receipt: `order_${orderId}` }),
  });
  const rzOrder = await rz.json();
  if (!rz.ok) {
    console.error("Razorpay error:", rzOrder);
    return NextResponse.json({ error: "Payment gateway is not responding. Please try again." }, { status: 502 });
  }
  await pool.query("UPDATE orders SET razorpay_order_id = ? WHERE id = ?", [rzOrder.id, orderId]);

  return NextResponse.json({
    orderId,
    razorpay: { key: keyId, orderId: rzOrder.id, amount: rzOrder.amount, name: user.name, email: user.email, phone: a.phone },
  });
}
