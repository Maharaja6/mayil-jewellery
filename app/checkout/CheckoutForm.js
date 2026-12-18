"use client";
import Script from "next/script";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import QRCode from "qrcode";
import { useCart } from "@/components/CartProvider";
import { rupees, shippingFor } from "@/lib/format";
import { store } from "@/lib/store";

export default function CheckoutForm({ user, options }) {
  const { items, ready, subtotal, clear } = useCart();
  const router = useRouter();
  const [addr, setAddr] = useState({ name: user.name, phone: user.phone || "", address: "", city: "", state: "Tamil Nadu", pincode: "" });
  const [method, setMethod] = useState("cod");
  const [code, setCode] = useState("");
  const [coupon, setCoupon] = useState(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [upiOrder, setUpiOrder] = useState(null); // { orderId, total } while the QR is on screen

  const set = (k) => (e) => setAddr({ ...addr, [k]: e.target.value });
  const discount = coupon?.ok ? coupon.discount : 0;
  const shipping = shippingFor(subtotal - discount, addr.state);
  const total = subtotal - discount + shipping;

  if (!ready) return <div className="container-x py-12">Loading…</div>;
  if (items.length === 0 && !upiOrder) {
    return (
      <div className="container-x py-16 text-center">
        <p>Your cart is empty.</p>
        <Link href="/search" className="btn mt-4">Browse jewellery</Link>
      </div>
    );
  }

  async function applyCoupon() {
    const res = await fetch("/api/coupon", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code, subtotal }),
    });
    setCoupon(await res.json());
  }

  function done(orderId) {
    clear();
    router.push(`/user/orders/${orderId}?success=1`);
  }

  async function placeOrder(e) {
    e.preventDefault();
    setBusy(true);
    setError("");
    const res = await fetch("/api/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        items: items.map((i) => ({ id: i.id, qty: i.qty })),
        address: addr,
        coupon: coupon?.ok ? coupon.code : "",
        paymentMethod: method,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setBusy(false);
      return setError(data.error);
    }

    if (data.done) return done(data.orderId); // cash on delivery

    if (data.upi) {
      setBusy(false);
      return setUpiOrder({ orderId: data.orderId, total: data.total });
    }

    const rz = new window.Razorpay({
      key: data.razorpay.key,
      amount: data.razorpay.amount,
      currency: "INR",
      order_id: data.razorpay.orderId,
      name: store.name,
      prefill: { name: data.razorpay.name, email: data.razorpay.email, contact: data.razorpay.phone },
      theme: { color: "#0f4c4f" },
      handler: async (response) => {
        const v = await fetch("/api/orders/verify", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ orderId: data.orderId, ...response }),
        });
        if (v.ok) return done(data.orderId);
        setBusy(false);
        setError("Payment went through but we could not confirm it. Please contact us with your order number " + data.orderId);
      },
      modal: { ondismiss: () => setBusy(false) },
    });
    rz.open();
  }

  const methods = [
    { id: "cod", title: "Cash on delivery", note: "Pay in cash when the parcel reaches you.", enabled: true },
    { id: "razorpay", title: "Pay online with Razorpay", note: options.razorpay ? "UPI, cards and net banking." : "Not set up yet.", enabled: options.razorpay },
    { id: "upi", title: "Pay by UPI QR code", note: options.upiId ? "Scan with GPay, PhonePe, Paytm or any UPI app." : "Not set up yet.", enabled: !!options.upiId },
  ];
  const buttonText = busy ? "Please wait…" : method === "cod" ? "Place order" : method === "upi" ? "Show QR code" : "Pay now";

  return (
    <div className="container-x py-8">
      <Script src="https://checkout.razorpay.com/v1/checkout.js" strategy="lazyOnload" />
      <h1 className="text-3xl">Checkout</h1>

      <form onSubmit={placeOrder} className="mt-6 grid gap-8 lg:grid-cols-[1fr_340px]">
        <div className="space-y-6">
          <div className="space-y-4 rounded-lg border border-stone-200 bg-white p-5">
            <h2 className="text-xl">Delivery address</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <input className="field" placeholder="Full name" value={addr.name} onChange={set("name")} required />
              <input className="field" placeholder="Mobile number" value={addr.phone} onChange={set("phone")} required />
            </div>
            <input className="field" placeholder="House number, street, area" value={addr.address} onChange={set("address")} required />
            <div className="grid gap-4 sm:grid-cols-3">
              <input className="field" placeholder="City" value={addr.city} onChange={set("city")} required />
              <input className="field" placeholder="State" value={addr.state} onChange={set("state")} required />
              <input className="field" placeholder="Pincode" inputMode="numeric" maxLength={6} value={addr.pincode} onChange={set("pincode")} required />
            </div>
          </div>

          <div className="rounded-lg border border-stone-200 bg-white p-5">
            <h2 className="mb-3 text-xl">Payment method</h2>
            <div className="space-y-2">
              {methods.map((m) => (
                <label
                  key={m.id}
                  className={`flex items-start gap-3 rounded-md border p-3 ${m.enabled ? "cursor-pointer" : "cursor-not-allowed opacity-50"} ${method === m.id ? "border-peacock bg-peacock-light" : "border-stone-200"}`}
                >
                  <input type="radio" name="method" className="mt-1" checked={method === m.id} disabled={!m.enabled} onChange={() => setMethod(m.id)} />
                  <span>
                    <span className="block font-medium">{m.title}</span>
                    <span className="block text-sm text-stone-600">{m.note}</span>
                  </span>
                </label>
              ))}
            </div>
          </div>
        </div>

        <aside className="h-fit space-y-3 rounded-lg border border-stone-200 bg-white p-5 text-sm">
          <h2 className="text-xl">Order summary</h2>
          <ul className="space-y-1">
            {items.map((i) => (
              <li key={i.id} className="flex justify-between gap-3">
                <span>{i.name} × {i.qty}</span>
                <span>{rupees(i.price * i.qty)}</span>
              </li>
            ))}
          </ul>

          <div className="flex gap-2 border-t border-stone-200 pt-3">
            <input className="field" placeholder="Coupon code" value={code} onChange={(e) => setCode(e.target.value)} />
            <button type="button" className="btn-outline" onClick={applyCoupon}>Apply</button>
          </div>
          {coupon && <p className={coupon.ok ? "text-peacock" : "text-red-600"}>{coupon.message}</p>}

          <div className="flex justify-between"><span>Subtotal</span><span>{rupees(subtotal)}</span></div>
          {discount > 0 && <div className="flex justify-between text-peacock"><span>Discount</span><span>− {rupees(discount)}</span></div>}
          <div className="flex justify-between"><span>Shipping</span><span>{shipping ? rupees(shipping) : "Free"}</span></div>
          <div className="flex justify-between border-t border-stone-200 pt-3 text-base font-semibold"><span>Total</span><span>{rupees(total)}</span></div>

          {error && <p className="text-red-600">{error}</p>}
          <button className="btn w-full" disabled={busy}>{buttonText}</button>
        </aside>
      </form>

      {upiOrder && (
        <UpiPanel
          upiId={options.upiId}
          order={upiOrder}
          onClose={() => setUpiOrder(null)}
          onConfirmed={() => done(upiOrder.orderId)}
        />
      )}
    </div>
  );
}

