import { Link, useLocation } from "react-router-dom";

const tabs = [
  { path: "/", label: "홈", icon: "🏠" },
  { path: "/search", label: "검색", icon: "🔍" },
  { path: "/bookmarks", label: "북마크", icon: "🔖" },
  { path: "/mypage", label: "MY", icon: "👤" }
];

export default function BottomNav() {
  const location = useLocation();

  return (
    <nav className="fixed bottom-0 left-0 right-0 max-w-md mx-auto bg-[#1a1220]/95 backdrop-blur border-t border-white/10">
      <div className="flex justify-around py-2">
        {tabs.map((tab) => {
          const active = location.pathname === tab.path;
          return (
            <Link
              key={tab.path}
              to={tab.path}
              className={`flex flex-col items-center gap-1 px-3 py-1 text-xs ${
                active ? "text-brand-400" : "text-gray-400"
              }`}
            >
              <span className="text-lg">{tab.icon}</span>
              {tab.label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
