import { Link } from "react-router-dom";

export default function ProductCard({ product }) {
  return (
    <Link
      to={`/products/${product.id}`}
      className="min-w-[220px] max-w-[220px] bg-[#1a1220] rounded-2xl p-4 border border-white/10 flex-shrink-0 hover:border-brand-500 transition"
    >
      <span className="inline-block text-[11px] px-2 py-0.5 rounded-full bg-brand-500/20 text-brand-400 mb-2">
        {product.tag}
      </span>
      <h3 className="font-bold text-sm mb-1">{product.title}</h3>
      <p className="text-xs text-gray-400 leading-snug line-clamp-2">{product.subtitle}</p>
      <p className="text-xs text-gray-500 mt-3">{product.price.toLocaleString()}원</p>
    </Link>
  );
}
