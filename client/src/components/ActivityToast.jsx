// 실시간 활동 알림 토스트 컴포넌트
// 페이지 진입 3초 후 첫 등장, 이후 7.5초 간격(4초 표시 + 3.5초 대기)으로 무한 순환합니다.
// 타이머 체인을 클로저 내부에서 관리하므로 React 상태 변화로 인한 cleanup 간섭이 없습니다.

import { useEffect, useRef, useState } from "react";

const ACTIVITIES = [
  { city: "서울", nick: "김*현", action: "재물운 분석을 완료했어요" },
  { city: "부산", nick: "이*준", action: "사주 리포트를 받았어요" },
  { city: "인천", nick: "박*연", action: "궁합을 확인했어요" },
  { city: "대구", nick: "최*영", action: "무료 관상을 완료했어요" },
  { city: "수원", nick: "오*진", action: "올해 운세를 확인했어요" },
  { city: "광주", nick: "정*민", action: "재물운 분석을 완료했어요" },
  { city: "대전", nick: "한*희", action: "궁합 리포트를 받았어요" },
  { city: "성남", nick: "조*훈", action: "무료 관상을 완료했어요" },
  { city: "전주", nick: "강*아", action: "사주 분석을 완료했어요" },
  { city: "고양", nick: "권*나", action: "운세 리포트를 받았어요" },
  { city: "제주", nick: "문*아", action: "일주 분석을 확인했어요" },
  { city: "창원", nick: "임*서", action: "재물운을 분석했어요" },
  { city: "울산", nick: "신*현", action: "사주 리포트를 받았어요" },
  { city: "안양", nick: "민*준", action: "궁합을 확인했어요" },
  { city: "천안", nick: "백*연", action: "무료 분석을 완료했어요" },
];

const TIMES = ["방금", "1분 전", "2분 전", "3분 전", "5분 전"];

export default function ActivityToast() {
  const [visible, setVisible] = useState(false);
  const [item, setItem] = useState(ACTIVITIES[0]);
  const [time, setTime] = useState("방금");

  // 모든 타이머 ref를 한 곳에서 관리 — unmount 시 일괄 정리
  const timers = useRef([]);

  useEffect(() => {
    let idx = 0;

    function schedule(fn, delay) {
      const id = setTimeout(fn, delay);
      timers.current.push(id);
      return id;
    }

    function showNext() {
      const current = ACTIVITIES[idx % ACTIVITIES.length];
      const t = TIMES[Math.floor(Math.random() * TIMES.length)];
      idx += 1;

      setItem(current);
      setTime(t);
      setVisible(true);

      // 4초 뒤 숨김
      schedule(() => {
        setVisible(false);
        // 3.5초 뒤 다음 항목 표시 (총 주기 7.5초)
        schedule(showNext, 3500);
      }, 4000);
    }

    // 첫 등장: 3초 지연
    schedule(showNext, 3000);

    return () => {
      timers.current.forEach(clearTimeout);
      timers.current = [];
    };
  }, []); // 마운트 시 1회만 실행

  return (
    <div
      aria-live="polite"
      className={`fixed left-3 z-40 transition-all duration-500 ease-out ${
        visible
          ? "opacity-100 translate-y-0"
          : "opacity-0 translate-y-3 pointer-events-none"
      }`}
      style={{ bottom: "76px" }} /* 바텀탭(64px) 위 여유 */
    >
      <div className="flex items-center gap-2.5 bg-[#1c1228]/95 backdrop-blur-sm border border-white/10 rounded-2xl px-3.5 py-2.5 shadow-2xl shadow-black/40 max-w-[260px]">
        <span className="text-base flex-shrink-0">📍</span>
        <div className="min-w-0">
          <p className="text-[11.5px] text-gray-200 leading-snug">
            <span className="font-semibold text-white">
              {item.city} {item.nick}님
            </span>
            이 {item.action}
          </p>
          <p className="text-[10px] text-gray-500 mt-0.5">{time}</p>
        </div>
      </div>
    </div>
  );
}
