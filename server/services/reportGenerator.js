import Anthropic from "@anthropic-ai/sdk";
import { randomUUID } from "crypto";
import { formatSajuSummary } from "../data/formatSaju.js";
import reportStore from "../data/reportStore.js";
import { calculateCompatibility } from "../data/compatibility.js";

const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

const PREMIUM_PRODUCT_ID = "premium-saju-combo";

/**
 * 결제가 확정된 주문(order)을 바탕으로 AI 리포트를 생성하고 저장합니다.
 * @param {object} order - orderStore에 저장된 주문 객체
 * @returns {Promise<{reportId: string, reportText: string, sajuData: object|null}>}
 */
export async function generateReport(order) {
  const { product, sajuData, partnerSajuData, gender, photoBuffer, photoMimeType } = order;

  const isPremium = product.id === PREMIUM_PRODUCT_ID;

  // 궁합 상품: 두 사주로 오행 궁합 데이터를 미리 계산합니다.
  const compatibility = (partnerSajuData && sajuData)
    ? calculateCompatibility(sajuData, partnerSajuData)
    : null;

  const promptText = isPremium
    ? buildPremiumSajuPrompt({ sajuData, gender, hasPhoto: !!photoBuffer })
    : buildPrompt({ product, sajuData, partnerSajuData, compatibility, gender, hasPhoto: !!photoBuffer });

  const content = [{ type: "text", text: promptText }];

  if (photoBuffer) {
    content.push({
      type: "image",
      source: {
        type: "base64",
        media_type: photoMimeType,
        data: photoBuffer.toString("base64")
      }
    });
  }

  const message = await anthropic.messages.create({
    model: "claude-sonnet-4-6",
    max_tokens: isPremium ? 4000 : 1500,
    messages: [{ role: "user", content }]
  });

  const reportText = message.content
    .filter((block) => block.type === "text")
    .map((block) => block.text)
    .join("\n");

  const reportId = randomUUID();
  reportStore.set(reportId, {
    productId: product.id,
    productTitle: product.title,
    sajuData,
    reportText,
    createdAt: new Date().toISOString()
  });

  return { reportId, reportText, sajuData };
}

// ─── 기존 상품용 프롬프트 ────────────────────────────────────────────────────
function buildPrompt({ product, sajuData, partnerSajuData, compatibility, gender, hasPhoto }) {
  // 주의: 아래 시스템 톤 지침은 반드시 유지하세요.
  // - 확정적 예언/의학적・심리적 진단처럼 서술하지 않기
  // - 재미/참고용 콘텐츠임을 은연중에 유지하는 톤
  // - 실존 인물 신원 판별이 아니라 "이미지 속 이목구비 특징"에 대한
  //   관상학적 프레임의 창작적 해석임을 명확히 하기

  const sections = [];

  sections.push(
    `당신은 "페이스코드"라는 관상+사주 해석 콘텐츠를 작성하는 카피라이터입니다.`
  );
  sections.push(
    `이번 리포트의 주제는 "${product.title}"입니다. 이 주제가 다루는 고민: "${product.subtitle}"`
  );
  sections.push(`대상 성별: ${gender || "미상"}`);

  if (sajuData) {
    sections.push(
      `\n다음은 본인의 실제 계산된 사주 데이터입니다. 이 데이터의 숫자나 간지를 임의로 바꾸지 말고 그대로 근거로 활용해 해석하세요.\n\n[본인 사주]\n${formatSajuSummary(sajuData)}`
    );
  }

  if (partnerSajuData) {
    sections.push(
      `\n다음은 상대방의 실제 계산된 사주 데이터입니다. 이 데이터도 임의로 바꾸지 말고 그대로 근거로 활용하세요.\n\n[상대방 사주]\n${formatSajuSummary(partnerSajuData)}`
    );
  }

  if (compatibility) {
    sections.push(
      `\n[오행 궁합 분석 결과 (계산값 — 그대로 활용하세요)]\n` +
      `일간 관계: ${compatibility.relationship}\n` +
      `궁합 요약: ${compatibility.summary}\n` +
      `합산 오행 분포: ${JSON.stringify(compatibility.combinedFiveElements, null, 0)}`
    );
  }

  const instructions = [];
  let stepNum = 1;

  if (hasPhoto) {
    instructions.push(
      `${stepNum++}. 첨부된 얼굴 이미지의 이목구비(이마/눈/코/입/턱) 인상을 관상학적 프레임으로 흥미롭게 서술하세요. ` +
        `특정 인물의 신원을 추정하거나 확정하지 말고, 이미지에 보이는 특징에 대한 해석적 서술로만 다루세요.`
    );
  }
  if (sajuData) {
    instructions.push(
      `${stepNum++}. 위에 제공된 사주 데이터(십신/오행/대운)를 근거로 "${product.title}" 주제에 맞는 성향과 흐름을 풀어내세요. ` +
        `데이터에 없는 간지나 오행을 지어내지 마세요.`
    );
  }
  if (hasPhoto && sajuData) {
    instructions.push(`${stepNum++}. 관상과 사주 두 관점을 하나의 결론으로 자연스럽게 엮어주세요.`);
  }
  instructions.push(
    `${stepNum++}. "${product.subtitle}"라는 질문에 답하는 형태로, 마지막에 가벼운 행동 제안(이럴 때 기회가 온다 식)을 덧붙이세요.`
  );
  instructions.push(
    `${stepNum++}. 톤: 확정적 예언이 아니라 참고・재미 목적의 콘텐츠임이 느껴지는 부드러운 어조. 의학적・심리적 진단처럼 단정하지 마세요.`
  );
  instructions.push(`${stepNum++}. 분량: 400~600자 내외, 소제목 2~3개로 구분해서 작성하세요.`);

  sections.push(`\n[작성 지침]\n${instructions.join("\n")}`);

  return sections.join("\n");
}

