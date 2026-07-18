import { useNavigate } from "react-router-dom";

export default function CrossSellSection({ products }) {
  const navigate = useNavigate();
  if (!products || products.length === 0) return null;

  return (
    <div className="mt-8">
      <p className="text-xs text-gray-500 font-semibold mb-3 uppercase tracking-wide">
        이 결과를 본 분들이 함께 본 상품
      </p>
      <div className="flex flex-col gap-3">
        {products.map((p) => (
          <div
            key={p.id}
            className="flex items-center gap-3 bg-[#1a1220] border border-white/10 rounded-2xl p-3"
          >
            {/* Thumbnail */}
            <div className="w-16 h-16 rounded-xl overflow-hidden shrink-0 bg-white/5">
              {p.thumbnail ? (
                <img
                  src={p.thumbnail}
                  alt={p.title}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-2xl">✦</div>
              )}
            </div>

            {/* Info */}
            <div className="flex-1 min-w-0">
              <span className="text-[10px] text-brand-400 font-semibold">{p.tag}</span>
              <p className="text-sm font-bold text-white leading-tight truncate">{p.title}</p>
              <p className="text-xs text-gray-500 mt-0.5">₩{p.price.toLocaleString()}</p>
            </div>

            {/* CTA */}
            <button
              onClick={() => navigate(`/products/${p.id}`)}
              className="shrink-0 px-3 py-2 rounded-xl bg-brand-500/20 border border-brand-400/30 text-brand-300 text-xs font-semibold whitespace-nowrap"
            >
              바로 시작
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
