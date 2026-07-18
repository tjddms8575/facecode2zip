import { Router } from "express";
import Anthropic from "@anthropic-ai/sdk";
import { calculateSaju } from "../data/sajuCalculator.js";
import { formatSajuSummary } from "../data/formatSaju.js";

const router = Router();
const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

// IP+날짜 기반 요청 카운터 (인메모리)
const DAILY_LIMIT = 1;
const requestCounts = new Map(); // key: "IP:YYYY-MM-DD" -> count

function getTodayKey(ip) {
  const today = new Date();
  const dateStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;
  return `${ip}:${dateStr}`;
}

// 자정이 지나면 이전 날짜 항목이 자연스럽게 사용되지 않으므로 주기적 정리
setInterval(() => {
  const today = new Date();
  const dateStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;
  for (const key of requestCounts.keys()) {
    if (!key.endsWith(`:${dateStr}`)) {
      requestCounts.delete(key);
    }
  }
}, 60 * 60 * 1000); // 1시간마다 정리

// POST /api/free-fortune
// body: { name, birthDate, birthTime?, gender }
// 결제 없이 오늘의 운세(4섹션)를 생성해 반환합니다.
router.post("/", async (req, res) => {
  try {
    const { name, birthDate, birthTime, gender } = req.body;

    if (!name || !birthDate || !gender) {
      return res.status(400).json({ error: "이름, 생년월일, 성별이 필요합니다." });
    }

    // IP 기반 하루 제한 체크 (동시 요청 경쟁 방지: 선점 후 실패 시 롤백)
    const ip = req.ip || "unknown";
    const rateLimitKey = getTodayKey(ip);
    const count = requestCounts.get(rateLimitKey) || 0;
    if (count >= DAILY_LIMIT) {
      return res.status(429).json({ error: "오늘 이미 확인하셨어요. 내일 다시 시도해 주세요." });
    }
    // 슬롯을 미리 선점하여 동시 요청이 제한을 우회하지 못하게 함
    requestCounts.set(rateLimitKey, count + 1);

    // 사주 계산
    const sajuData = calculateSaju({ birthDate, birthTime: birthTime || null, gender });
    const sajuSummary = formatSajuSummary(sajuData);

    // 오늘 날짜 계산
    const today = new Date();
    const todayStr = `${today.getFullYear()}년 ${today.getMonth() + 1}월 ${today.getDate()}일`;

    const prompt = `당신은 "페이스코드"의 오늘의 운세를 작성하는 사주 해설가입니다.

이름: ${name}
성별: ${gender === "male" ? "남성" : "여성"}
오늘 날짜: ${todayStr}

아래는 이 사람의 실제 계산된 사주 데이터입니다. 이 데이터를 근거로 오늘 하루의 운세를 풀어내세요.
${sajuSummary}

[작성 지침]
- 확정적 예언이나 의학적·심리적 진단처럼 단정하지 마세요.
- 참고·재미 목적임이 느껴지는 부드럽고 따뜻한 어조를 유지하세요.
- ${name}님을 직접 지칭하며 친근하게 서술하세요.
- 각 섹션은 2~3문장, 80~120자 내외로 간결하게 작성하세요.

[출력 형식 — 필수]
아래 4개 섹션을 반드시 순서대로, 각 섹션 제목을 정확히 "## 섹션명" 형식으로 시작하세요.

## 종합운
오늘 하루 전반적인 에너지와 흐름을 서술하세요.

## 애정운
오늘의 인간관계, 연애, 감정 에너지를 서술하세요.

## 재물운
오늘의 금전, 사업, 기회에 관한 흐름을 서술하세요.

## 건강운
오늘 주의해야 할 신체 에너지나 컨디션 관리 조언을 서술하세요.`;

    const message = await anthropic.messages.create({
      model: "claude-sonnet-4-6",
      max_tokens: 800,
      messages: [{ role: "user", content: prompt }]
    });

    const rawText = message.content
      .filter((b) => b.type === "text")
      .map((b) => b.text)
      .join("\n");

    // 4개 섹션 파싱
    const sections = {};
    const sectionKeys = ["종합운", "애정운", "재물운", "건강운"];
    for (const key of sectionKeys) {
      const regex = new RegExp(`## ${key}[\\s\\S]*?(?=## |$)`);
      const match = rawText.match(regex);
      if (match) {
        sections[key] = match[0].replace(`## ${key}`, "").trim();
      } else {
        sections[key] = "";
      }
    }

    res.json({ sections, todayStr });
  } catch (err) {
    // 생성 실패 시 선점한 슬롯을 롤백하여 사용자가 재시도할 수 있게 함
    const ip = req.ip || "unknown";
    const rateLimitKey = getTodayKey(ip);
    const current = requestCounts.get(rateLimitKey) || 0;
    if (current > 0) requestCounts.set(rateLimitKey, current - 1);

    console.error("오늘의 운세 생성 오류:", err);
    res.status(500).json({ error: "운세 생성 중 오류가 발생했습니다." });
  }
});

export default router;
