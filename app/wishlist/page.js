import Link from "next/link";
import { redirect } from "next/navigation";
import ProductCard from "@/components/ProductCard";
import { getUser } from "@/lib/auth";
import { query } from "@/lib/db";

export const metadata = { title: "My wishlist" };

export default async function WishlistPage() {
  const user = await getUser();
  if (!user) redirect("/auth/login?next=/wishlist");
  const products = await query(
    "SELECT p.* FROM wishlist w JOIN products p ON p.id = w.product_id WHERE w.user_id = ? ORDER BY w.created_at DESC",
    [user.id]
  );

  return (
    <div className="container-x py-8">
      <h1 className="text-3xl">My wishlist</h1>
      {products.length === 0 ? (
        <div className="mt-8 rounded-lg border border-dashed border-stone-300 p-10 text-center text-stone-600">
          <p>Tap the heart on any piece to save it here.</p>
          <Link href="/search" className="btn mt-4">Browse jewellery</Link>
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-4">
          {products.map((p) => <ProductCard key={p.id} product={p} />)}
        </div>
      )}
    </div>
  );
}
