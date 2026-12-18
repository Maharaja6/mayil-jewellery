"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useCart } from "./CartProvider";

export default function AddToCart({ product, showQty = false }) {
  const { add } = useCart();
  const router = useRouter();
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const soldOut = product.stock < 1;

  function handleAdd(goToCart) {
    add(product, qty);
    if (goToCart) return router.push("/cart");
    setAdded(true);
    setTimeout(() => setAdded(false), 1500);
  }

  if (soldOut) return <button className="btn w-full" disabled>Sold out</button>;

  return (
    <div className="flex flex-wrap items-center gap-3">
      {showQty && (
        <div className="flex items-center rounded-md border border-stone-300 bg-white">
          <button type="button" className="px-3 py-2" onClick={() => setQty((q) => Math.max(1, q - 1))} aria-label="Decrease">−</button>
          <span className="w-8 text-center text-sm">{qty}</span>
          <button type="button" className="px-3 py-2" onClick={() => setQty((q) => Math.min(product.stock, q + 1))} aria-label="Increase">+</button>
        </div>
      )}
      <button type="button" className={showQty ? "btn-outline" : "btn w-full"} onClick={() => handleAdd(false)}>
        {added ? "Added to cart" : "Add to cart"}
      </button>
      {showQty && <button type="button" className="btn" onClick={() => handleAdd(true)}>Buy now</button>}
    </div>
  );
}