// QR code popup. The amount is already filled in, so the customer only has to scan and pay.
function UpiPanel({ upiId, order, onClose, onConfirmed }) {
  const [qr, setQr] = useState("");
  const [utr, setUtr] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const link =
    `upi://pay?pa=${encodeURIComponent(upiId)}&pn=${encodeURIComponent(store.name)}` +
    `&am=${order.total.toFixed(2)}&cu=INR&tn=${encodeURIComponent("Order " + order.orderId)}`;

  useEffect(() => {
    QRCode.toDataURL(link, { width: 260, margin: 1 }).then(setQr);
  }, [link]);

  async function confirm(e) {
    e.preventDefault();
    setBusy(true);
    setError("");
    const res = await fetch("/api/orders/confirm-upi", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ orderId: order.orderId, utr }),
    });
    const data = await res.json();
    setBusy(false);
    if (!res.ok) return setError(data.error);
    onConfirmed();
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" role="dialog" aria-modal="true">
      <form onSubmit={confirm} className="max-h-full w-full max-w-sm overflow-auto rounded-lg bg-white p-6 text-center">
        <h2 className="text-xl">Scan and pay {rupees(order.total)}</h2>
        {qr ? <img src={qr} alt="UPI QR code" className="mx-auto mt-3 h-64 w-64" /> : <div className="mx-auto mt-3 h-64 w-64 bg-stone-100" />}
        <p className="mt-2 text-sm text-stone-600">UPI ID: <span className="font-mono">{upiId}</span></p>
        <a href={link} className="mt-2 inline-block text-sm text-peacock underline md:hidden">Open in my UPI app</a>

        <p className="mt-4 text-left text-sm">After paying, type the 12 digit UPI reference number (UTR) shown in your payment app, then press the button.</p>
        <input
          className="field mt-2"
          placeholder="12 digit UTR number"
          inputMode="numeric"
          maxLength={12}
          value={utr}
          onChange={(e) => setUtr(e.target.value.replace(/\D/g, ""))}
          required
        />
        {error && <p className="mt-2 text-left text-sm text-red-600">{error}</p>}
        <button className="btn mt-3 w-full" disabled={busy}>{busy ? "Please wait…" : "I have paid"}</button>
        <button type="button" onClick={onClose} className="mt-2 text-sm text-stone-500 underline">Go back without paying</button>
      </form>
    </div>
  );
}
