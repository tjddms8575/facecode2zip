import { useEffect, useState } from "react";

export default function StickyCTA({ onBuy }) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      // Show after user scrolls past 300px
      setVisible(window.scrollY > 300);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <div
      className={`fixed bottom-20 left-1/2 -translate-x-1/2 w-full max-w-md px-4 z-40 transition-all duration-300 ${
        visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4 pointer-events-none"
      }`}
    >
      <button
        onClick={onBuy}
        className="w-full py-4 rounded-2xl bg-gradient-to-r from-yellow-500 to-amber-500 text-gray-900 font-bold text-base shadow-2xl shadow-yellow-500/30 flex items-center justify-center gap-2"
      >
        <span>💎</span>
        <span>내 상세 리포트 확인하기</span>
        <span className="text-xs font-normal opacity-70">₩9,900</span>
      </button>
    </div>
  );
}
