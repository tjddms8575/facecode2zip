import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import CuriosityGap from "../components/result/CuriosityGap.jsx";
import SocialProof from "../components/result/SocialProof.jsx";
import PricingTable from "../components/result/PricingTable.jsx";
import StickyCTA from "../components/result/StickyCTA.jsx";
import FAQ from "../components/result/FAQ.jsx";
import ExitIntentModal from "../components/result/ExitIntentModal.jsx";
import useExitIntent from "../hooks/useExitIntent.js";

const SECTION_CONFIG = [
  { key: "재물운 키워드", icon: "💰", color: "from-yellow-900/30 to-amber-900/20", border: "border-yellow-400/20" },
  { key: "돈이 들어오는 시기", icon: "📈", color: "from-emerald-900/30 to-teal-900/20", border: "border-emerald-400/20" },
  { key: "조심해야 할 지출 패턴", icon: "⚠️", color: "from-orange-900/30 to-red-900/20", border: "border-orange-400/20" },
  { key: "종합 재물운 평가", icon: "✨", color: "from-purple-900/30 to-indigo-900/20", border: "border-purple-400/20" },
];

export default function FreeGwansangResult() {
  const navigate = useNavigate();
  const [sections, setSections] = useState(null);
  const [isMock, setIsMock] = useState(false);
  const [copied, setCopied] = useState(false);
  const [inviteeCoupon, setInviteeCoupon] = useState(null);
  const [sharerCoupon, setSharerCoupon] = useState(null);
  const [showExitModal, setShowExitModal] = useState(false);

  const handleExitIntent = useCallback(() => setShowExitModal(true), []);
  useExitIntent(handleExitIntent);

  useEffect(() => {
    const raw = sessionStorage.getItem("gwansangResult");
    if (!raw) {
      navigate("/free-gwansang", { replace: true });
      return;
    }
    try {
      setSections(JSON.parse(raw));
      setIsMock(sessionStorage.getItem("gwansangResultMock") === "1");
    } catch {
      navigate("/free-gwansang", { replace: true });
      return;
    }

    const localCoupon = localStorage.getItem("gwansangReferralCoupon");
    if (localCoupon) setInviteeCoupon(localCoupon);

    const fortuneId = localStorage.getItem("fortuneId");
    if (fortuneId) {
      fetch(`/api/referral/status?referrerId=${encodeURIComponent(fortuneId)}`)
        .then((r) => r.json())
        .then((data) => {
          if (data.hasCoupon && data.coupon) {
            if (!localStorage.getItem("gwansangSharerCoupon")) {
              localStorage.setItem("gwansangSharerCoupon", data.coupon);
            }
            setSharerCoupon(data.coupon);
          } else {
            const stored = localStorage.getItem("gwansangSharerCoupon");
            if (stored) setSharerCoupon(stored);
          }
        })
        .catch(() => {
          const stored = localStorage.getItem("gwansangSharerCoupon");
          if (stored) setSharerCoupon(stored);
        });
    }
  }, [navigate]);

  const handleBuy = () => navigate("/products/combo-wealth");

  const getReferralLink = () => {
    const fortuneId = localStorage.getItem("fortuneId");
    const base = window.location.origin;
    return fortuneId ? `${base}/free-gwansang?ref=${fortuneId}` : `${base}/free-gwansang`;
  };

  const handleShare = async () => {
    const link = getReferralLink();
    const shareText = "AI가 분석한 내 관상 재물운 결과 — 친구도 무료로 받아봐! 👇";
    if (navigator.share) {
      try {
        await navigator.share({ title: "관상 재물운 무료 분석", text: shareText, url: link });
      } catch { /* cancelled */ }
    } else {
      try {
        await navigator.clipboard.writeText(`${shareText}\n${link}`);
        setCopied(true);
        setTimeout(() => setCopied(false), 2500);
      } catch {
        window.prompt("아래 링크를 복사하세요:", link);
      }
    }
  };

  if (!sections) return null;

  return (
    <div className="pb-36 relative">
      {/* 상단 배너 */}
      <div className="bg-gradient-to-br from-yellow-900/40 via-purple-900/30 to-gray-900 px-5 pt-12 pb-6 text-center">
        <span className="text-4xl block mb-3">🔮</span>
        <h1 className="text-xl font-bold text-white mb-1">관상 재물운 분석 결과</h1>
        <p className="text-xs text-gray-400">AI가 분석한 나의 재물운</p>
      </div>

      <div className="px-5 pt-6 flex flex-col gap-5">

        {/* 쿠폰 배너 — 피추천인 */}
        {inviteeCoupon && (
          <div className="bg-gradient-to-br from-green-900/40 to-emerald-900/20 border border-green-400/30 rounded-2xl px-4 py-4 flex items-start gap-3">
            <span className="text-2xl">🎁</span>
            <div>
              <p className="text-sm font-bold text-green-300 mb-0.5">친구 추천 혜택이 적용됐어요!</p>
              <p className="text-xs text-gray-400 leading-relaxed mb-2">
                유료 리포트 구매 시 아래 코드를 입력하면 10% 할인을 받을 수 있어요.
              </p>
              <div className="inline-flex items-center gap-2 bg-black/30 border border-green-400/40 rounded-lg px-3 py-1.5">
                <span className="text-sm font-mono font-bold text-green-300 tracking-widest">{inviteeCoupon}</span>
              </div>
            </div>
          </div>
        )}

        {/* 쿠폰 배너 — 추천인 */}
        {sharerCoupon && (
          <div className="bg-gradient-to-br from-indigo-900/40 to-purple-900/20 border border-indigo-400/30 rounded-2xl px-4 py-4 flex items-start gap-3">
            <span className="text-2xl">🎉</span>
            <div>
              <p className="text-sm font-bold text-indigo-200 mb-0.5">친구가 가입해서 쿠폰이 생겼어요!</p>
              <p className="text-xs text-gray-400 leading-relaxed mb-2">
                유료 리포트 구매 시 아래 코드를 입력하면 10% 할인을 받을 수 있어요.
              </p>
              <div className="inline-flex items-center gap-2 bg-black/30 border border-indigo-400/40 rounded-lg px-3 py-1.5">
                <span className="text-sm font-mono font-bold text-indigo-300 tracking-widest">{sharerCoupon}</span>
              </div>
            </div>
          </div>
        )}

        {/* ── 데모 결과 안내 배너 ── */}
        {isMock && (
          <div className="bg-blue-900/20 border border-blue-400/25 rounded-2xl px-4 py-3 flex items-start gap-3">
            <span className="text-lg shrink-0">🔧</span>
            <div>
              <p className="text-xs font-semibold text-blue-300 mb-0.5">샘플 분석 결과입니다</p>
              <p className="text-[11px] text-gray-400 leading-relaxed">
                현재 AI 분석 서비스가 점검 중이에요. 아래는 예시 결과이며, 실제 분석 결과는 서비스 복구 후 무료로 다시 받으실 수 있어요.
              </p>
            </div>
          </div>
        )}

        {/* ── 무료 분석 카드 4개 ── */}
        {SECTION_CONFIG.map(({ key, icon, color, border }) => {
          const text = sections[key];
          if (!text) return null;
          return (
            <div key={key} className={`bg-gradient-to-br ${color} border ${border} rounded-2xl px-4 py-4`}>
              <div className="flex items-center gap-2 mb-2">
                <span className="text-lg">{icon}</span>
                <p className="text-sm font-semibold text-white">{key}</p>
              </div>
              <p className="text-xs text-gray-300 leading-relaxed whitespace-pre-line">{text}</p>
            </div>
          );
        })}

        {/* ── 잠긴 상세 항목 (CuriosityGap) ── */}
        <CuriosityGap onUnlock={handleBuy} />

        {/* ── 소셜 증거 (SocialProof) ── */}
        <SocialProof />

        {/* ── 무료 vs 유료 비교표 (PricingTable) ── */}
        <PricingTable onBuy={handleBuy} />

        <div className="border-t border-white/10" />

        {/* ── 친구 초대 공유 섹션 ── */}
        <div className="bg-gradient-to-br from-indigo-900/40 to-purple-900/20 border border-indigo-400/30 rounded-2xl px-4 py-5">
          <p className="text-xs text-indigo-300 font-semibold mb-1">🔗 친구에게 공유하면</p>
          <h3 className="text-base font-bold text-white mb-1">친구도 무료 분석 + 나도 쿠폰 받기</h3>
          <p className="text-xs text-gray-400 mb-4 leading-relaxed">
            내 분석 결과를 친구에게 공유하세요.<br />
            <span className="text-indigo-300 font-semibold">친구가 가입하면 친구도 무료 분석</span>을 받고,<br />
            <span className="text-indigo-300 font-semibold">나는 유료 리포트 10% 쿠폰</span>이 생겨요.
          </p>
          <button
            onClick={handleShare}
            className="w-full py-3 rounded-xl bg-gradient-to-r from-indigo-500 to-purple-500 text-white font-bold text-sm shadow-lg shadow-indigo-500/20 flex items-center justify-center gap-2"
          >
            {copied ? <>✅ 링크가 복사됐어요!</> : <>🔗 친구에게 공유하기</>}
          </button>
          <p className="text-center text-xs text-gray-600 mt-2">
            친구가 가입하면 이 페이지에서 쿠폰을 확인할 수 있어요
          </p>
        </div>

        {/* ── FAQ ── */}
        <FAQ />

        {/* 홈으로 */}
        <button
          onClick={() => navigate("/")}
          className="w-full py-3 rounded-xl border border-white/10 text-gray-400 text-sm"
        >
          홈으로 돌아가기
        </button>
      </div>

      {/* ── 고정 하단 CTA (StickyCTA) ── */}
      <StickyCTA onBuy={handleBuy} />

      {/* ── 이탈 시도 감지 팝업 ── */}
      {showExitModal && (
        <ExitIntentModal
          onBuy={() => { setShowExitModal(false); handleBuy(); }}
          onClose={() => setShowExitModal(false)}
        />
      )}
    </div>
  );
}
