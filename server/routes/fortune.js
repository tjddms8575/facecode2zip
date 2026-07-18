import { Router } from "express";
import Anthropic from "@anthropic-ai/sdk";
import { calculateSaju } from "../data/sajuCalculator.js";
import { formatSajuSummary } from "../data/formatSaju.js";
import { hashUserInput, checkAndIncrement, rollback, getRemainingBySignals } from "../data/fortuneLimitStore.js";

const router = Router();
const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

const DAILY_LIMIT = 1;

// GET /api/free-fortune/remaining
// 오늘 남은 무료 운세 횟수를 반환합니다.
router.get("/remaining", (req, res) => {
  const ip = req.ip || "unknown";
  const fingerprint = req.headers["x-fortune-id"] || "";
  const remaining = getRemainingBySignals(fingerprint, ip, DAILY_LIMIT);
  res.json({ remaining, limit: DAILY_LIMIT });
});

// POST /api/free-fortune
// body: { name, birthDate, birthTime?, gender }
// 결제 없이 오늘의 운세(4섹션)를 생성해 반환합니다.
router.post("/", async (req, res) => {
  let incrementedKeys = null;
  try {
    const { name, birthDate, birthTime, gender } = req.body;

    if (!name || !birthDate || !gender) {
      return res.status(400).json({ error: "이름, 생년월일, 성별이 필요합니다." });
    }

    // 다중 신호 하루 제한 체크
    // 1. input_hash: 이름+생년월일+성별 해시 → 기기 불문, 같은 사람이면 차단 (핵심)
    // 2. fingerprint: 브라우저 localStorage UUID → 동일 브라우저에서 다른 정보로 우회 차단
    // 3. ip: 요청 IP → 마지막 방어선
    const ip = req.ip || "unknown";
    const fingerprint = req.headers["x-fortune-id"] || "";
    const inputHash = hashUserInput(name, birthDate, gender);

    const { allowed, keys } = checkAndIncrement(inputHash, fingerprint, ip, DAILY_LIMIT);
    if (!allowed) {
      return res.status(429).json({ error: "오늘 이미 확인하셨어요. 내일 다시 시도해 주세요." });
    }
    incrementedKeys = keys;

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
    if (incrementedKeys) {
      rollback(incrementedKeys);
    }

    console.error("오늘의 운세 생성 오류:", err);
    res.status(500).json({ error: "운세 생성 중 오류가 발생했습니다." });
  }
});

export default router;
