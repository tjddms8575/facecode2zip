export default function MyPage() {
  return (
    <div className="pb-6">
      {/* 히어로 이미지 */}
      <div className="w-full">
        <img
          src="/hero.png"
          alt="페이스코드 — AI 관상·사주·운세 통합 분석 플랫폼"
          className="w-full object-cover"
          style={{ aspectRatio: "16/9" }}
        />
      </div>
      <div className="px-4 pt-6">
      <h1 className="text-lg font-bold mb-4">MY</h1>
      <div className="bg-[#1a1220] border border-white/10 rounded-xl p-6 text-center text-sm text-gray-400">
        <p>아직 로그인 기능이 연결되지 않았어요.</p>
        <p className="mt-1">TODO: 회원가입/로그인 + 과거 리포트 히스토리 연동</p>
      </div>
    </div>
    </div>
  );
}
