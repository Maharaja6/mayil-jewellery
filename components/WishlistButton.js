"use client";
import { useWishlist } from "./WishlistProvider";

export default function WishlistButton({ productId, className = "" }) {
  const { has, toggle } = useWishlist();
  const wished = has(productId);
  return (
    <button
      type="button"
      onClick={() => toggle(productId)}
      aria-label={wished ? "Remove from wishlist" : "Add to wishlist"}
      aria-pressed={wished}
      className={`flex h-9 w-9 items-center justify-center rounded-full bg-white/90 shadow transition hover:scale-105 ${className}`}
    >
      <svg width="20" height="20" viewBox="0 0 24 24" fill={wished ? "#c0263d" : "none"} stroke={wished ? "#c0263d" : "currentColor"} strokeWidth="2">
        <path d="M12 21s-7.5-4.6-9.6-9.2C.8 8.3 2.7 4.5 6.3 4.5c2 0 3.5 1 4.5 2.5.3.4.5.4.8 0 1-1.5 2.5-2.5 4.5-2.5 3.6 0 5.5 3.8 3.9 7.3C19.5 16.4 12 21 12 21z" />
      </svg>
    </button>
  );
}
