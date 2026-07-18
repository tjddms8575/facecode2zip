import { useState, useEffect, useRef } from "react";

const REVIEWS = [
  { name: "박*현", stars: 5, text: "재물운 키워드가 소름이었어요. 실제로 이번 달에 예상치 못한 수입이 생겼어요!" },
  { name: "이*진", stars: 5, text: "월별 흐름이 정말 도움됐어요. 조심해야 할 달을 미리 알고 대비할 수 있었어요." },
  { name: "최*원", stars: 4, text: "처음엔 반신반의했는데 리포트 읽다가 깜짝 놀랐어요. 완전 나 얘기잖아요 ㅋㅋ" },
];

function Stars({ count }) {
  return (
    <span className="text-yellow-400 text-xs tracking-tight">
      {"★".repeat(count)}{"☆".repeat(5 - count)}
    </span>
  );
}

export default function SocialProof() {
  const [count, setCount] = useState(247);
  const [current, setCurrent] = useState(0);
  const timerRef = useRef(null);

  // Simulate "live" count ticking up occasionally
  useEffect(() => {
    const id = setInterval(() => {
      setCount((c) => c + Math.floor(Math.random() * 3));
    }, 8000);
    return () => clearInterval(id);
  }, []);

  // Auto-advance carousel
  useEffect(() => {
    timerRef.current = setInterval(() => {
      setCurrent((c) => (c + 1) % REVIEWS.length);
    }, 3500);
    return () => clearInterval(timerRef.current);
  }, []);

  return (
    <div className="flex flex-col gap-3">
      {/* Live stat */}
      <div className="flex items-center justify-center gap-2 py-3 rounded-xl bg-white/5 border border-white/10">
        <span className="text-base">🔥</span>
        <p className="text-sm text-gray-300">
          오늘 <span className="font-bold text-white">{count.toLocaleString()}명</span>이 정밀 분석을 확인했어요
        </p>
      </div>

      {/* Review carousel */}
      <div className="rounded-2xl border border-white/10 bg-white/5 px-4 py-4">
        <p className="text-xs text-gray-500 mb-2">실제 구매 후기</p>
        <div className="min-h-[72px]">
          <Stars count={REVIEWS[current].stars} />
          <p className="text-sm text-gray-300 mt-1 leading-relaxed">"{REVIEWS[current].text}"</p>
          <p className="text-xs text-gray-500 mt-2">— {REVIEWS[current].name}</p>
        </div>
        {/* Dots */}
        <div className="flex justify-center gap-1.5 mt-3">
          {REVIEWS.map((_, i) => (
            <button
              key={i}
              onClick={() => setCurrent(i)}
              className={`w-1.5 h-1.5 rounded-full transition-all ${i === current ? "bg-yellow-400 w-4" : "bg-white/20"}`}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
