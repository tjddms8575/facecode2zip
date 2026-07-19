import { Router } from "express";
import crypto from "crypto";
import jwt from "jsonwebtoken";
import { findOrCreateByKakao, findById, publicProfile } from "../data/userStore.js";
import orderStore from "../data/orderStore.js";
import reportStore from "../data/reportStore.js";
import { migrateGwansangByAnonymous } from "../data/gwansangResultStore.js";
import { requireAuth } from "../middleware/authMiddleware.js";

const router = Router();

// ── JWT / Cookie 설정 ─────────────────────────────────────────────────────
const JWT_SECRET = process.env.SESSION_SECRET;
const JWT_EXPIRES = "30d";
const COOKIE_NAME = "fc_token";
const CSRF_COOKIE = "fc_oauth_state";

if (!JWT_SECRET) {
  console.error("[auth] FATAL: SESSION_SECRET 환경 변수가 설정되지 않았습니다. 인증 라우트가 비활성화됩니다.");
}

// ── Kakao OAuth 설정 ──────────────────────────────────────────────────────
const KAKAO_CLIENT_ID = process.env.KAKAO_CLIENT_ID || "";
const KAKAO_CLIENT_SECRET = process.env.KAKAO_CLIENT_SECRET || "";

function getRedirectUri(req) {
  if (process.env.KAKAO_REDIRECT_URI) return process.env.KAKAO_REDIRECT_URI;
  const proto = req.headers["x-forwarded-proto"] || req.protocol;
  const host = req.headers["x-forwarded-host"] || req.headers.host;
  return `${proto}://${host}/api/auth/kakao/callback`;
}

// ── 보안 헬퍼 ─────────────────────────────────────────────────────────────

/** returnTo가 내부 경로인지 검증 (오픈 리다이렉트 방지) */
function safeReturnTo(returnTo) {
  if (typeof returnTo !== "string") return "/";
  // 반드시 / 로 시작, 프로토콜/도메인 없음
  if (!returnTo.startsWith("/") || returnTo.startsWith("//")) return "/";
  // javascript: 등 scheme 차단
  if (/[^\x20-\x7E]/.test(returnTo)) return "/";
  try {
    // URL 파싱으로 host 없는 순수 경로인지 확인
    const parsed = new URL(returnTo, "http://localhost");
    if (parsed.host !== "localhost") return "/";
    return parsed.pathname + parsed.search;
  } catch {
    return "/";
  }
}

/** JWT 발급 후 httpOnly 쿠키 설정 */
function issueCookie(res, user) {
  const token = jwt.sign({ userId: user.id }, JWT_SECRET, { expiresIn: JWT_EXPIRES });
  res.cookie(COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 30 * 24 * 60 * 60 * 1000, // 30일
  });
}

/** 설정 검사 미들웨어 */
function requireConfig(req, res, next) {
  if (!JWT_SECRET) return res.status(503).json({ error: "인증 서비스가 설정되지 않았습니다. (SESSION_SECRET 누락)" });
  if (!KAKAO_CLIENT_ID) return res.status(503).json({ error: "카카오 로그인이 설정되지 않았습니다. (KAKAO_CLIENT_ID 누락)" });
  next();
}

// ── GET /api/auth/kakao — 카카오 인가 URL로 리다이렉트 ────────────────────
router.get("/kakao", requireConfig, (req, res) => {
  const returnTo = safeReturnTo(req.query.returnTo);
  // anonymousId는 서버가 nonce 쿠키에 보관 — 콜백에서만 읽으므로 클라이언트 위조 불가
  const anonymousId = typeof req.query.anonymousId === "string"
    ? req.query.anonymousId.slice(0, 128) // 길이 제한만 적용
    : null;

  // CSRF 방지: 랜덤 nonce + anonymousId를 함께 단기 쿠키(httpOnly)에 저장
  const nonce = crypto.randomBytes(16).toString("hex");
  const noncePayload = { nonce, returnTo, anonymousId };
  res.cookie(CSRF_COOKIE, Buffer.from(JSON.stringify(noncePayload)).toString("base64url"), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 5 * 60 * 1000,
  });

  // state에는 nonce만 포함 (쿠키와 대조 검증용)
  const state = nonce;

  const redirectUri = getRedirectUri(req);
  const params = new URLSearchParams({
    client_id: KAKAO_CLIENT_ID,
    redirect_uri: redirectUri,
    response_type: "code",
    state,
  });
  res.redirect(`https://kauth.kakao.com/oauth/authorize?${params}`);
});

