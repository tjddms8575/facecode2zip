// calculateSaju()의 결과(JSON)를 그대로 AI에 넘기면 토큰 낭비 + 파싱 부담이 있어,
// 사람이 읽기 좋은 한글 요약 텍스트로 변환합니다. AI는 이 텍스트를 "해석"만 담당합니다.

export function formatSajuSummary(sajuData) {
  if (!sajuData) return "사주 데이터 없음";

  const { pillars, dayMaster, fiveElements, daeyun, input } = sajuData;

  const lines = [];

  lines.push(`[사주 원국]`);
  lines.push(
    `년주 ${pillars.year.korean}(${pillars.year.wuxingKorean}) · ` +
    `월주 ${pillars.month.korean}(${pillars.month.wuxingKorean}) · ` +
    `일주 ${pillars.day.korean}(${pillars.day.wuxingKorean})` +
    (pillars.time.unreliable ? "" : ` · 시주 ${pillars.time.korean}(${pillars.time.wuxingKorean})`)
  );
  if (pillars.time.unreliable) {
    lines.push(`(※ 출생시간 정보가 없어 시주는 계산에서 제외했습니다.)`);
  }

  lines.push(``);
  lines.push(`[일간(본인)] ${dayMaster.korean} - 오행 '${dayMaster.element}' 기운이 나를 대표합니다.`);

  lines.push(``);
  lines.push(`[십신 - 각 기둥이 일간과 맺는 관계]`);
  lines.push(`- 년주: ${pillars.year.tenGodGan}`);
  lines.push(`- 월주: ${pillars.month.tenGodGan}`);
  if (!pillars.time.unreliable) {
    lines.push(`- 시주: ${pillars.time.tenGodGan}`);
  }

  lines.push(``);
  lines.push(`[오행 분포] 목 ${fiveElements.목} · 화 ${fiveElements.화} · 토 ${fiveElements.토} · 금 ${fiveElements.금} · 수 ${fiveElements.수}`);

  const maxEl = Object.entries(fiveElements).sort((a, b) => b[1] - a[1])[0];
  const minEl = Object.entries(fiveElements).sort((a, b) => a[1] - b[1])[0];
  lines.push(`(가장 강한 오행: ${maxEl[0]}, 가장 약하거나 없는 오행: ${minEl[0]})`);

  if (daeyun && daeyun.length > 0) {
    lines.push(``);
    lines.push(`[대운 - 10년 단위 인생 흐름]`);
    daeyun.forEach((d) => lines.push(`- ${d.ageRange}: ${d.ganZhi}`));
  }

  return lines.join("\n");
}
