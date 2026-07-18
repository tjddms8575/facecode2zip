import { useEffect } from "react";

export default function ExitIntentModal({ onBuy, onClose }) {
  // Prevent body scroll while modal is open
  useEffect(() => {
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = ""; };
  }, []);

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center px-4 pb-6 sm:pb-0">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/70 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Sheet */}
      <div className="relative w-full max-w-md bg-gray-900 border border-white/10 rounded-3xl overflow-hidden shadow-2xl animate-slide-up">
        {/* Top accent */}
        <div className="h-1 w-full bg-gradient-to-r from-yellow-500 to-amber-500" />

        <div className="px-6 py-7 text-center">
          <div className="text-4xl mb-3">🎁</div>
          <h2 className="text-lg font-bold text-white mb-1">잠깐, 특별 혜택이 있어요!</h2>
          <p className="text-sm text-gray-400 leading-relaxed mb-5">
            지금 결제하면{" "}
            <span className="text-yellow-300 font-bold">3,000원 추가 할인</span>을 드려요.<br />
            오늘 하루만 적용되는 이탈 방지 특가예요.
          </p>

          {/* Discount badge */}
          <div className="flex items-center justify-center gap-3 mb-6">
            <span className="text-sm text-gray-500 line-through">₩9,900</span>
            <span className="text-2xl font-bold text-yellow-300">₩6,900</span>
            <span className="bg-red-500 text-white text-xs font-bold rounded-full px-2 py-0.5">
              30%↓
            </span>
          </div>

          <button
            onClick={onBuy}
            className="w-full py-4 rounded-2xl bg-gradient-to-r from-yellow-500 to-amber-500 text-gray-900 font-bold text-base shadow-lg shadow-yellow-500/30 mb-3"
          >
            💎 지금 바로 확인하기
          </button>
          <button
            onClick={onClose}
            className="w-full py-3 text-sm text-gray-500 hover:text-gray-300 transition-colors"
          >
            괜찮아요, 다음에 볼게요
          </button>
        </div>
      </div>
    </div>
  );
}
