// Shows the product photo, or a simple drawn placeholder until a real photo is added.
const tints = ["#e4efee", "#f3e6c8", "#f1e1e1", "#e6e9f2", "#e9efdc"];

export default function ProductImage({ product, className = "" }) {
  if (product.image_url) {
    return <img src={product.image_url} alt={product.name} className={`object-cover ${className}`} loading="lazy" />;
  }
  const tint = tints[product.id % tints.length];
  return (
    <div className={`flex items-center justify-center ${className}`} style={{ background: tint }} role="img" aria-label={product.name}>
      <svg viewBox="0 0 100 100" className="h-1/2 w-1/2 text-gold" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M18 30c0 30 14 48 32 48s32-18 32-48" />
        <circle cx="50" cy="84" r="6" fill="currentColor" stroke="none" />
        <circle cx="30" cy="62" r="3" fill="currentColor" stroke="none" />
        <circle cx="70" cy="62" r="3" fill="currentColor" stroke="none" />
        <circle cx="50" cy="72" r="3" fill="currentColor" stroke="none" />
      </svg>
    </div>
  );
}
