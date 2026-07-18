import { useNavigate } from "react-router-dom";

// 블러 처리된 샘플 결과 카드 (호기심 유발용)
const PREVIEW_CARDS = [
  { icon: "💰", label: "재물운 키워드", preview: "눈썹 끝이 위로 솟은 형태는 의지력과 재물 흡수력을 나타냅니다. 올해 하반기에…" },
  { icon: "📈", label: "돈이 들어오는 시기", preview: "이마 중앙의 넓이로 보아 3월과 9월에 예상치 못한 수입의 흐름이 감지됩니다…" },
];

const TRUST_STATS = [
  { value: "3만+", label: "분석 완료" },
  { value: "4.9★", label: "평균 만족도" },
  { value: "20초", label: "결과 확인" },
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

      {/* ── 헤드카피 + 단일 CTA ── */}
      <div className="px-5 pt-6 pb-2 text-center">
        <h1 className="text-xl font-extrabold text-white leading-snug">
          사진 한 장으로<br />
          <span className="text-yellow-400">나의 재물운</span>을 분석해드려요
        </h1>
        <p className="text-xs text-gray-400 mt-2">
          AI가 얼굴에서 재물·운세의 신호를 읽어드립니다
        </p>

        {/* 단 하나의 CTA */}
        <button
          onClick={() => navigate("/free-gwansang")}
          className="w-full mt-5 py-4 rounded-2xl bg-gradient-to-r from-yellow-500 to-amber-500 text-gray-900 font-extrabold text-base shadow-xl shadow-yellow-500/25 active:scale-95 transition-transform"
        >
          📸 사진으로 무료 분석 시작
        </button>

        {/* 신뢰 요소 */}
        <div className="flex justify-center gap-6 mt-4">
          {TRUST_STATS.map((s) => (
            <div key={s.label} className="text-center">
              <p className="text-sm font-bold text-white">{s.value}</p>
              <p className="text-[10px] text-gray-500">{s.label}</p>
            </div>
          ))}
        </div>
      </div>

      {/* ── 결과 미리보기 (호기심 유발) ── */}
      <div className="px-4 mt-6">
        <p className="text-xs text-gray-500 font-semibold mb-3">분석 결과 미리보기</p>
        <div className="flex flex-col gap-2.5">
          {PREVIEW_CARDS.map((card, i) => (
            <div
              key={i}
              className="relative w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3.5 overflow-hidden"
            >
              <div className="flex items-center gap-2 mb-1.5">
                <span className="text-base">{card.icon}</span>
                <p className="text-sm font-semibold text-white">{card.label}</p>
              </div>
              <p className="text-xs text-gray-300 leading-relaxed blur-sm select-none pointer-events-none">
                {card.preview}
              </p>
              {/* 잠금 오버레이 */}
              <div className="absolute inset-0 bg-gradient-to-r from-transparent to-[#0f0a14]/60 flex items-center justify-end pr-3">
                <span className="text-[11px] font-bold text-yellow-300 bg-yellow-500/15 border border-yellow-400/30 rounded-full px-2.5 py-1">
                  🔒 분석 후 공개
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ── 개인정보 안심 문구 ── */}
      <p className="text-center text-[11px] text-gray-600 mt-5 px-4">
        🔒 분석 완료 즉시 사진 삭제 · 개인정보 저장 안 함
      </p>
    </div>
  );
}
