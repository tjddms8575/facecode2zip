export default function CuriosityGap({ onUnlock }) {
  const lockedItems = [
    { icon: "📍", label: "내 얼굴에서 재물이 모이는 부위 3곳" },
    { icon: "📅", label: "2026년 월별 수입 흐름 & 위기의 달" },
    { icon: "💼", label: "나에게 맞는 투자 성향 분석" },
    { icon: "🧾", label: "소비 습관 교정 & 절약 포인트" },
  ];

  return (
    <div className="rounded-2xl border border-white/10 bg-white/5 overflow-hidden">
      <div className="px-4 pt-4 pb-2">
        <p className="text-xs font-semibold text-yellow-400 mb-0.5">🔒 유료 리포트에만 포함</p>
        <h3 className="text-sm font-bold text-white">상세 분석 항목 미리보기</h3>
      </div>

      <div className="flex flex-col gap-0 relative">
        {lockedItems.map((item, i) => (
          <button
            key={i}
            onClick={onUnlock}
            className="relative flex items-center gap-3 px-4 py-3 border-t border-white/5 w-full text-left group"
          >
            {/* blurred text layer */}
            <span className="text-lg shrink-0">{item.icon}</span>
            <span className="flex-1 text-sm text-gray-300 blur-sm select-none">
              {item.label}
            </span>
            <span className="shrink-0 bg-yellow-500/20 border border-yellow-400/40 rounded-full px-2 py-0.5 text-xs text-yellow-300 font-semibold whitespace-nowrap">
              잠금 해제
            </span>
          </button>
        ))}

        {/* gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-gray-900/60 pointer-events-none" />
      </div>

      <button
        onClick={onUnlock}
        className="w-full py-3 bg-gradient-to-r from-yellow-500 to-amber-500 text-gray-900 font-bold text-sm"
      >
        🔓 전체 내용 잠금 해제하기
      </button>
    </div>
  );
}
