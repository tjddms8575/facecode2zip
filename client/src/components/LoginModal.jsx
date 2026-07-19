import { getFortuneId } from "../lib/fortuneId.js";

/**
 * LoginModal — 결제/저장 시점에 카카오 로그인을 유도하는 모달.
 *
 * Props:
 *  isOpen        boolean
 *  onClose       () => void
 *  reason        string   — 로그인이 필요한 이유 (기본값 제공)
 *  returnTo      string   — 로그인 완료 후 돌아올 경로 (기본: 현재 경로)
 *
 * anonymousId는 내부에서 getFortuneId()로 직접 읽어
 * 서버 측 nonce 쿠키에 포함시킵니다 (별도 prop 불필요).
 */
export default function LoginModal({
  isOpen,
  onClose,
  reason = "결과를 저장하고 결제를 진행하려면 로그인이 필요해요.",
  returnTo,
}) {
  if (!isOpen) return null;

  const redirectUrl = returnTo ?? window.location.pathname + window.location.search;
  const anonymousId = getFortuneId();
  const kakaoLoginUrl =
    `/api/auth/kakao?returnTo=${encodeURIComponent(redirectUrl)}` +
    `&anonymousId=${encodeURIComponent(anonymousId)}`;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md bg-[#1a1220] border border-white/10 rounded-t-3xl px-6 pt-6 pb-10 animate-slide-up"
        onClick={(e) => e.stopPropagation()}
      >
        {/* 상단 핸들 */}
        <div className="w-10 h-1 bg-white/20 rounded-full mx-auto mb-5" />

        {/* 아이콘 */}
        <div className="text-4xl text-center mb-3">🔑</div>

        {/* 제목 & 이유 */}
        <h2 className="text-lg font-bold text-white text-center mb-2">
          로그인이 필요해요
        </h2>
        <p className="text-sm text-gray-400 text-center leading-relaxed mb-6">
          {reason}
        </p>

        {/* 카카오 로그인 버튼 */}
        <a
          href={kakaoLoginUrl}
          className="flex items-center justify-center gap-2 w-full py-3.5 rounded-2xl font-bold text-[#381E1F] text-sm"
          style={{ background: "#FEE500" }}
        >
          {/* 카카오 로고 SVG */}
          <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
            <path
              fillRule="evenodd"
              clipRule="evenodd"
              d="M9 1C4.582 1 1 3.896 1 7.455c0 2.26 1.482 4.243 3.714 5.381L3.8 16.34a.25.25 0 0 0 .373.271L8.6 13.87c.132.01.265.015.4.015 4.418 0 8-2.896 8-6.455S13.418 1 9 1z"
              fill="#381E1F"
            />
          </svg>
          카카오로 계속하기
        </a>

        {/* 닫기 */}
        <button
          onClick={onClose}
          className="w-full mt-3 py-3 rounded-2xl text-sm text-gray-500 hover:text-gray-300 transition"
        >
          나중에 하기
        </button>
      </div>
    </div>
  );
}
