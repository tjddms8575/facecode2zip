import { useNavigate } from "react-router-dom";

const BENEFITS = [
  { icon: "💰", title: "재물운 키워드 3가지", desc: "내 얼굴에서 읽히는 재물운의 핵심 신호" },
  { icon: "📈", title: "돈이 들어오는 시기", desc: "올해 재물운이 열리는 구체적인 시점" },
  { icon: "⚠️", title: "조심해야 할 지출 패턴", desc: "재물이 새는 얼굴 신호와 대처법" },
];

export default function FreeGwansang() {
  const navigate = useNavigate();

  return (
    <div className="pb-24 relative">
      {/* 헤더 */}
      <div className="w-full">
        <img
          src="/hero.png"
          alt="페이스코드"
          className="w-full object-cover"
          style={{ aspectRatio: "16/9" }}
        />
      </div>

      {/* 뒤로 버튼 */}
      <button
        onClick={() => navigate(-1)}
        className="absolute top-4 left-4 flex items-center gap-1 text-sm text-gray-300 bg-black/40 px-3 py-1 rounded-full"
      >
        ← 뒤로
      </button>

      <div className="px-5 pt-6">
        {/* 타이틀 */}
        <div className="flex items-center gap-2 mb-1">
          <span className="text-xs bg-yellow-400/20 text-yellow-300 border border-yellow-400/30 px-2 py-0.5 rounded-full">신규회원 무료</span>
        </div>
        <h1 className="text-xl font-bold text-white mb-2">관상으로 나의 재물운</h1>
        <p className="text-sm text-gray-400 leading-relaxed mb-6">
          AI가 내 얼굴 사진 한 장으로 재물운의 신호를 분석합니다.<br />
          돈이 머무는 얼굴인지, 스쳐 지나가는 얼굴인지 — 지금 바로 확인해보세요.
        </p>

        {/* 혜택 카드 */}
        <div className="flex flex-col gap-3 mb-8">
          {BENEFITS.map(({ icon, title, desc }) => (
            <div
              key={title}
              className="flex items-start gap-3 bg-white/5 border border-white/10 rounded-xl px-4 py-3"
            >
              <span className="text-xl mt-0.5">{icon}</span>
              <div>
                <p className="text-sm font-semibold text-white">{title}</p>
                <p className="text-xs text-gray-400 mt-0.5">{desc}</p>
              </div>
            </div>
          ))}
        </div>

        {/* 샘플 미리보기 */}
        <div className="bg-gradient-to-br from-yellow-900/30 via-purple-900/20 to-gray-900 border border-yellow-400/20 rounded-2xl px-4 py-4 mb-8">
          <p className="text-xs text-yellow-400/80 font-semibold mb-2">✨ 분석 예시</p>
          <p className="text-xs text-gray-300 leading-relaxed">
            "이마가 넓고 광대뼈가 발달한 얼굴형은 중년 이후 재물운이 강합니다. 특히 2026년 하반기는 재물이 크게 들어올 시기로, 투자보다는 안정적인 저축을 권합니다…"
          </p>
        </div>

        {/* CTA */}
        <button
          onClick={() => navigate("/signup")}
          className="w-full py-4 rounded-2xl bg-gradient-to-r from-yellow-500 to-amber-500 text-gray-900 font-bold text-base shadow-lg shadow-yellow-500/20"
        >
          신규회원 가입하고 무료로 보기 →
        </button>
        <p className="text-center text-xs text-gray-500 mt-3">
          회원가입 후 관상 사진 1장 업로드만으로 분석 완료
        </p>
      </div>
    </div>
  );
}
