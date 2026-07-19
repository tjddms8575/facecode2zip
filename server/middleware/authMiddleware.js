/**
 * Auth middleware helpers — JWT 쿠키에서 userId 추출.
 * 실제 인증이 필요한 라우트에는 requireAuth를 사용하고,
 * 선택적으로 userId를 붙이고 싶은 라우트에는 optionalAuth를 사용하세요.
 */
import jwt from "jsonwebtoken";

const COOKIE_NAME = "fc_token";
const JWT_SECRET = process.env.SESSION_SECRET;

/** req.userId 를 설정하고 next(). 미로그인이면 req.userId = null. */
export function optionalAuth(req, _res, next) {
  if (!JWT_SECRET) { req.userId = null; return next(); }
  const token = req.cookies?.[COOKIE_NAME];
  if (!token) { req.userId = null; return next(); }
  try {
    const payload = jwt.verify(token, JWT_SECRET);
    req.userId = payload.userId ?? null;
  } catch {
    req.userId = null;
  }
  next();
}

/** 미로그인이면 401 반환. */
export function requireAuth(req, res, next) {
  optionalAuth(req, res, () => {
    if (!req.userId) return res.status(401).json({ error: "로그인이 필요합니다." });
    next();
  });
}
