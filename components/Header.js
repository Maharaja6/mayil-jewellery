"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useCart } from "./CartProvider";
import { useWishlist } from "./WishlistProvider";
import { rupees } from "@/lib/format";

export default function Header({ storeName, categories, user }) {
  const { count } = useCart();
  const wishlist = useWishlist();
  const router = useRouter();
  const [q, setQ] = useState("");
  const [results, setResults] = useState([]);
  const [open, setOpen] = useState(false);
  const [menu, setMenu] = useState(false);
  const boxRef = useRef(null);

  // live search: wait a moment after typing stops, then ask the API
  useEffect(() => {
    if (q.trim().length < 2) return setResults([]);
    const t = setTimeout(async () => {
      const res = await fetch(`/api/products/search?q=${encodeURIComponent(q.trim())}`);
      if (res.ok) setResults(await res.json());
    }, 250);
    return () => clearTimeout(t);
  }, [q]);

  useEffect(() => {
    const close = (e) => boxRef.current && !boxRef.current.contains(e.target) && setOpen(false);
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);

  function submit(e) {
    e.preventDefault();
    setOpen(false);
    router.push(`/search?q=${encodeURIComponent(q.trim())}`);
  }

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.refresh();
    router.push("/");
  }

  return (
    <header className="sticky top-0 z-40 border-b border-stone-200 bg-white">
      <div className="bg-peacock py-1.5 text-center text-xs text-white">
        Free shipping above ₹999 · Use code WELCOME10 on your first order
      </div>

      <div className="container-x flex items-center gap-4 py-3">
        <button className="md:hidden" onClick={() => setMenu(!menu)} aria-label="Menu">
          <svg width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M3 6h18M3 12h18M3 18h18" /></svg>
        </button>

        <Link href="/" className="font-display text-2xl text-peacock">{storeName}</Link>

        <form onSubmit={submit} className="relative hidden flex-1 md:block" ref={boxRef}>
          <input
            value={q}
            onChange={(e) => { setQ(e.target.value); setOpen(true); }}
            onFocus={() => setOpen(true)}
            placeholder="Search for necklaces, jhumkas, bangles"
            className="field"
          />
          {open && results.length > 0 && (
            <ul className="absolute left-0 right-0 top-full mt-1 max-h-96 overflow-auto rounded-md border border-stone-200 bg-white shadow-lg">
              {results.map((p) => (
                <li key={p.id}>
                  <Link href={`/product/${p.slug}`} onClick={() => setOpen(false)} className="flex justify-between gap-3 px-3 py-2 text-sm hover:bg-peacock-light">
                    <span>{p.name}</span>
                    <span className="text-stone-500">{rupees(p.price)}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </form>

        <nav className="ml-auto flex items-center gap-5 text-sm">
          {user ? (
            <div className="group relative">
              <button className="font-medium">{user.name.split(" ")[0]}</button>
              <div className="invisible absolute right-0 top-full w-40 rounded-md border border-stone-200 bg-white py-1 shadow-lg group-hover:visible">
                <Link href="/user/my-orders" className="block px-3 py-2 hover:bg-peacock-light">My orders</Link>
                <button onClick={logout} className="block w-full px-3 py-2 text-left hover:bg-peacock-light">Log out</button>
              </div>
            </div>
          ) : (
            <Link href="/auth/login" className="font-medium">Log in</Link>
          )}
          <Link href="/wishlist" className="relative font-medium" aria-label="Wishlist">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="inline">
              <path d="M12 21s-7.5-4.6-9.6-9.2C.8 8.3 2.7 4.5 6.3 4.5c2 0 3.5 1 4.5 2.5.3.4.5.4.8 0 1-1.5 2.5-2.5 4.5-2.5 3.6 0 5.5 3.8 3.9 7.3C19.5 16.4 12 21 12 21z" />
            </svg>
            {wishlist.ids.length > 0 && (
              <span className="absolute -right-3 -top-2 flex h-5 w-5 items-center justify-center rounded-full bg-gold text-xs text-white">{wishlist.ids.length}</span>
            )}
          </Link>
          <Link href="/cart" className="relative font-medium">
            Cart
            {count > 0 && (
              <span className="absolute -right-4 -top-2 flex h-5 w-5 items-center justify-center rounded-full bg-gold text-xs text-white">{count}</span>
            )}
          </Link>
        </nav>
      </div>

      {/* category bar: dropdown on desktop, drawer-style list on mobile */}
      <div className="hidden border-t border-stone-100 md:block">
        <ul className="container-x flex flex-wrap gap-x-6 gap-y-1 py-2 text-sm">
          <li><Link href="/search" className="font-medium text-peacock">All jewellery</Link></li>
          {categories.map((c) => (
            <li key={c.id}>
              <Link href={`/search?category=${c.slug}`} className="hover:text-peacock">{c.name}</Link>
            </li>
          ))}
        </ul>
      </div>

      {menu && (
        <div className="border-t border-stone-100 bg-white md:hidden">
          <form onSubmit={submit} className="p-3">
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search jewellery" className="field" />
          </form>
          <ul className="px-4 pb-3 text-sm">
            {categories.map((c) => (
              <li key={c.id}>
                <Link href={`/search?category=${c.slug}`} onClick={() => setMenu(false)} className="block py-2">{c.name}</Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </header>
  );
}
