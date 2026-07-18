const FREE_ITEMS = [
  { label: "재물운 키워드", free: true },
  { label: "돈이 들어오는 시기 (대략)", free: true },
  { label: "소비 패턴 경고", free: true },
  { label: "종합 재물운 평가", free: true },
];

const PAID_ITEMS = [
  { label: "얼굴 부위별 재물 신호 분석", free: false },
  { label: "월별 수입 흐름 & 위기의 달", free: false },
  { label: "투자 성향 & 소비 습관 가이드", free: false },
  { label: "PDF 리포트 다운로드", free: false },
  { label: "즉시 열람 · 무제한 재확인", free: false },
];

const ALL_ITEMS = [...FREE_ITEMS, ...PAID_ITEMS];

export default function PricingTable({ onBuy }) {
  return (
    <div className="rounded-2xl border border-yellow-400/30 overflow-hidden">
      {/* Header */}
      <div className="bg-gradient-to-r from-yellow-900/50 to-amber-900/30 px-4 py-3 flex items-center justify-between">
        <p className="text-sm font-bold text-white">무료 vs 유료 리포트</p>
        <div className="flex items-center gap-2">
          <span className="text-xs text-gray-500 line-through">₩19,900</span>
          <span className="text-sm font-bold text-yellow-300">₩9,900</span>
          <span className="bg-red-500 text-white text-[10px] font-bold rounded px-1.5 py-0.5">50%↓</span>
        </div>
      </div>

      {/* Column headers */}
      <div className="grid grid-cols-[1fr_52px_52px] bg-white/5 border-b border-white/10">
        <div className="px-4 py-2 text-xs text-gray-500">항목</div>
        <div className="py-2 text-center text-xs text-gray-400 font-semibold">무료</div>
        <div className="py-2 text-center text-xs text-yellow-300 font-semibold">유료</div>
      </div>

      {/* Rows */}
      {ALL_ITEMS.map((item, i) => (
        <div
          key={i}
          className={`grid grid-cols-[1fr_52px_52px] border-b border-white/5 ${i >= FREE_ITEMS.length ? "bg-yellow-900/10" : ""}`}
        >
          <div className="px-4 py-2.5 text-xs text-gray-300">{item.label}</div>
          <div className="py-2.5 text-center text-sm">
            {item.free ? <span className="text-green-400">✓</span> : <span className="text-gray-600">✕</span>}
          </div>
          <div className="py-2.5 text-center text-sm">
            <span className="text-green-400">✓</span>
          </div>
        </div>
      ))}

      <button
        onClick={onBuy}
        className="w-full py-3.5 bg-gradient-to-r from-yellow-500 to-amber-500 text-gray-900 font-bold text-sm"
      >
        지금 유료 리포트 열기 — ₩9,900
      </button>
    </div>
  );
}
