import { notFound, redirect } from "next/navigation";
import { getUser } from "@/lib/auth";
import { one, query } from "@/lib/db";
import { rupees, STORE_NAME, statusInfo, methodLabel } from "@/lib/format";
import { CANCELLABLE } from "@/lib/orders";
import CancelOrderButton from "@/components/CancelOrderButton";
import PrintButton from "./PrintButton";

export const metadata = { title: "Order details" };

// order details page that doubles as the printable invoice
export default async function OrderPage({ params, searchParams }) {
  const user = await getUser();
  if (!user) redirect(`/auth/login?next=/user/orders/${params.id}`);
  const order = await one("SELECT * FROM orders WHERE id = ? AND user_id = ?", [params.id, user.id]);
  if (!order) notFound();
  const items = await query("SELECT * FROM order_items WHERE order_id = ?", [order.id]);

  return (
    <div className="container-x max-w-3xl py-8">
      <div className="no-print mb-6 rounded-lg bg-peacock-light p-4 text-sm">
        {searchParams.success && order.status !== "cancelled" && (
          <p className="mb-1 text-lg font-semibold text-peacock">Order placed successfully 🎉</p>
        )}
        {order.status === "placed" && <p>We will pack your order in 1 to 2 days. Please keep {rupees(order.total)} ready to pay in cash when it is delivered.</p>}
        {order.status === "confirmed" && <p>We have your UPI reference ({order.payment_ref}). We will match it with our bank account and pack your order.</p>}
        {order.status === "paid" && <p>Payment received. We will pack your order in 1 to 2 days.</p>}
        {order.status === "cancelled" && <p>This order was cancelled.</p>}
        {order.status === "pending" && <p>This order is waiting for payment.</p>}
      </div>

      <div className="rounded-lg border border-stone-200 bg-white p-6">
        <div className="flex flex-wrap justify-between gap-4">
          <div>
            <p className="font-display text-2xl text-peacock">{STORE_NAME}</p>
            <p className="text-sm text-stone-500">Invoice {order.invoice_no || "(pending)"}</p>
            <p className={`mt-2 inline-block rounded-full px-3 py-1 text-xs font-semibold ${(statusInfo[order.status] || statusInfo.pending).color}`}>{(statusInfo[order.status] || statusInfo.pending).label}</p>
          </div>
          <div className="text-right text-sm">
            <p>Order #{order.id}</p>
            <p>{methodLabel[order.payment_method] || ""}</p>
            <p>{new Date(order.created_at).toLocaleDateString("en-IN", { dateStyle: "long" })}</p>
          </div>
        </div>

        <div className="mt-6 text-sm">
          <p className="font-semibold">Ship to</p>
          <p>{order.ship_name} · {order.ship_phone}</p>
          <p>{order.ship_address}, {order.ship_city}, {order.ship_state} {order.ship_pincode}</p>
        </div>

        <table className="mt-6 w-full text-sm">
          <thead>
            <tr className="border-b border-stone-300 text-left">
              <th className="py-2">Item</th><th>Qty</th><th className="text-right">Price</th><th className="text-right">Amount</th>
            </tr>
          </thead>
          <tbody>
            {items.map((i) => (
              <tr key={i.id} className="border-b border-stone-100">
                <td className="py-2">{i.name}</td>
                <td>{i.qty}</td>
                <td className="text-right">{rupees(i.price)}</td>
                <td className="text-right">{rupees(i.price * i.qty)}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="ml-auto mt-4 w-56 space-y-1 text-sm">
          <div className="flex justify-between"><span>Subtotal</span><span>{rupees(order.subtotal)}</span></div>
          {order.discount > 0 && <div className="flex justify-between"><span>Discount ({order.coupon_code})</span><span>− {rupees(order.discount)}</span></div>}
          <div className="flex justify-between"><span>Shipping</span><span>{order.shipping ? rupees(order.shipping) : "Free"}</span></div>
          <div className="flex justify-between border-t border-stone-300 pt-1 font-semibold"><span>Total</span><span>{rupees(order.total)}</span></div>
        </div>
      </div>

      <div className="no-print mt-4 flex flex-wrap items-center gap-3">
        <PrintButton />
        {CANCELLABLE.includes(order.status) && <CancelOrderButton orderId={order.id} />}
      </div>
    </div>
  );
}
