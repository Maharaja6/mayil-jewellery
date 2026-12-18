export const STORE_NAME = process.env.NEXT_PUBLIC_STORE_NAME || "Mayil Jewellery";

export function rupees(n) {
  return "₹" + Number(n).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export function discountPercent(price, mrp) {
  if (!mrp || mrp <= price) return 0;
  return Math.round(((mrp - price) / mrp) * 100);
}

// shipping: free above 999, otherwise flat; a bit cheaper inside Tamil Nadu
export function shippingFor(subtotal, state) {
  if (subtotal >= 999) return 0;
  return /tamil\s*nadu/i.test(state || "") ? 50 : 80;
}

export const statusInfo = {
  pending: { label: "Awaiting payment", color: "bg-stone-200 text-stone-700" },
  placed: { label: "Placed · pay on delivery", color: "bg-gold-light text-stone-800" },
  confirmed: { label: "Confirmed · payment being verified", color: "bg-blue-100 text-blue-800" },
  paid: { label: "Paid", color: "bg-green-100 text-green-800" },
  cancelled: { label: "Cancelled", color: "bg-red-100 text-red-700" },
};

export const methodLabel = { cod: "Cash on delivery", razorpay: "Razorpay", upi: "UPI QR" };
