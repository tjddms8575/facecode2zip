import { useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";

// 고정 쿠폰 코드 (피추천인 지급용 — 추천인은 서버에서 관리)
const REFERRAL_COUPON = "FRIEND10";

export default function Signup() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const fromGwansang = searchParams.get("from") === "gwansang";
  const refCode = searchParams.get("ref") || sessionStorage.getItem("gwansangRefCode") || "";

  const [name, setName] = useState("");
  const [error, setError] = useState("");

  const handleSignup = async () => {
    const trimmed = name.trim();
    if (!trimmed) {
      setError("이름을 입력해주세요.");
      return;
    }

    // localStorage에 가입 정보 저장
    localStorage.setItem("gwansangSignedUp", "true");
    localStorage.setItem("gwansangUserName", trimmed);

    // fortune fingerprint가 없으면 생성
    if (!localStorage.getItem("fortuneId")) {
      const uuid = crypto.randomUUID();
      localStorage.setItem("fortuneId", uuid);
    }

    const newUserId = localStorage.getItem("fortuneId");

    // 추천인 코드가 있으면 피추천인에게 쿠폰 지급 + 서버에 기록
    if (refCode) {
      localStorage.setItem("gwansangReferralCoupon", REFERRAL_COUPON);
      localStorage.setItem("gwansangReferredBy", refCode);
      sessionStorage.removeItem("gwansangRefCode");

      // 서버에 추천인에게 쿠폰을 지급하기 위한 기록
      try {
        await fetch("/api/referral/complete", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ referrerId: refCode, newUserId }),
        });
      } catch {
        // 네트워크 오류 시 무시 (쿠폰은 이미 피추천인에게 로컬로 지급됨)
      }
    }

    // 관상 분석에서 왔으면 업로드 페이지로, 아니면 홈으로
    if (fromGwansang) {
      navigate("/free-gwansang/upload");
    } else {
      navigate("/");
    }
  };

  const isReferred = !!refCode;

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-6 pb-20">
      <button
        onClick={() => navigate(-1)}
        className="absolute top-4 left-4 flex items-center gap-1 text-sm text-gray-300"
      >
        ← 뒤로
      </button>

      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <span className="text-5xl mb-6 block">🔮</span>
          <h1 className="text-xl font-bold text-white mb-2">회원가입</h1>
          {fromGwansang && (
            <p className="text-sm text-yellow-400/80 leading-relaxed">
              가입 후 관상 재물운 분석을 바로 받아보세요!
            </p>
          )}
        </div>

        {/* 친구 추천 혜택 배너 */}
        {isReferred && (
          <div className="bg-gradient-to-br from-indigo-900/40 to-purple-900/20 border border-indigo-400/30 rounded-2xl px-4 py-4 mb-5 flex items-start gap-3">
            <span className="text-2xl">🎁</span>
            <div>
              <p className="text-sm font-bold text-indigo-200 mb-0.5">친구 추천 혜택이 있어요!</p>
              <p className="text-xs text-gray-400 leading-relaxed">
                가입하면 <span className="text-indigo-300 font-semibold">유료 리포트 10% 할인 쿠폰</span>을 바로 받을 수 있어요.
              </p>
            </div>
          </div>
        )}

        {/* 가입 혜택 */}
        <div className="bg-white/5 border border-white/10 rounded-2xl px-5 py-5 mb-6">
          <p className="text-xs text-yellow-400 font-semibold mb-3">🎁 가입하면 받을 수 있는 것</p>
          <ul className="flex flex-col gap-2">
            {[
              "관상 재물운 무료 분석 1회",
              "구매한 리포트 영구 보관",
              "신규 상품 얼리버드 할인",
              ...(isReferred ? ["유료 리포트 10% 할인 쿠폰 (친구 추천 혜택)"] : []),
            ].map((item) => (
              <li key={item} className="flex items-center gap-2 text-xs text-gray-300">
                <span className="text-yellow-400">✓</span> {item}
              </li>
            ))}
          </ul>
        </div>

        {/* 이름 입력 */}
        <div className="mb-4">
          <label className="text-xs text-gray-400 block mb-1.5">이름 (닉네임 가능)</label>
          <input
            type="text"
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              setError("");
            }}
            onKeyDown={(e) => e.key === "Enter" && handleSignup()}
            placeholder="예: 홍길동"
            className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white placeholder-gray-600 outline-none focus:border-yellow-400/50"
          />
          {error && <p className="text-xs text-red-400 mt-1.5">{error}</p>}
        </div>

        {/* 가입 버튼 */}
        <button
          onClick={handleSignup}
          className="w-full py-4 rounded-2xl bg-gradient-to-r from-yellow-500 to-amber-500 text-gray-900 font-bold text-base shadow-lg shadow-yellow-500/20 mb-4"
        >
          {isReferred
            ? "가입하고 쿠폰 + 무료 분석 받기 →"
            : fromGwansang
            ? "가입하고 무료 분석 받기 →"
            : "가입하기 →"}
        </button>

        <p className="text-center text-xs text-gray-600">
          개인정보는 저장되지 않으며 분석 목적으로만 사용됩니다.
        </p>
      </div>
    </div>
  );
}
