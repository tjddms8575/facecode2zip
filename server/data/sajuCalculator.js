// 사주(四柱) 계산 로직 - 실제 만세력 계산
//
// lunar-javascript(6tail) 라이브러리를 사용합니다. 이 라이브러리는 절기(24절기) 기준
// 월주 경계, 60갑자 순환 기반 일주, 대운(大運) 계산까지 포함한 정통 만세력 로직을
// 이미 구현하고 있으므로, AI에게 계산을 맡기지 않고 이 모듈에서 "결정값"을 뽑아냅니다.
// AI(Claude)에게는 이 모듈이 계산한 결과만 넘겨 "해석 문장 생성"만 맡깁니다.
//
// 참고: 시간 정보가 없으면 시주(時柱)는 정확하지 않습니다. 이 경우 timeUnknown=true를
// 반환하니, 프롬프트/화면에서 시주 해석을 제외하거나 "참고용"이라고 안내하세요.

import { Solar } from "lunar-javascript";
import { toKoreanGanZhi, toKoreanWuxing, toKoreanShiShen, GAN_MAP, WUXING_MAP } from "./hanjaMap.js";

export function calculateSaju({ birthDate, birthTime, gender }) {
  if (!birthDate) {
    throw new Error("birthDate가 필요합니다. (형식: YYYY-MM-DD)");
  }

  const [year, month, day] = birthDate.split("-").map(Number);
  const timeUnknown = !birthTime;
  const [hour, minute] = timeUnknown ? [12, 0] : birthTime.split(":").map(Number);

  const solar = Solar.fromYmdHms(year, month, day, hour, minute, 0);
  const lunar = solar.getLunar();
  const bazi = lunar.getEightChar();

  // ── 사주 네 기둥(년주/월주/일주/시주) ──────────────────────────────
  const yearGan = bazi.getYearGan();
  const yearZhi = bazi.getYearZhi();
  const monthGan = bazi.getMonthGan();
  const monthZhi = bazi.getMonthZhi();
  const dayGan = bazi.getDayGan();
  const dayZhi = bazi.getDayZhi();
  const timeGan = bazi.getTimeGan();
  const timeZhi = bazi.getTimeZhi();

  const pillars = {
    year: {
      hanja: yearGan + yearZhi,
      korean: toKoreanGanZhi(yearGan + yearZhi),
      wuxingKorean: toKoreanWuxing(bazi.getYearWuXing()),
      tenGodGan: toKoreanShiShen(bazi.getYearShiShenGan()),
      tenGodsZhi: toKoreanShiShen(bazi.getYearShiShenZhi())
    },
    month: {
      hanja: monthGan + monthZhi,
      korean: toKoreanGanZhi(monthGan + monthZhi),
      wuxingKorean: toKoreanWuxing(bazi.getMonthWuXing()),
      tenGodGan: toKoreanShiShen(bazi.getMonthShiShenGan()),
      tenGodsZhi: toKoreanShiShen(bazi.getMonthShiShenZhi())
    },
    day: {
      hanja: dayGan + dayZhi,
      korean: toKoreanGanZhi(dayGan + dayZhi),
      wuxingKorean: toKoreanWuxing(bazi.getDayWuXing()),
      tenGodGan: "일주(본인)",
      tenGodsZhi: toKoreanShiShen(bazi.getDayShiShenZhi())
    },
    time: {
      hanja: timeGan + timeZhi,
      korean: toKoreanGanZhi(timeGan + timeZhi),
      wuxingKorean: toKoreanWuxing(bazi.getTimeWuXing()),
      tenGodGan: toKoreanShiShen(bazi.getTimeShiShenGan()),
      tenGodsZhi: toKoreanShiShen(bazi.getTimeShiShenZhi()),
      unreliable: timeUnknown // 출생시간 미상이면 시주는 참고용
    }
  };

  // ── 일간(日干) = 나를 나타내는 핵심 오행 ──────────────────────────
  const dayMaster = {
    hanja: dayGan,
    korean: GAN_MAP[dayGan] || dayGan,
    element: WUXING_MAP[bazi.getDayWuXing()[0]] || bazi.getDayWuXing()[0]
  };

  // ── 오행 분포 (4기둥의 간+지, 총 8글자 기준 카운트) ─────────────────
  const wuxingChars = [
    bazi.getYearWuXing(),
    bazi.getMonthWuXing(),
    bazi.getDayWuXing(),
    ...(timeUnknown ? [] : [bazi.getTimeWuXing()])
  ].join("");

  const fiveElements = { 목: 0, 화: 0, 토: 0, 금: 0, 수: 0 };
  for (const ch of wuxingChars) {
    const kor = WUXING_MAP[ch];
    if (kor) fiveElements[kor] += 1;
  }

  // ── 대운(大運) - 10년 단위 인생 흐름, 향후 6개 주기 ─────────────────
  let daeyun = [];
  try {
    const genderCode = gender === "male" ? 1 : 0;
    const yun = bazi.getYun(genderCode);
    daeyun = yun.getDaYun(6)
      .filter((d) => d.getGanZhi()) // 첫 항목(출생~대운시작 전)은 간지가 비어있어 제외
      .map((d) => ({
        ageRange: `${d.getStartAge()}~${d.getEndAge()}세`,
        ganZhi: toKoreanGanZhi(d.getGanZhi())
      }));
  } catch (e) {
    // 대운 계산 실패 시 빈 배열로 처리 (리포트 생성은 계속 진행)
    daeyun = [];
  }

  return {
    input: { birthDate, birthTime: timeUnknown ? null : birthTime, gender, timeUnknown },
    lunarDate: lunar.toString(),
    pillars,
    dayMaster,
    fiveElements,
    daeyun
  };
}
