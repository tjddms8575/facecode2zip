import { Router } from "express";
import crypto from "crypto";
import jwt from "jsonwebtoken";
import { findOrCreateByKakao, findById, publicProfile } from "../data/userStore.js";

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

  // CSRF 방지: 랜덤 nonce 생성 → 쿠키에 저장 → state에 포함
  const nonce = crypto.randomBytes(16).toString("hex");
  const statePayload = Buffer.from(JSON.stringify({ nonce, returnTo })).toString("base64url");

  // nonce를 서명된 단기 쿠키에 저장 (5분 유효)
  res.cookie(CSRF_COOKIE, nonce, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 5 * 60 * 1000,
  });

  const redirectUri = getRedirectUri(req);
  const params = new URLSearchParams({
    client_id: KAKAO_CLIENT_ID,
    redirect_uri: redirectUri,
    response_type: "code",
    state: statePayload,
  });
  res.redirect(`https://kauth.kakao.com/oauth/authorize?${params}`);
});

// ── GET /api/auth/kakao/callback — 카카오 콜백 처리 ──────────────────────
router.get("/kakao/callback", requireConfig, async (req, res) => {
  const { code, state, error } = req.query;

  if (error || !code || !state) {
    return res.redirect(`/?auth=fail&reason=${encodeURIComponent(error || "no_code")}`);
  }

  // 1. state 디코딩
  let nonce, returnTo;
  try {
    const decoded = JSON.parse(Buffer.from(state, "base64url").toString());
    nonce = decoded.nonce;
    returnTo = safeReturnTo(decoded.returnTo);
  } catch {
    return res.redirect("/?auth=fail&reason=invalid_state");
  }

  // 2. CSRF nonce 검증: 쿠키와 비교
  const savedNonce = req.cookies?.[CSRF_COOKIE];
  res.clearCookie(CSRF_COOKIE); // nonce는 일회용
  if (!savedNonce || savedNonce !== nonce) {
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

    // 6. 원래 경로로 복귀 (안전하게 검증된 returnTo 사용)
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

export default router;
