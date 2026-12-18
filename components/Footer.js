import Link from "next/link";
import { store } from "@/lib/store";

export default function Footer() {
  return (
    <footer className="mt-16 bg-peacock-dark text-sm text-white/80">
      <div className="container-x grid gap-8 py-10 sm:grid-cols-3">
        <div>
          <p className="font-display text-xl text-white">{store.name}</p>
          <p className="mt-2 max-w-xs">{store.tagline}, shipped across India.</p>
          <address className="mt-4 not-italic leading-relaxed">
            {store.addressLines.map((l) => <span key={l} className="block">{l}</span>)}
          </address>
          <p className="mt-3">
            <a href={`tel:${store.phone.replace(/\s/g, "")}`}>{store.phone}</a><br />
            <a href={`mailto:${store.email}`}>{store.email}</a>
          </p>
          <p className="mt-2">{store.hours}</p>
          <p className="mt-3 flex gap-4">
            <a href={`https://wa.me/${store.whatsapp}`} target="_blank" rel="noreferrer" className="underline">WhatsApp</a>
            <a href={store.instagram} target="_blank" rel="noreferrer" className="underline">Instagram</a>
            <a href={store.youtube} target="_blank" rel="noreferrer" className="underline">YouTube</a>
          </p>
        </div>
        <div>
          <p className="mb-2 font-semibold text-white">Policies</p>
          <ul className="space-y-1">
            <li><Link href="/policy/shipping-policy">Shipping policy</Link></li>
            <li><Link href="/policy/refund-policy">Returns and replacements</Link></li>
            <li><Link href="/policy/privacy-policy">Privacy policy</Link></li>
            <li><Link href="/policy/terms-and-conditions">Terms and conditions</Link></li>
          </ul>
        </div>
        <div>
          <p className="mb-2 font-semibold text-white">My account</p>
          <ul className="space-y-1">
            <li><Link href="/user/my-orders">My orders</Link></li>
            <li><Link href="/wishlist">Wishlist</Link></li>
            <li><Link href="/cart">Cart</Link></li>
            <li><Link href="/auth/login">Log in</Link></li>
          </ul>
        </div>
      </div>
      <p className="border-t border-white/10 py-4 text-center text-xs">© {new Date().getFullYear()} {store.name}. All rights reserved.</p>
    </footer>
  );
}
