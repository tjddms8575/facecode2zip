/**
 * In-memory user store (MVP — resets on server restart).
 * Schema: { id, kakaoId, name, profileImage, createdAt }
 */

const users = new Map(); // id → user
const byKakaoId = new Map(); // kakaoId → id

let nextId = 1;

export function findOrCreateByKakao(kakaoId, profile) {
  const existing = byKakaoId.get(String(kakaoId));
  if (existing) {
    const user = users.get(existing);
    // Refresh profile on each login
    user.name = profile.name ?? user.name;
    user.profileImage = profile.profileImage ?? user.profileImage;
    return user;
  }

  const id = String(nextId++);
  const user = {
    id,
    kakaoId: String(kakaoId),
    name: profile.name || "카카오 사용자",
    profileImage: profile.profileImage || null,
    createdAt: new Date().toISOString(),
  };
  users.set(id, user);
  byKakaoId.set(String(kakaoId), id);
  return user;
}

export function findById(id) {
  return users.get(String(id)) ?? null;
}

export function publicProfile(user) {
  if (!user) return null;
  const { id, name, profileImage, createdAt } = user;
  return { id, name, profileImage, createdAt };
}
