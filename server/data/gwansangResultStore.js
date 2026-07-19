/**
 * 무료 관상 분석 결과 저장소 (in-memory MVP).
 * anonymousId(fortuneId) 또는 userId로 결과를 조회할 수 있도록 인덱스를 유지합니다.
 */

// resultId → result
const results = new Map();
// anonymousId → [resultId]
const byAnonymous = new Map();
// userId → [resultId]
const byUser = new Map();

let nextId = 1;

export function saveGwansangResult({ anonymousId, userId, sections, isMock }) {
  const id = `gw-${nextId++}`;
  const entry = {
    id,
    anonymousId: anonymousId || null,
    userId: userId || null,
    sections,
    isMock: !!isMock,
    type: "gwansang-free",
    createdAt: new Date().toISOString(),
  };
  results.set(id, entry);

  if (anonymousId) {
    const list = byAnonymous.get(anonymousId) || [];
    list.push(id);
    byAnonymous.set(anonymousId, list);
  }
  if (userId) {
    const list = byUser.get(userId) || [];
    list.push(id);
    byUser.set(userId, list);
  }
  return entry;
}

/** anonymousId에 연결된 모든 결과를 userId로 이관 */
export function migrateGwansangByAnonymous(anonymousId, userId) {
  const ids = byAnonymous.get(anonymousId) || [];
  for (const id of ids) {
    const entry = results.get(id);
    if (!entry || entry.userId) continue; // 이미 이관된 경우 스킵
    entry.userId = userId;
    const userList = byUser.get(userId) || [];
    userList.push(id);
    byUser.set(userId, userList);
  }
  return ids.length;
}

export function getByUser(userId) {
  const ids = byUser.get(userId) || [];
  return ids.map((id) => results.get(id)).filter(Boolean);
}

export default { saveGwansangResult, migrateGwansangByAnonymous, getByUser };
