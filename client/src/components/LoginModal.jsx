import { getFortuneId } from "../lib/fortuneId.js";

/**
 * LoginModal — 결제/저장 시점에 신규가입 또는 로그인을 유도하는 모달.
 *
 * Props:
 *  isOpen        boolean
 *  onClose       () => void
 *  reason        string   — 로그인이 필요한 이유 (기본값 제공)
 *  returnTo      string   — 인증 완료 후 돌아올 경로 (기본: 현재 경로)
 */

function KakaoIcon({ dark = true }) {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true" className="shrink-0">
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M9 1C4.582 1 1 3.896 1 7.455c0 2.26 1.482 4.243 3.714 5.381L3.8 16.34a.25.25 0 0 0 .373.271L8.6 13.87c.132.01.265.015.4.015 4.418 0 8-2.896 8-6.455S13.418 1 9 1z"
        fill={dark ? "#381E1F" : "#FEE500"}
      />
    </svg>
  );
}

export default function LoginModal({
  isOpen,
  onClose,
  reason = "결과를 저장하고 결제를 진행하려면 로그인이 필요해요.",
  returnTo,
}) {
  if (!isOpen) return null;

  const redirectUrl = returnTo ?? window.location.pathname + window.location.search;
  const anonymousId = getFortuneId();
  const kakaoAuthUrl =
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
        <div className="text-4xl text-center mb-3">🔮</div>

        {/* 제목 & 이유 */}
        <h2 className="text-lg font-bold text-white text-center mb-1">
          페이스코드 시작하기
        </h2>
        <p className="text-sm text-gray-400 text-center leading-relaxed mb-6">
          {reason}
        </p>

        {/* ── 신규가입 버튼 (강조) ── */}
        <a
          href={kakaoAuthUrl}
          className="flex items-center justify-center gap-2 w-full py-3.5 rounded-2xl font-bold text-[#381E1F] text-sm shadow-lg shadow-yellow-400/20"
          style={{ background: "#FEE500" }}
        >
          <KakaoIcon dark />
          카카오로 신규가입
        </a>
        <p className="text-[11px] text-gray-500 text-center mt-2">
          처음 이용이라면 바로 계정이 만들어져요 · 무료
        </p>

        {/* 구분선 */}
        <div className="flex items-center gap-3 my-4">
          <div className="flex-1 border-t border-white/10" />
          <span className="text-xs text-gray-600">이미 계정이 있다면</span>
          <div className="flex-1 border-t border-white/10" />
        </div>

        {/* ── 로그인 버튼 (보조) ── */}
        <a
          href={kakaoAuthUrl}
          className="flex items-center justify-center gap-2 w-full py-3 rounded-2xl font-semibold text-sm border border-yellow-400/30 text-yellow-300 bg-yellow-400/5 hover:bg-yellow-400/10 transition"
        >
          <KakaoIcon dark={false} />
          카카오로 로그인
        </a>

        {/* 닫기 */}
        <button
          onClick={onClose}
          className="w-full mt-4 py-2.5 rounded-2xl text-sm text-gray-600 hover:text-gray-400 transition"
        >
          나중에 하기
        </button>
      </div>
    </div>
  );
}
