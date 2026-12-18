import Link from "next/link";
import ProductImage from "./ProductImage";
import AddToCart from "./AddToCart";
import WishlistButton from "./WishlistButton";
import { rupees, discountPercent } from "@/lib/format";

export default function ProductCard({ product }) {
  const off = discountPercent(product.price, product.mrp);
  return (
    <div className="group flex flex-col overflow-hidden rounded-lg border border-stone-200 bg-white">
      <div className="relative">
        <Link href={`/product/${product.slug}`} className="block">
          <ProductImage product={product} className="aspect-square w-full" />
        </Link>
        {off > 0 && (
          <span className="absolute left-2 top-2 rounded bg-gold px-2 py-0.5 text-xs font-semibold text-white">{off}% off</span>
        )}
        <WishlistButton productId={product.id} className="absolute right-2 top-2" />
      </div>
      <div className="flex flex-1 flex-col gap-2 p-3">
        <Link href={`/product/${product.slug}`} className="line-clamp-2 text-sm font-medium hover:text-peacock">
          {product.name}
        </Link>
        <p className="text-sm">
          <span className="font-semibold">{rupees(product.price)}</span>
          {product.mrp > product.price && <span className="ml-2 text-stone-400 line-through">{rupees(product.mrp)}</span>}
        </p>
        <div className="mt-auto pt-1">
          <AddToCart product={product} />
        </div>
      </div>
    </div>
  );
}
