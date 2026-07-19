import { useState, useEffect } from "react";
import { useNavigate, useSearchParams, Link } from "react-router-dom";
import useAuth from "../hooks/useAuth.js";
import LoginModal from "../components/LoginModal.jsx";

// ── 날짜 포맷 ───────────────────────────────────────────────────────────────
function formatDate(iso) {
  const d = new Date(iso);
  return `${d.getFullYear()}.${String(d.getMonth() + 1).padStart(2, "0")}.${String(d.getDate()).padStart(2, "0")}`;
}

// ── 타입 뱃지 ───────────────────────────────────────────────────────────────
function Badge({ type }) {
  return type === "paid" ? (
    <span className="text-[10px] px-2 py-0.5 rounded-full bg-brand-500/20 text-brand-300 font-semibold border border-brand-400/20">
      유료
    </span>
  ) : (
    <span className="text-[10px] px-2 py-0.5 rounded-full bg-white/10 text-gray-400 font-semibold border border-white/10">
      무료
    </span>
  );
}

// ── 히스토리 카드 ────────────────────────────────────────────────────────────
function HistoryCard({ item, onNavigate }) {
  return (
    <div className="bg-[#1a1220] border border-white/10 rounded-2xl p-4 flex gap-3">
      {/* 썸네일 */}
      {item.thumbnail ? (
        <img
          src={item.thumbnail}
          alt={item.productTitle}
          className="w-14 h-14 rounded-xl object-cover border border-white/10 shrink-0"
          onError={(e) => { e.currentTarget.style.display = "none"; }}
        />
      ) : (
        <div className="w-14 h-14 rounded-xl bg-brand-500/10 border border-white/10 shrink-0 flex items-center justify-center text-2xl">
          {item.type === "paid" ? "🔮" : "👁️"}
        </div>
      )}

      {/* 내용 */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-1.5 mb-0.5">
          <Badge type={item.type} />
          {item.productTag && (
            <span className="text-[10px] text-gray-500">{item.productTag}</span>
          )}
        </div>
        <p className="text-sm font-semibold text-white truncate">{item.productTitle}</p>
        <p className="text-[11px] text-gray-500 mt-0.5">{formatDate(item.createdAt)}</p>
        {item.isMock && (
          <p className="text-[10px] text-yellow-500/70 mt-0.5">샘플 결과</p>
        )}
        {item.type === "paid" && item.amount && (
          <p className="text-[10px] text-gray-500">{item.amount.toLocaleString()}원</p>
        )}
      </div>

      {/* 액션 버튼 */}
      <div className="flex flex-col gap-1.5 shrink-0 justify-center">
        {item.type === "paid" && item.reportId ? (
          <button
            onClick={() => onNavigate(`/report/${item.reportId}`)}
            className="text-xs px-3 py-1.5 rounded-xl bg-brand-500/20 border border-brand-400/30 text-brand-300 font-semibold whitespace-nowrap"
          >
            다시 보기
          </button>
        ) : (
          <>
            <button
              onClick={() => onNavigate("/free-gwansang")}
              className="text-xs px-3 py-1.5 rounded-xl bg-white/5 border border-white/10 text-gray-400 whitespace-nowrap"
            >
              다시 보기
            </button>
            <button
              onClick={() => onNavigate("/shop")}
              className="text-xs px-3 py-1.5 rounded-xl bg-brand-500/20 border border-brand-400/30 text-brand-300 font-semibold whitespace-nowrap"
            >
              정밀 분석
            </button>
          </>
        )}
      </div>
    </div>
  );
}

// ── 쿠폰 섹션 ────────────────────────────────────────────────────────────────
function CouponSection() {
  const coupons = [];
  // 추천인 쿠폰
  const sharerCoupon = localStorage.getItem("gwansangSharerCoupon");
  if (sharerCoupon) coupons.push({ code: sharerCoupon, desc: "추천인 쿠폰" });
  // 가입 시 지급된 쿠폰 (FRIEND10)
  const referralCoupon = localStorage.getItem("gwansangCoupon");
  if (referralCoupon) coupons.push({ code: referralCoupon, desc: "친구 초대 쿠폰" });

  if (coupons.length === 0) return null;

  return (
    <div>
      <p className="text-xs text-gray-500 font-semibold mb-2 uppercase tracking-wide">보유 쿠폰</p>
      <div className="flex flex-col gap-2">
        {coupons.map((c) => (
          <div
            key={c.code}
            className="bg-[#1a1220] border border-brand-400/20 rounded-2xl px-4 py-3 flex items-center justify-between"
          >
            <div>
              <p className="text-xs text-gray-400">{c.desc}</p>
              <p className="text-sm font-bold text-brand-300 tracking-widest mt-0.5">{c.code}</p>
            </div>
            <span className="text-lg">🎟️</span>
          </div>
        ))}
      </div>
    </div>
  );
}

// ── 메인 컴포넌트 ─────────────────────────────────────────────────────────────
export default function MyPage() {
  const { user, loading: authLoading, logout } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [showLoginModal, setShowLoginModal] = useState(false);

  const [history, setHistory] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(false);

  const authResult = searchParams.get("auth");

  // 로그인 사용자의 리포트 히스토리 로드
  useEffect(() => {
    if (!user) return;
    setHistoryLoading(true);
    fetch("/api/my/reports", { credentials: "include" })
      .then((r) => r.json())
      .then((data) => setHistory(data.items || []))
      .catch(() => setHistory([]))
      .finally(() => setHistoryLoading(false));
  }, [user]);

  if (authLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <p className="text-sm text-gray-400">불러오는 중...</p>
      </div>
    );
  }

  // ── 비로그인 화면 ──────────────────────────────────────────────────────────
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

  // ── 로그인 화면 ────────────────────────────────────────────────────────────
  return (
    <div className="pb-24">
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
          ✅ 과거 분석 결과가 연동되었습니다!
        </div>
      )}

      <div className="px-5 flex flex-col gap-5">
        {/* 분석 히스토리 */}
        <div>
          <p className="text-xs text-gray-500 font-semibold mb-2 uppercase tracking-wide">분석 히스토리</p>

          {historyLoading ? (
            <div className="bg-[#1a1220] border border-white/10 rounded-2xl p-5 text-center">
              <p className="text-sm text-gray-400">불러오는 중...</p>
            </div>
          ) : history.length === 0 ? (
            <div className="bg-[#1a1220] border border-white/10 rounded-2xl p-6 text-center">
              <p className="text-3xl mb-3">🔮</p>
              <p className="text-sm text-gray-400">아직 분석 결과가 없어요.</p>
              <p className="text-xs text-gray-500 mt-1 mb-4">무료 관상 분석으로 시작해보세요!</p>
              <Link
                to="/free-gwansang"
                className="inline-block px-5 py-2.5 rounded-xl bg-brand-500/20 border border-brand-400/30 text-brand-300 text-xs font-semibold"
              >
                무료 체험 시작하기
              </Link>
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              {history.map((item) => (
                <HistoryCard key={item.id} item={item} onNavigate={navigate} />
              ))}
            </div>
          )}
        </div>

        {/* 쿠폰 섹션 */}
        <CouponSection />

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
