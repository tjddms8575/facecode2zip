import { useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import useAuth from "../hooks/useAuth.js";
import LoginModal from "../components/LoginModal.jsx";

export default function MyPage() {
  const { user, loading, logout } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [showLoginModal, setShowLoginModal] = useState(false);

  // auth=success 쿼리 파라미터 처리 (카카오 로그인 후 복귀)
  const authResult = searchParams.get("auth");

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <p className="text-sm text-gray-400">불러오는 중...</p>
      </div>
    );
  }

  // ── 비로그인 화면 ────────────────────────────────────────────────────────
  if (!user) {
    return (
      <div className="pb-6">
        <div className="w-full">
          <img
            src="/hero.png"
            alt="페이스코드"
            className="w-full object-cover"
            style={{ aspectRatio: "16/9" }}
          />
        </div>
        <div className="px-5 pt-8 flex flex-col items-center text-center">
          <span className="text-5xl mb-4">👤</span>
          <h1 className="text-lg font-bold text-white mb-2">마이페이지</h1>
          <p className="text-sm text-gray-400 leading-relaxed mb-6">
            로그인하면 분석 결과와 구매 내역을<br />언제든 다시 확인할 수 있어요.
          </p>
          <button
            onClick={() => setShowLoginModal(true)}
            className="w-full max-w-xs py-3.5 rounded-2xl font-bold text-[#381E1F] text-sm"
            style={{ background: "#FEE500" }}
          >
            카카오로 로그인하기
          </button>
        </div>

        <LoginModal
          isOpen={showLoginModal}
          onClose={() => setShowLoginModal(false)}
          reason="마이페이지를 이용하려면 로그인이 필요해요."
          returnTo="/mypage"
        />
      </div>
    );
  }

  // ── 로그인 화면 ──────────────────────────────────────────────────────────
  return (
    <div className="pb-6">
      {/* 프로필 헤더 */}
      <div className="px-5 pt-8 pb-6 flex items-center gap-4">
        {user.profileImage ? (
          <img
            src={user.profileImage}
            alt={user.name}
            className="w-14 h-14 rounded-full object-cover border-2 border-brand-400/40"
          />
        ) : (
          <div className="w-14 h-14 rounded-full bg-brand-500/20 border-2 border-brand-400/40 flex items-center justify-center text-2xl">
            👤
          </div>
        )}
        <div>
          <p className="text-white font-bold">{user.name}</p>
          <p className="text-xs text-gray-500 mt-0.5">카카오 계정</p>
        </div>
      </div>

      {/* 로그인 성공 알림 */}
      {authResult === "success" && (
        <div className="mx-5 mb-4 bg-green-900/20 border border-green-400/25 rounded-2xl px-4 py-3 text-sm text-green-300">
          ✅ 로그인되었습니다!
        </div>
      )}

      <div className="px-5 flex flex-col gap-4">
        {/* 분석 히스토리 플레이스홀더 */}
        <div>
          <p className="text-xs text-gray-500 font-semibold mb-2 uppercase tracking-wide">분석 히스토리</p>
          <div className="bg-[#1a1220] border border-white/10 rounded-2xl p-5 text-center">
            <p className="text-sm text-gray-400">
              아직 저장된 분석 결과가 없어요.
            </p>
            <button
              onClick={() => navigate("/free-gwansang")}
              className="mt-3 px-4 py-2 rounded-xl bg-brand-500/20 border border-brand-400/30 text-brand-300 text-xs font-semibold"
            >
              무료 분석 시작하기
            </button>
          </div>
        </div>

        {/* 로그아웃 */}
        <button
          onClick={async () => { await logout(); navigate("/"); }}
          className="w-full py-3 rounded-2xl bg-white/5 border border-white/10 text-sm text-gray-400 hover:text-white transition"
        >
          로그아웃
        </button>
      </div>
    </div>
  );
}
