import { Router } from "express";
import multer from "multer";
import Anthropic from "@anthropic-ai/sdk";
import { checkAndMarkGwansang, rollbackGwansang } from "../data/gwansangLimitStore.js";

const router = Router();
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB
  fileFilter: (_req, file, cb) => {
    if (!file.mimetype.startsWith("image/")) {
      cb(new Error("이미지 파일만 업로드할 수 있습니다."));
    } else {
      cb(null, true);
    }
  },
});
const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

// POST /api/gwansang-free
router.post("/", upload.single("photo"), async (req, res) => {
  const ip = req.ip || "unknown";
  const fingerprint = req.headers["x-fortune-id"] || "";
  let marked = false;

  try {
    if (!req.file) {
      return res.status(400).json({ error: "사진을 업로드해주세요." });
    }

    // 1회 사용 제한 체크
    const { allowed } = checkAndMarkGwansang(fingerprint, ip);
    if (!allowed) {
      return res.status(429).json({ error: "무료 관상 재물운 분석은 1회만 사용하실 수 있어요." });
    }
    marked = true;

    // base64 변환
    const base64Image = req.file.buffer.toString("base64");
    const mediaType = req.file.mimetype;

    const prompt = `당신은 한국의 관상 전문가입니다. 이 사람의 얼굴 사진을 보고 관상학적으로 재물운을 분석해주세요.

[작성 지침]
- 이마, 눈썹, 눈, 코, 입, 귀, 광대뼈 등 실제 얼굴 특징을 구체적으로 언급하세요.
- 재물운과 관련된 긍정적인 신호와 주의할 신호를 균형있게 서술하세요.
- 확정적 예언이나 의학적 진단처럼 단정하지 마세요.
- 참고·재미 목적임이 느껴지는 부드럽고 따뜻한 어조를 유지하세요.
- 한국어로만 작성하세요.
- 각 섹션은 간결하고 읽기 쉽게 작성하세요.

[출력 형식 — 필수]
아래 4개 섹션을 반드시 순서대로, 각 섹션 제목을 정확히 "## 섹션명" 형식으로 시작하세요.

## 재물운 키워드
이 얼굴에서 읽히는 재물운의 핵심 키워드 3가지를 제시하고 각각 한 문장으로 설명하세요.

## 돈이 들어오는 시기
관상학적으로 재물운이 열리는 시기나 패턴을 2~3문장으로 서술하세요.

## 조심해야 할 지출 패턴
재물이 새는 얼굴 신호와 구체적인 대처법을 2~3문장으로 서술하세요.

## 종합 재물운 평가
전반적인 재물운 평가와 앞으로의 방향을 3~4문장으로 서술하세요.`;

    const message = await anthropic.messages.create({
      model: "claude-sonnet-4-6",
      max_tokens: 1000,
      messages: [
        {
          role: "user",
          content: [
            {
              type: "image",
              source: {
                type: "base64",
                media_type: mediaType,
                data: base64Image,
              },
            },
            { type: "text", text: prompt },
          ],
        },
      ],
    });

    const rawText = message.content
      .filter((b) => b.type === "text")
      .map((b) => b.text)
      .join("\n");

    // 섹션 파싱
    const sections = {};
    const sectionKeys = ["재물운 키워드", "돈이 들어오는 시기", "조심해야 할 지출 패턴", "종합 재물운 평가"];
    for (const key of sectionKeys) {
      const regex = new RegExp(`## ${key}[\\s\\S]*?(?=## |$)`);
      const match = rawText.match(regex);
      if (match) {
        sections[key] = match[0].replace(`## ${key}`, "").trim();
      } else {
        sections[key] = "";
      }
    }

    res.json({ sections });
  } catch (err) {
    // 분석 실패 시 사용 표시 롤백
    if (marked) {
      rollbackGwansang(fingerprint, ip);
    }
    console.error("관상 재물운 분석 오류:", err);
    res.status(500).json({ error: "분석 중 오류가 발생했습니다. 다시 시도해주세요." });
  }
});

export default router;
