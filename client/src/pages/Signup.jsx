import { useNavigate } from "react-router-dom";

export default function Signup() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-6 pb-20">
      <button
        onClick={() => navigate(-1)}
        className="absolute top-4 left-4 flex items-center gap-1 text-sm text-gray-300"
      >
        ← 뒤로
      </button>

      <div className="text-center">
        <span className="text-5xl mb-6 block">🔮</span>
        <h1 className="text-xl font-bold text-white mb-3">회원가입</h1>
        <p className="text-sm text-gray-400 leading-relaxed mb-8">
          회원가입 기능을 열심히 준비하고 있어요.<br />
          조금만 기다려주시면 가장 먼저 알려드릴게요!
        </p>

        <div className="bg-white/5 border border-white/10 rounded-2xl px-5 py-5 text-left mb-6">
          <p className="text-xs text-yellow-400 font-semibold mb-3">🎁 가입하면 받을 수 있는 것</p>
          <ul className="flex flex-col gap-2">
            {[
              "관상 재물운 무료 분석 1회",
              "구매한 리포트 영구 보관",
              "신규 상품 얼리버드 할인",
            ].map((item) => (
              <li key={item} className="flex items-center gap-2 text-xs text-gray-300">
                <span className="text-yellow-400">✓</span> {item}
              </li>
            ))}
          </ul>
        </div>

        <button
          onClick={() => navigate("/")}
          className="w-full py-3 rounded-xl border border-white/20 text-gray-300 text-sm"
        >
          홈으로 돌아가기
        </button>
      </div>
    </div>
  );
}
