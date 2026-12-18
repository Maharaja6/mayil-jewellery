import Link from "next/link";
import { notFound } from "next/navigation";
import ProductImage from "@/components/ProductImage";
import ProductCard from "@/components/ProductCard";
import AddToCart from "@/components/AddToCart";
import WishlistButton from "@/components/WishlistButton";
import { one, query } from "@/lib/db";
import { rupees, discountPercent } from "@/lib/format";

export async function generateMetadata({ params }) {
  const p = await one("SELECT name, description FROM products WHERE slug = ?", [params.slug]);
  return p ? { title: p.name, description: p.description } : {};
}

export default async function ProductPage({ params }) {
  const product = await one(
    `SELECT p.*, c.name AS category_name, c.slug AS category_slug
     FROM products p JOIN categories c ON c.id = p.category_id WHERE p.slug = ?`,
    [params.slug]
  );
  if (!product) notFound();

  const related = await query(
    "SELECT * FROM products WHERE category_id = ? AND id <> ? ORDER BY id DESC LIMIT 4",
    [product.category_id, product.id]
  );
  const off = discountPercent(product.price, product.mrp);

  return (
    <div className="container-x py-8">
      <p className="text-sm text-stone-500">
        <Link href="/" className="hover:text-peacock">Home</Link> /{" "}
        <Link href={`/search?category=${product.category_slug}`} className="hover:text-peacock">{product.category_name}</Link>
      </p>

      <div className="mt-4 grid gap-8 md:grid-cols-2">
        <div className="relative">
          <ProductImage product={product} className="aspect-square w-full rounded-lg" />
          <WishlistButton productId={product.id} className="absolute right-3 top-3" />
        </div>

        <div>
          <h1 className="text-3xl">{product.name}</h1>
          <p className="mt-4 text-2xl font-semibold">
            {rupees(product.price)}
            {product.mrp > product.price && (
              <>
                <span className="ml-3 text-base font-normal text-stone-400 line-through">{rupees(product.mrp)}</span>
                <span className="ml-3 text-sm font-semibold text-gold">{off}% off</span>
              </>
            )}
          </p>
          <p className="mt-1 text-xs text-stone-500">Inclusive of all taxes</p>

          <p className="mt-5 leading-relaxed text-stone-700">{product.description}</p>

          <p className="mt-4 text-sm">
            {product.stock < 1 ? (
              <span className="text-red-600">Out of stock</span>
            ) : product.stock <= 5 ? (
              <span className="text-gold">Only {product.stock} left</span>
            ) : (
              <span className="text-peacock">In stock</span>
            )}
          </p>

          <div className="mt-5">
            <AddToCart product={product} showQty />
          </div>

          <ul className="mt-8 space-y-2 rounded-lg bg-peacock-light p-4 text-sm">
            <li>Delivery in 3 to 5 days within Tamil Nadu, 6 to 8 days elsewhere.</li>
            <li>Pay by cash on delivery, UPI QR or Razorpay. Damaged items are replaced against an unboxing video.</li>
          </ul>
        </div>
      </div>

      {related.length > 0 && (
        <section className="mt-14">
          <h2 className="text-2xl">More from {product.category_name}</h2>
          <div className="mt-5 grid grid-cols-2 gap-4 md:grid-cols-4">
            {related.map((p) => <ProductCard key={p.id} product={p} />)}
          </div>
        </section>
      )}
    </div>
  );
}
