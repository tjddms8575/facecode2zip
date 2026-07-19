import { Router } from "express";
import jwt from "jsonwebtoken";
import { findOrCreateByKakao, findById, publicProfile } from "../data/userStore.js";

const router = Router();

const JWT_SECRET = process.env.SESSION_SECRET || "fallback-dev-secret-change-in-prod";
const JWT_EXPIRES = "30d";
const COOKIE_NAME = "fc_token";

// Kakao OAuth config
const KAKAO_CLIENT_ID = process.env.KAKAO_CLIENT_ID || "";
const KAKAO_CLIENT_SECRET = process.env.KAKAO_CLIENT_SECRET || "";

function getRedirectUri(req) {
  if (process.env.KAKAO_REDIRECT_URI) return process.env.KAKAO_REDIRECT_URI;
  const proto = req.headers["x-forwarded-proto"] || req.protocol;
  const host = req.headers["x-forwarded-host"] || req.headers.host;
  return `${proto}://${host}/api/auth/kakao/callback`;
}

function issueCookie(res, user) {
  const token = jwt.sign({ userId: user.id }, JWT_SECRET, { expiresIn: JWT_EXPIRES });
  res.cookie(COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 30 * 24 * 60 * 60 * 1000, // 30 days
  });
}

// ── GET /api/auth/kakao — 카카오 인가 URL로 리다이렉트 ──────────────────────
router.get("/kakao", (req, res) => {
  if (!KAKAO_CLIENT_ID) {
    return res.status(503).json({ error: "카카오 로그인이 설정되지 않았습니다." });
  }
  const returnTo = req.query.returnTo || "/";
  const state = Buffer.from(JSON.stringify({ returnTo })).toString("base64url");
  const redirectUri = getRedirectUri(req);

  const params = new URLSearchParams({
    client_id: KAKAO_CLIENT_ID,
    redirect_uri: redirectUri,
    response_type: "code",
    state,
  });
  res.redirect(`https://kauth.kakao.com/oauth/authorize?${params}`);
});

// ── GET /api/auth/kakao/callback — 카카오 콜백 처리 ───────────────────────
router.get("/kakao/callback", async (req, res) => {
  const { code, state, error } = req.query;

  let returnTo = "/";
  try {
    const decoded = JSON.parse(Buffer.from(state, "base64url").toString());
    returnTo = decoded.returnTo || "/";
  } catch {}

  if (error || !code) {
    return res.redirect(`/?auth=fail&reason=${encodeURIComponent(error || "no_code")}`);
  }

  try {
    const redirectUri = getRedirectUri(req);

    // 1. 인가 코드 → 액세스 토큰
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

    // 2. 액세스 토큰 → 사용자 정보
    const profileRes = await fetch("https://kapi.kakao.com/v2/user/me", {
      headers: { Authorization: `Bearer ${tokenData.access_token}` },
    });
    const profileData = await profileRes.json();
    if (!profileRes.ok) throw new Error("Profile fetch failed");

    const kakaoId = profileData.id;
    const kakaoProfile = {
      name: profileData.kakao_account?.profile?.nickname || profileData.properties?.nickname,
      profileImage:
        profileData.kakao_account?.profile?.profile_image_url ||
        profileData.properties?.profile_image,
    };

    // 3. DB upsert + JWT 발급
    const user = findOrCreateByKakao(kakaoId, kakaoProfile);
    issueCookie(res, user);

    // 4. 원래 페이지로 복귀
    res.redirect(`${returnTo}?auth=success`);
  } catch (err) {
    console.error("[auth] kakao callback error:", err.message);
    res.redirect(`/?auth=fail&reason=${encodeURIComponent(err.message)}`);
  }
});

// ── GET /api/auth/me ───────────────────────────────────────────────────────
router.get("/me", (req, res) => {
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

// ── POST /api/auth/logout ──────────────────────────────────────────────────
router.post("/logout", (req, res) => {
  res.clearCookie(COOKIE_NAME, { httpOnly: true, sameSite: "lax" });
  res.json({ ok: true });
});

export default router;
