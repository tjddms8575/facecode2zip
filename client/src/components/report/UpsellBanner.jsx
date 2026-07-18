import { useNavigate } from "react-router-dom";

/**
 * Upsell banner shown at the top of the report.
 * `product` — the upsell product object (title, price, id, tag)
 * `currentPrice` — price of the product the user just purchased
 */
export default function UpsellBanner({ product, currentPrice }) {
  const navigate = useNavigate();
  if (!product) return null;

  const delta = product.price - currentPrice;
  const deltaLabel = delta > 0
    ? `+₩${delta.toLocaleString()}만 추가하면`
    : "지금 특가로";

  return (
    <div className="mb-5 rounded-2xl border border-brand-400/30 bg-gradient-to-br from-brand-900/40 to-purple-900/20 overflow-hidden">
      <div className="px-4 py-3 flex items-center gap-3">
        {/* Badge */}
        <div className="shrink-0 bg-brand-500/30 border border-brand-400/40 rounded-xl px-2 py-1 text-center">
          <p className="text-[9px] text-brand-300 font-semibold leading-none mb-0.5">추천</p>
          <p className="text-lg">✨</p>
        </div>

        {/* Text */}
        <div className="flex-1 min-w-0">
          <p className="text-xs text-brand-300 font-semibold">
            {deltaLabel}
          </p>
          <p className="text-sm font-bold text-white leading-tight truncate">
            {product.title}
          </p>
          <p className="text-xs text-gray-400 mt-0.5">₩{product.price.toLocaleString()}</p>
        </div>

        {/* CTA */}
        <button
          onClick={() => navigate(`/products/${product.id}`)}
          className="shrink-0 px-3 py-2 rounded-xl bg-gradient-to-r from-brand-500 to-purple-500 text-white text-xs font-bold shadow-lg shadow-brand-500/20 whitespace-nowrap"
        >
          추가하기
        </button>
      </div>
    </div>
  );
}
