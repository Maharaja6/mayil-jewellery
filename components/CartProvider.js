"use client";
import { createContext, useContext, useEffect, useState } from "react";

const CartContext = createContext(null);
export const useCart = () => useContext(CartContext);

// The cart lives in the browser. Prices are checked again on the server when an order is placed.
export default function CartProvider({ children }) {
  const [items, setItems] = useState([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      setItems(JSON.parse(localStorage.getItem("mj_cart") || "[]"));
    } catch {}
    setReady(true);
  }, []);

  useEffect(() => {
    if (ready) localStorage.setItem("mj_cart", JSON.stringify(items));
  }, [items, ready]);

  function add(product, qty = 1) {
    setItems((cur) => {
      const found = cur.find((i) => i.id === product.id);
      if (found) {
        return cur.map((i) => (i.id === product.id ? { ...i, qty: Math.min(i.qty + qty, product.stock || 99) } : i));
      }
      const { id, slug, name, price, mrp, image_url, stock } = product;
      return [...cur, { id, slug, name, price, mrp, image_url, stock, qty }];
    });
  }
  const setQty = (id, qty) =>
    setItems((cur) => cur.map((i) => (i.id === id ? { ...i, qty: Math.max(1, Math.min(qty, i.stock || 99)) } : i)));
  const remove = (id) => setItems((cur) => cur.filter((i) => i.id !== id));
  const clear = () => setItems([]);

  const count = items.reduce((n, i) => n + i.qty, 0);
  const subtotal = items.reduce((n, i) => n + i.qty * i.price, 0);

  return (
    <CartContext.Provider value={{ items, ready, count, subtotal, add, setQty, remove, clear }}>
      {children}
    </CartContext.Provider>
  );
}
