// 참고: 현재 MVP 흐름에서는 InputForm.jsx 내부에서 인라인으로 로딩 상태를 처리합니다.
// 이 페이지는 로딩 UI를 독립적으로 다듬고 싶을 때 사용할 수 있는 데모/재사용 페이지입니다.

export default function Loading() {
  return (
    <div className="min-h-[80vh] flex flex-col items-center justify-center px-6 text-center">
      <div className="text-5xl mb-4 animate-bounce">🔮</div>
      <p className="font-semibold text-lg">관상과 사주를 분석하고 있어요</p>
      <p className="text-sm text-gray-400 mt-2">잠시만 기다려주세요...</p>
    </div>
  );
}
