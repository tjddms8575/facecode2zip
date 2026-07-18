import { useNavigate } from "react-router-dom";
import FreeWealthBanner from "../components/FreeWealthBanner.jsx";

// 샘플 미리보기 카드 (하드코딩된 블러 결과)
const PREVIEW_CARDS = [
  {
    icon: "💰",
    label: "재물운 키워드",
    preview: "눈썹 끝이 위로 솟은 형태는 의지력과 재물 흡수력을 나타냅니다. 올해 하반기…",
  },
  {
    icon: "📈",
    label: "돈이 들어오는 시기",
    preview: "이마 중앙의 넓이로 보아 3월과 9월에 예상치 못한 수입의 흐름이…",
  },
  {
    icon: "✨",
    label: "종합 재물운 평가",
    preview: "전반적으로 재물을 모으는 데 유리한 관상입니다. 다만 충동 지출을 주의해야…",
  },
];

const BENEFITS = [
  { icon: "⚡", title: "20초 분석", desc: "사진 한 장으로 즉시 결과" },
  { icon: "🎁", title: "신규회원 무료", desc: "첫 분석은 완전 무료" },
  { icon: "🔒", title: "개인정보 안전", desc: "분석 후 사진 즉시 삭제" },
];

export default function Home() {
  const navigate = useNavigate();

  return (
    <div className="pb-6">
      {/* ── 히어로 이미지 ── */}
      <div className="w-full">
        <img
          src="/hero.png"
          alt="페이스코드 — AI 관상·사주·운세 통합 분석 플랫폼"
          className="w-full object-cover"
          style={{ aspectRatio: "16/9" }}
        />
      </div>

      {/* ── 무료 관상 재물운 체험 배너 ── */}
      <div className="pt-5" id="section-fortune">
        <FreeWealthBanner />
      </div>

      {/* ── 결과 미리보기 ── */}
      <div className="px-4 mt-2">
        <div className="flex items-center justify-between mb-3">
          <p className="text-sm font-bold text-white">AI 분석 결과는 이렇게 생겨요</p>
          <span className="text-[10px] text-gray-500 bg-white/5 border border-white/10 rounded-full px-2 py-0.5">
            미리보기
          </span>
        </div>

        <div className="flex flex-col gap-3 relative">
          {PREVIEW_CARDS.map((card, i) => (
            <button
              key={i}
              onClick={() => navigate("/free-gwansang")}
              className="relative w-full rounded-2xl border border-white/10 bg-gradient-to-br from-white/5 to-transparent px-4 py-4 text-left overflow-hidden"
            >
              <div className="flex items-center gap-2 mb-2">
                <span className="text-lg">{card.icon}</span>
                <p className="text-sm font-semibold text-white">{card.label}</p>
              </div>
              {/* Blurred content */}
              <p className="text-xs text-gray-300 leading-relaxed blur-sm select-none">
                {card.preview}
              </p>
              {/* Lock overlay */}
              <div className="absolute inset-0 flex items-center justify-end pr-4">
                <span className="text-xs font-semibold bg-yellow-500/20 border border-yellow-400/40 text-yellow-300 rounded-full px-2.5 py-1">
                  🔒 무료 체험으로 확인
                </span>
              </div>
            </button>
          ))}

          {/* Bottom gradient fade */}
          <div className="absolute bottom-0 left-0 right-0 h-16 bg-gradient-to-t from-[#0f0a14] to-transparent pointer-events-none" />
        </div>

        <button
          onClick={() => navigate("/free-gwansang")}
          className="w-full mt-4 py-3.5 rounded-2xl bg-gradient-to-r from-yellow-500 to-amber-500 text-gray-900 font-bold text-sm shadow-lg shadow-yellow-500/20"
        >
          💰 내 재물운 무료로 확인하기
        </button>
      </div>

      {/* ── 혜택 요약 ── */}
      <div className="px-4 mt-8">
        <p className="text-xs text-gray-500 font-semibold mb-3 uppercase tracking-wide text-center">
          왜 페이스코드인가요?
        </p>
        <div className="grid grid-cols-3 gap-3">
          {BENEFITS.map((b) => (
            <div
              key={b.title}
              className="flex flex-col items-center text-center bg-white/5 border border-white/10 rounded-2xl px-3 py-4"
            >
              <span className="text-2xl mb-2">{b.icon}</span>
              <p className="text-xs font-bold text-white leading-tight">{b.title}</p>
              <p className="text-[10px] text-gray-500 mt-1 leading-tight">{b.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
