"use client";
import { createContext, useContext, useState } from "react";
import { usePathname, useRouter } from "next/navigation";

const WishlistContext = createContext(null);
export const useWishlist = () => useContext(WishlistContext);

export default function WishlistProvider({ initialIds, loggedIn, children }) {
  const [ids, setIds] = useState(initialIds);
  const router = useRouter();
  const pathname = usePathname();

  async function toggle(productId) {
    if (!loggedIn) return router.push(`/auth/login?next=${encodeURIComponent(pathname)}`);
    const had = ids.includes(productId);
    setIds((cur) => (had ? cur.filter((i) => i !== productId) : [...cur, productId])); // update the heart straight away
    const res = await fetch("/api/wishlist", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ productId }),
    });
    if (!res.ok) setIds((cur) => (had ? [...cur, productId] : cur.filter((i) => i !== productId))); // undo on failure
    else if (pathname === "/wishlist") router.refresh();
  }

  return <WishlistContext.Provider value={{ ids, toggle, has: (id) => ids.includes(id) }}>{children}</WishlistContext.Provider>;
}
