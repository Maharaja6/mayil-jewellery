import Link from "next/link";
import ProductCard from "@/components/ProductCard";
import { query } from "@/lib/db";

export const metadata = { title: "Shop jewellery" };

const sorts = {
  newest: "p.id DESC",
  "price-asc": "p.price ASC",
  "price-desc": "p.price DESC",
};

export default async function SearchPage({ searchParams }) {
  const q = (searchParams.q || "").trim();
  const category = searchParams.category || "";
  const sort = sorts[searchParams.sort] ? searchParams.sort : "newest";

  const where = [];
  const params = [];
  if (q) {
    where.push("(p.name LIKE ? OR p.description LIKE ?)");
    params.push(`%${q}%`, `%${q}%`);
  }
  if (category) {
    where.push("c.slug = ?");
    params.push(category);
  }

  const products = await query(
    `SELECT p.* FROM products p JOIN categories c ON c.id = p.category_id
     ${where.length ? "WHERE " + where.join(" AND ") : ""} ORDER BY ${sorts[sort]}`,
    params
  );
  const categories = await query("SELECT id, name, slug FROM categories ORDER BY id");
  const current = categories.find((c) => c.slug === category);

  const link = (extra) => {
    const sp = new URLSearchParams({ ...(q && { q }), ...(category && { category }), sort, ...extra });
    for (const [k, v] of [...sp]) if (!v) sp.delete(k);
    return `/search?${sp.toString()}`;
  };

  return (
    <div className="container-x py-8">
      <h1 className="text-3xl">{q ? `Results for "${q}"` : current ? current.name : "All jewellery"}</h1>
      <p className="mt-1 text-sm text-stone-500">{products.length} products</p>

      <div className="mt-6 grid gap-8 md:grid-cols-[220px_1fr]">
        <aside>
          <p className="mb-2 font-semibold">Categories</p>
          <ul className="space-y-1 text-sm">
            <li><Link href={link({ category: "" })} className={!category ? "font-semibold text-peacock" : ""}>All</Link></li>
            {categories.map((c) => (
              <li key={c.id}>
                <Link href={link({ category: c.slug })} className={category === c.slug ? "font-semibold text-peacock" : ""}>{c.name}</Link>
              </li>
            ))}
          </ul>
          <p className="mb-2 mt-6 font-semibold">Sort by</p>
          <ul className="space-y-1 text-sm">
            <li><Link href={link({ sort: "newest" })} className={sort === "newest" ? "font-semibold text-peacock" : ""}>Newest</Link></li>
            <li><Link href={link({ sort: "price-asc" })} className={sort === "price-asc" ? "font-semibold text-peacock" : ""}>Price: low to high</Link></li>
            <li><Link href={link({ sort: "price-desc" })} className={sort === "price-desc" ? "font-semibold text-peacock" : ""}>Price: high to low</Link></li>
          </ul>
        </aside>

        <div>
          {products.length === 0 ? (
            <p className="rounded-lg border border-dashed border-stone-300 p-10 text-center text-stone-500">
              Nothing matched. Try a shorter word or pick a category.
            </p>
          ) : (
            <div className="grid grid-cols-2 gap-4 lg:grid-cols-3">
              {products.map((p) => <ProductCard key={p.id} product={p} />)}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
