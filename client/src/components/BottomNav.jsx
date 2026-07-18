import { Link, useLocation, useNavigate } from "react-router-dom";

// SVG 아이콘 컴포넌트
function IconHome({ active }) {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke={active ? "#f59e0b" : "#9ca3af"} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 12L12 3l9 9" />
      <path d="M9 21V12h6v9" />
      <path d="M3 12v9h18V12" />
    </svg>
  );
}

function IconFortune({ active }) {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke={active ? "#f59e0b" : "#9ca3af"} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="9" />
      <path d="M12 3c0 4.5-2 7-2 9s2 4.5 2 9" />
      <path d="M3 12c4.5 0 7 2 9 2s4.5-2 9-2" />
      <circle cx="12" cy="12" r="2" fill={active ? "#f59e0b" : "#9ca3af"} stroke="none" />
    </svg>
  );
}

function IconShop({ active }) {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke={active ? "#f59e0b" : "#9ca3af"} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <rect x="2" y="7" width="20" height="14" rx="2" />
      <path d="M16 7V5a4 4 0 0 0-8 0v2" />
      <line x1="12" y1="12" x2="12" y2="16" />
      <line x1="10" y1="14" x2="14" y2="14" />
    </svg>
  );
}

function IconMy({ active }) {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke={active ? "#f59e0b" : "#9ca3af"} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="8" r="4" />
      <path d="M4 20c0-4 3.6-7 8-7s8 3 8 7" />
    </svg>
  );
}

export default function BottomNav() {
  const location = useLocation();
  const navigate = useNavigate();

  function scrollToSection(id) {
    // 홈이 아닌 경우 홈으로 이동 후 스크롤
    if (location.pathname !== "/") {
      navigate("/");
      setTimeout(() => {
        document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 150);
    } else {
      document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  const isHome = location.pathname === "/";
  const isMyPage = location.pathname === "/mypage";

  return (
    <nav className="fixed bottom-0 left-0 right-0 max-w-md mx-auto bg-[#120d1a]/95 backdrop-blur border-t border-white/10">
      <div className="flex justify-around py-2 pb-safe">

        {/* 홈 */}
        <Link
          to="/"
          className={`flex flex-col items-center gap-1 px-3 py-1 text-xs ${isHome ? "text-yellow-400" : "text-gray-400"}`}
        >
          <IconHome active={isHome} />
          홈
        </Link>

        {/* 신년운세 */}
        <button
          onClick={() => scrollToSection("section-fortune")}
          className="flex flex-col items-center gap-1 px-3 py-1 text-xs text-gray-400"
        >
          <IconFortune active={false} />
          신년운세
        </button>

        {/* 상품 */}
        <button
          onClick={() => scrollToSection("section-products")}
          className="flex flex-col items-center gap-1 px-3 py-1 text-xs text-gray-400"
        >
          <IconShop active={false} />
          상품
        </button>

        {/* MY */}
        <Link
          to="/mypage"
          className={`flex flex-col items-center gap-1 px-3 py-1 text-xs ${isMyPage ? "text-yellow-400" : "text-gray-400"}`}
        >
          <IconMy active={isMyPage} />
          MY
        </Link>

      </div>
    </nav>
  );
}
