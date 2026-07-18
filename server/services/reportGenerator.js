import Anthropic from "@anthropic-ai/sdk";
import { randomUUID } from "crypto";
import { formatSajuSummary } from "../data/formatSaju.js";
import reportStore from "../data/reportStore.js";

const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

/**
 * 결제가 확정된 주문(order)을 바탕으로 관상+사주 AI 리포트를 생성하고 저장합니다.
 * @param {object} order - orderStore에 저장된 주문 객체
 * @returns {Promise<{reportId: string, reportText: string, sajuData: object|null}>}
 */
export async function generateReport(order) {
  const { product, sajuData, gender, photoBuffer, photoMimeType } = order;

  const content = [
    {
      type: "text",
      text: buildPrompt({ product, sajuData, gender, hasPhoto: !!photoBuffer })
    }
  ];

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
    max_tokens: 1500,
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

function buildPrompt({ product, sajuData, gender, hasPhoto }) {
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
      `\n다음은 이 사람의 실제 계산된 사주 데이터입니다. 이 데이터의 숫자나 간지를 임의로 바꾸지 말고 그대로 근거로 활용해 해석하세요.\n\n${formatSajuSummary(sajuData)}`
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
