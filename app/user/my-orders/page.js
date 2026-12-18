import Link from "next/link";
import { redirect } from "next/navigation";
import CancelOrderButton from "@/components/CancelOrderButton";
import { getUser } from "@/lib/auth";
import { query } from "@/lib/db";
import { rupees, statusInfo, methodLabel } from "@/lib/format";
import { CANCELLABLE } from "@/lib/orders";

export const metadata = { title: "My orders" };

export default async function MyOrders() {
  const user = await getUser();
  if (!user) redirect("/auth/login?next=/user/my-orders");
  const orders = await query("SELECT * FROM orders WHERE user_id = ? AND status <> 'pending' ORDER BY id DESC", [user.id]);

  return (
    <div className="container-x py-8">
      <h1 className="text-3xl">My orders</h1>
      {orders.length === 0 ? (
        <p className="mt-6 text-stone-600">You have not placed an order yet. <Link href="/search" className="text-peacock underline">Start shopping</Link></p>
      ) : (
        <ul className="mt-6 space-y-3">
          {orders.map((o) => {
            const st = statusInfo[o.status] || statusInfo.pending;
            return (
              <li key={o.id} className="rounded-lg border border-stone-200 bg-white p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <Link href={`/user/orders/${o.id}`} className="font-medium hover:text-peacock">Order #{o.id}</Link>
                  <span className={`rounded-full px-3 py-1 text-xs font-semibold ${st.color}`}>{st.label}</span>
                </div>
                <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-sm text-stone-600">
                  <span>{new Date(o.created_at).toLocaleDateString("en-IN")} · {methodLabel[o.payment_method] || "—"}</span>
                  <span className="font-semibold text-ink">{rupees(o.total)}</span>
                </div>
                <div className="mt-3 flex flex-wrap items-center gap-3">
                  <Link href={`/user/orders/${o.id}`} className="text-sm text-peacock underline">View details and invoice</Link>
                  {CANCELLABLE.includes(o.status) && <CancelOrderButton orderId={o.id} />}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