// ─── 프리미엄 사주 합본 전용 프롬프트 ─────────────────────────────────────
function buildPremiumSajuPrompt({ sajuData, gender, hasPhoto }) {
  const sections = [];

  sections.push(
    `당신은 "페이스코드"의 정통사주 합본 + 관상 분석 리포트를 작성하는 전문 사주 해설가입니다.`
  );
  sections.push(`대상 성별: ${gender || "미상"}`);

  if (sajuData) {
    sections.push(
      `\n아래는 이 사람의 실제 계산된 사주 데이터입니다. ` +
      `간지·오행·십신·대운 값을 절대 임의로 바꾸지 말고 그대로 근거로 사용하세요.\n\n${formatSajuSummary(sajuData)}`
    );
  }

  sections.push(`
[공통 톤 지침]
- 확정적 예언이나 의학적·심리적 진단처럼 단정하지 마세요.
- 참고·재미 목적의 콘텐츠임이 느껴지는 부드럽고 따뜻한 어조를 유지하세요.
- 특정 인물 신원을 추정하거나 확정하지 마세요.

[출력 형식 — 필수]
아래 12개 섹션을 반드시 순서대로, 각 섹션 제목을 정확히 "## 섹션명" 형식으로 시작해서 작성하세요.
섹션 제목 외에 별도 마크다운(###, **, __ 등)은 사용하지 마세요.
각 섹션은 200~400자 내외로 작성하세요.

## 관상 분석
${hasPhoto
  ? "첨부된 얼굴 이미지의 이목구비(이마/눈/코/입/턱/귀) 특징을 관상학적 프레임으로 흥미롭게 서술하세요. 신원 추정 금지."
  : "사진이 제공되지 않아 관상 분석을 건너뜁니다. 이 섹션은 '사진이 제공되지 않았습니다'라고만 짧게 기재하세요."}

## 나의 사주팔자 & 상세분석
제공된 사주 원국(년주·월주·일주·시주)과 일간의 오행 기운을 바탕으로, 이 사람의 타고난 기질과 삶의 방향성을 전반적으로 서술하세요.

## 일주 분석
일간과 일지 조합(일주)이 나타내는 성격, 대인관계 스타일, 배우자 궁과의 관계를 분석하세요.

## 심성 분석
십신 구성(정관·편관·정재·편재·식신·상관·인수·편인·비견·겁재)의 분포를 바탕으로 내면 심성과 가치관을 풀어내세요.

## 십이운성 분석
일간 기준 십이운성(장생·목욕·관대·건록·제왕·쇠·병·사·묘·절·태·양)의 흐름으로 생애 에너지 곡선을 설명하세요.

## 신살 분석
주요 신살(도화살·역마살·화개살·공망 등)이 있다면 그 특성과 현실적 의미를 재미있게 서술하세요.

## 귀인 분석
천을귀인·문창귀인 등 귀인 성분이 사주에 어떻게 작용하는지, 어떤 상황에서 도움이 오는지 서술하세요.

## 재물운
오행과 십신(정재·편재·식신·상관) 구성을 바탕으로 재물 축적 방식과 재물운 흐름을 분석하세요.

## 건강운
오행 과부족과 일간의 강약을 바탕으로 주의해야 할 신체 부위나 건강 관리 방향을 조언하세요.

## 대운
제공된 대운 목록을 순서대로 언급하며, 각 대운의 오행이 일간에 미치는 영향과 전반적 인생 흐름을 서술하세요.

## 연운과 삼재
올해(현재 연도 기준)의 연운과, 삼재(들삼재·눌삼재·날삼재) 해당 여부 및 주의점을 서술하세요.

## 질문에 대한 답변
위 분석 전체를 종합하여 이 사람에게 전하고 싶은 핵심 메시지 한 가지와, 앞으로 나아가는 데 도움이 될 행동 제안을 따뜻하게 마무리하세요.
`);

  return sections.join("\n");
}