// ── GET /api/auth/kakao/callback — 카카오 콜백 처리 ──────────────────────
router.get("/kakao/callback", requireConfig, async (req, res) => {
  const { code, state, error } = req.query;

  if (error || !code || !state) {
    return res.redirect(`/?auth=fail&reason=${encodeURIComponent(error || "no_code")}`);
  }

  // 1. CSRF nonce 쿠키 읽기 (httpOnly → 클라이언트가 위조 불가)
  const rawCookie = req.cookies?.[CSRF_COOKIE];
  res.clearCookie(CSRF_COOKIE); // nonce는 일회용
  if (!rawCookie) return res.redirect("/?auth=fail&reason=csrf_missing");

  let savedNonce, returnTo, anonymousId;
  try {
    const parsed = JSON.parse(Buffer.from(rawCookie, "base64url").toString());
    savedNonce = parsed.nonce;
    returnTo = safeReturnTo(parsed.returnTo);
    anonymousId = parsed.anonymousId || null;
  } catch {
    return res.redirect("/?auth=fail&reason=invalid_csrf_cookie");
  }

  // 2. nonce 검증: state(공개) vs 쿠키(서버 보관) 비교
  if (!savedNonce || state !== savedNonce) {
    return res.redirect("/?auth=fail&reason=csrf_mismatch");
  }

  try {
    const redirectUri = getRedirectUri(req);

    // 3. 인가 코드 → 액세스 토큰
    const tokenBody = new URLSearchParams({
      grant_type: "authorization_code",
      client_id: KAKAO_CLIENT_ID,
      redirect_uri: redirectUri,
      code,
      ...(KAKAO_CLIENT_SECRET ? { client_secret: KAKAO_CLIENT_SECRET } : {}),
    });

    const tokenRes = await fetch("https://kauth.kakao.com/oauth/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: tokenBody,
    });
    const tokenData = await tokenRes.json();
    if (!tokenRes.ok || !tokenData.access_token) {
      throw new Error(tokenData.error_description || "Token exchange failed");
    }

    // 4. 액세스 토큰 → 사용자 프로필
    const profileRes = await fetch("https://kapi.kakao.com/v2/user/me", {
      headers: { Authorization: `Bearer ${tokenData.access_token}` },
    });
    const profileData = await profileRes.json();
    if (!profileRes.ok) throw new Error("Profile fetch failed");

    const kakaoId = profileData.id;
    const kakaoProfile = {
      name:
        profileData.kakao_account?.profile?.nickname ||
        profileData.properties?.nickname,
      profileImage:
        profileData.kakao_account?.profile?.profile_image_url ||
        profileData.properties?.profile_image,
    };

    // 5. DB upsert + JWT 쿠키 발급
    const user = findOrCreateByKakao(kakaoId, kakaoProfile);
    issueCookie(res, user);

    // 6. 비회원 세션 자동 이관 (anonymousId는 서버 측 nonce 쿠키에서 읽음 — 클라이언트 위조 불가)
    if (anonymousId) {
      let migratedOrders = 0;
      for (const order of orderStore.values()) {
        if (order.anonymousId === anonymousId && !order.userId) {
          order.userId = user.id;
          migratedOrders++;
          if (order.reportId) {
            const report = reportStore.get(order.reportId);
            if (report && !report.userId) report.userId = user.id;
          }
        }
      }
      const migratedGwansang = migrateGwansangByAnonymous(anonymousId, user.id);
      console.log(`[auth] migrate: orders=${migratedOrders}, gwansang=${migratedGwansang} for user=${user.id}`);
    }

    // 7. 원래 경로로 복귀 (안전하게 검증된 returnTo 사용)
    const dest = returnTo.includes("?")
      ? `${returnTo}&auth=success`
      : `${returnTo}?auth=success`;
    res.redirect(dest);
  } catch (err) {
    console.error("[auth] kakao callback error:", err.message);
    res.redirect(`/?auth=fail&reason=${encodeURIComponent(err.message)}`);
  }
});

// ── GET /api/auth/me ──────────────────────────────────────────────────────
router.get("/me", (req, res) => {
  if (!JWT_SECRET) return res.json({ user: null });

  const token = req.cookies?.[COOKIE_NAME];
  if (!token) return res.json({ user: null });

  try {
    const payload = jwt.verify(token, JWT_SECRET);
    const user = findById(payload.userId);
    res.json({ user: publicProfile(user) });
  } catch {
    res.clearCookie(COOKIE_NAME);
    res.json({ user: null });
  }
});

// ── POST /api/auth/logout ─────────────────────────────────────────────────
router.post("/logout", (req, res) => {
  res.clearCookie(COOKIE_NAME, { httpOnly: true, sameSite: "lax" });
  res.json({ ok: true });
});

// ── POST /api/auth/migrate-session ────────────────────────────────────────
// 비회원 anonymousId(fortuneId)에 연결된 주문·리포트·관상 결과를 로그인 userId로 이관.
router.post("/migrate-session", requireAuth, (req, res) => {
  const userId = req.userId;
  const { anonymousId } = req.body;

  if (!anonymousId || typeof anonymousId !== "string") {
    return res.status(400).json({ error: "anonymousId가 필요합니다." });
  }

  let migratedOrders = 0;
  let migratedReports = 0;

  // 주문 이관
  for (const order of orderStore.values()) {
    if (order.anonymousId === anonymousId && !order.userId) {
      order.userId = userId;
      migratedOrders++;

      // 해당 주문의 리포트도 이관
      if (order.reportId) {
        const report = reportStore.get(order.reportId);
        if (report && !report.userId) {
          report.userId = userId;
          migratedReports++;
        }
      }
    }
  }

  // 무료 관상 분석 결과 이관
  const migratedGwansang = migrateGwansangByAnonymous(anonymousId, userId);

  res.json({ ok: true, migratedOrders, migratedReports, migratedGwansang });
});

export default router;
