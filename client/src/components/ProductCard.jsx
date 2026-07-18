import { Link } from "react-router-dom";

export default function ProductCard({ product }) {
  return (
    <Link
      to={`/products/${product.id}`}
      className="bg-[#1a1220] rounded-2xl border border-white/10 hover:border-brand-500 transition overflow-hidden flex flex-col"
    >
      {/* Thumbnail */}
      {product.thumbnail ? (
        <img
          src={product.thumbnail}
          alt={product.title}
          className="w-full aspect-[4/3] object-cover"
        />
      ) : (
        <div className="w-full aspect-[4/3] bg-gradient-to-br from-brand-900/60 via-purple-900/40 to-indigo-900/60 flex items-center justify-center">
          <span className="text-3xl opacity-40">✦</span>
        </div>
      )}

      {/* Content */}
      <div className="p-4 flex flex-col flex-1">
        <span className="inline-block text-[11px] px-2 py-0.5 rounded-full bg-brand-500/20 text-brand-400 mb-2 self-start">
          {product.tag}
        </span>
        <h3 className="font-bold text-sm mb-1">{product.title}</h3>
        <p className="text-xs text-gray-400 leading-snug line-clamp-2">{product.subtitle}</p>
        <p className="text-xs text-gray-500 mt-3">{product.price.toLocaleString()}원</p>
      </div>
    </Link>
  );
}
