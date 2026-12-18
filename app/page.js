import Link from "next/link";
import ProductCard from "@/components/ProductCard";
import ProductImage from "@/components/ProductImage";
import ReviewSlider from "@/components/ReviewSlider";
import WelcomeOffer from "@/components/WelcomeOffer";
import { query } from "@/lib/db";
import { getUser } from "@/lib/auth";
import { getWelcomeOffer } from "@/lib/offer";

// the three pieces shown in the hero section (change these slugs to show other products)
const heroSlugs = ["bridal-kundan-set", "lakshmi-coin-haram", "kemp-temple-choker"];

export default async function Home() {
  const user = await getUser();
  const [categories, latest, heroRows, offer] = await Promise.all([
    query("SELECT id, name, slug FROM categories ORDER BY id"),
    query("SELECT * FROM products ORDER BY created_at DESC, id DESC LIMIT 8"),
    query("SELECT * FROM products WHERE slug IN (?)", [heroSlugs]),
    getWelcomeOffer(user),
  ]);

  // keep the order of heroSlugs; if one of them was deleted, fall back to the newest products
  const picked = heroSlugs.map((s) => heroRows.find((p) => p.slug === s)).filter(Boolean);
  const heroProducts = picked.length === heroSlugs.length ? picked : latest.slice(0, 3);

  return (
    <>
      <section className="bg-peacock text-white">
        <div className="container-x grid items-center gap-8 py-14 md:grid-cols-2 md:py-20">
          <div>
            <h1 className="text-4xl leading-tight md:text-5xl">Temple and bridal jewellery, priced for every occasion</h1>
            <p className="mt-4 max-w-md text-white/80">
              Attigais, harams, jhumkas and full bridal sets in antique gold finish. Most pieces are under ₹1,000.
            </p>
            <div className="mt-6 flex gap-3">
              <Link href="/search" className="rounded-md bg-gold px-6 py-3 text-sm font-semibold text-white hover:opacity-90">Shop all jewellery</Link>
              <Link href="/search?category=bridal-sets" className="rounded-md border border-white/40 px-6 py-3 text-sm font-semibold hover:bg-white/10">Bridal sets</Link>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-2 sm:gap-3">
            {heroProducts.map((p, i) => (
              <Link key={p.id} href={`/product/${p.slug}`} className={`rounded-lg bg-white/10 p-2 text-sm sm:p-3 ${i === 1 ? "mt-6 sm:mt-8" : ""}`}>
                <ProductImage product={p} className="mb-2 aspect-square w-full rounded" />
                <p className="line-clamp-2 text-xs sm:text-sm">{p.name}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {offer && <WelcomeOffer offer={offer} />}

      <section className="container-x mt-12">
        <h2 className="text-2xl">Shop by category</h2>
        <div className="mt-5 flex flex-wrap gap-3">
          {categories.map((c) => (
            <Link key={c.id} href={`/search?category=${c.slug}`} className="rounded-full border border-stone-300 bg-white px-5 py-2 text-sm hover:border-peacock hover:text-peacock">
              {c.name}
            </Link>
          ))}
        </div>
      </section>

      <section className="container-x mt-12">
        <div className="flex items-end justify-between">
          <h2 className="text-2xl">New arrivals</h2>
          <Link href="/search" className="text-sm text-peacock underline">View all</Link>
        </div>
        <div className="mt-5 grid grid-cols-2 gap-4 md:grid-cols-4">
          {latest.map((p) => <ProductCard key={p.id} product={p} />)}
        </div>
      </section>

      <section className="container-x mt-12 grid gap-4 md:grid-cols-3">
        {[
          ["Delivery", "3 to 5 days within Tamil Nadu, 6 to 8 days for other states."],
          ["Payment", "Pay by cash on delivery, UPI QR code, or Razorpay (UPI, cards, net banking)."],
          ["Damaged parcel?", "Record an unboxing video while opening the parcel. We need it to arrange a replacement."],
        ].map(([title, text]) => (
          <div key={title} className="rounded-lg border border-stone-200 bg-white p-5">
            <h3 className="text-lg text-peacock">{title}</h3>
            <p className="mt-1 text-sm text-stone-600">{text}</p>
          </div>
        ))}
      </section>

      <ReviewSlider />
    </>
  );
}