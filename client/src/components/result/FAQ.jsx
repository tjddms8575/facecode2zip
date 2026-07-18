import { useState } from "react";

const ITEMS = [
  {
    q: "AI 관상 분석은 어떻게 이루어지나요?",
    a: "업로드된 얼굴 사진을 Claude Vision AI가 분석합니다. 눈·코·입·이마·관골 등 관상학적 주요 부위를 인식해 동양 관상학 데이터베이스와 비교하여 결과를 생성합니다.",
  },
  {
    q: "결제 후 바로 결과를 볼 수 있나요?",
    a: "네, 결제 완료 즉시 AI 분석이 시작되며 보통 20~40초 내에 전체 리포트를 확인할 수 있습니다.",
  },
  {
    q: "환불은 어떻게 하나요?",
    a: "리포트를 열람하지 않은 경우 결제 후 24시간 이내에 고객센터(카카오채널)를 통해 전액 환불 가능합니다. 리포트 열람 후에는 콘텐츠 특성상 환불이 어렵습니다.",
  },
  {
    q: "업로드한 사진은 어떻게 처리되나요?",
    a: "분석에 사용된 사진은 분석 완료 후 즉시 서버에서 삭제됩니다. 제3자에게 공유되거나 마케팅 용도로 사용되지 않습니다.",
  },
  {
    q: "결과가 실제 운세와 다를 수 있나요?",
    a: "AI 관상 분석은 통계적 패턴 기반의 참고용 콘텐츠입니다. 개인의 노력과 환경에 따라 결과는 달라질 수 있으며, 중요한 의사결정의 유일한 근거로 사용하지 않도록 권장합니다.",
  },
];

export default function FAQ() {
  const [open, setOpen] = useState(null);

  return (
    <div>
      <h3 className="text-sm font-bold text-white mb-3">자주 묻는 질문</h3>
      <div className="flex flex-col gap-2">
        {ITEMS.map((item, i) => (
          <div key={i} className="rounded-xl border border-white/10 overflow-hidden">
            <button
              className="w-full flex items-center justify-between px-4 py-3 text-left"
              onClick={() => setOpen(open === i ? null : i)}
            >
              <span className="text-sm text-gray-200 font-medium pr-2">{item.q}</span>
              <span className={`text-gray-400 shrink-0 transition-transform ${open === i ? "rotate-180" : ""}`}>
                ▾
              </span>
            </button>
            {open === i && (
              <div className="px-4 pb-3">
                <p className="text-xs text-gray-400 leading-relaxed">{item.a}</p>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
