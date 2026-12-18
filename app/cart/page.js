"use client";
import Link from "next/link";
import { useCart } from "@/components/CartProvider";
import ProductImage from "@/components/ProductImage";
import { rupees } from "@/lib/format";

export default function CartPage() {
  const { items, ready, subtotal, setQty, remove } = useCart();

  if (!ready) return <div className="container-x py-12">Loading your cart…</div>;

  if (items.length === 0) {
    return (
      <div className="container-x py-16 text-center">
        <h1 className="text-3xl">Your cart is empty</h1>
        <p className="mt-2 text-stone-600">Pick something you like and it will show up here.</p>
        <Link href="/search" className="btn mt-6">Browse jewellery</Link>
      </div>
    );
  }

  return (
    <div className="container-x py-8">
      <h1 className="text-3xl">Your cart</h1>
      <div className="mt-6 grid gap-8 lg:grid-cols-[1fr_320px]">
        <ul className="divide-y divide-stone-200 rounded-lg border border-stone-200 bg-white">
          {items.map((i) => (
            <li key={i.id} className="flex gap-4 p-4">
              <ProductImage product={i} className="h-20 w-20 shrink-0 rounded" />
              <div className="flex-1">
                <Link href={`/product/${i.slug}`} className="font-medium hover:text-peacock">{i.name}</Link>
                <p className="text-sm text-stone-500">{rupees(i.price)} each</p>
                <div className="mt-2 flex items-center gap-4 text-sm">
                  <div className="flex items-center rounded border border-stone-300">
                    <button className="px-2.5 py-1" onClick={() => setQty(i.id, i.qty - 1)} aria-label="Decrease">−</button>
                    <span className="w-7 text-center">{i.qty}</span>
                    <button className="px-2.5 py-1" onClick={() => setQty(i.id, i.qty + 1)} aria-label="Increase">+</button>
                  </div>
                  <button className="text-red-600 underline" onClick={() => remove(i.id)}>Remove</button>
                </div>
              </div>
              <p className="font-semibold">{rupees(i.price * i.qty)}</p>
            </li>
          ))}
        </ul>

        <aside className="h-fit rounded-lg border border-stone-200 bg-white p-5">
          <div className="flex justify-between"><span>Subtotal</span><span className="font-semibold">{rupees(subtotal)}</span></div>
          <p className="mt-1 text-xs text-stone-500">Shipping and coupon are added at checkout.</p>
          <Link href="/checkout" className="btn mt-5 w-full">Go to checkout</Link>
        </aside>
      </div>
    </div>
  );
}
