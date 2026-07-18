/**
 * fortuneLimitStore.js
 *
 * 파일 기반 운세 제한 저장소.
 * 인메모리 Map 대신 JSON 파일에 저장해 서버 재시작 후에도 제한이 유지됩니다.
 *
 * 다중 신호 방식(multi-signal enforcement):
 *   1. input_hash: 이름+생년월일+성별의 해시 → 기기/IP를 바꿔도 같은 사람이면 차단
 *   2. fingerprint: 브라우저 localStorage UUID → 같은 브라우저에서 다른 정보로 우회 차단
 *   3. ip: 요청 IP → 위의 두 신호를 모두 우회했을 때 마지막 방어선
 *
 * 세 신호 중 하나라도 한도를 넘으면 요청을 거부합니다.
 */

import { readFileSync, writeFileSync, existsSync } from "fs";
import { createHash } from "crypto";
import { dirname, join } from "path";
import { fileURLToPath } from "url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const STORE_PATH = join(__dirname, "fortune-limits.json");

function loadStore() {
  if (!existsSync(STORE_PATH)) return {};
  try {
    return JSON.parse(readFileSync(STORE_PATH, "utf-8"));
  } catch {
    return {};
  }
}

function saveStore(data) {
  try {
    writeFileSync(STORE_PATH, JSON.stringify(data), "utf-8");
  } catch (err) {
    console.error("운세 제한 저장 오류:", err);
  }
}

function getTodayDateStr() {
  const today = new Date();
  return `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;
}

/** 오늘 날짜가 아닌 이전 항목을 제거합니다. */
function purgeOldEntries(store) {
  const todayStr = getTodayDateStr();
  for (const key of Object.keys(store)) {
    if (!key.endsWith(`:${todayStr}`)) {
      delete store[key];
    }
  }
}

/**
 * 이름, 생년월일, 성별을 정규화해 결정론적 해시를 반환합니다.
 * 기기나 IP가 달라도 같은 정보면 같은 해시가 나옵니다.
 */
export function hashUserInput(name, birthDate, gender) {
  const normalized = `${name.trim().toLowerCase()}|${birthDate.trim()}|${gender.trim().toLowerCase()}`;
  return createHash("sha256").update(normalized).digest("hex").slice(0, 32);
}

/**
 * 다중 신호를 확인하고 허용 여부를 결정합니다.
 * 세 신호(input_hash, fingerprint, ip) 중 하나라도 한도를 초과하면 차단합니다.
 * 허용된 경우 세 키 모두를 선점 증가합니다.
 *
 * @param {string} inputHash  - hashUserInput() 결과
 * @param {string} fingerprint - 브라우저 localStorage UUID (없을 수 있음)
 * @param {string} ip          - 요청 IP
 * @param {number} limit       - 하루 최대 횟수
 * @returns {{ allowed: boolean, keys: string[] }}
 */
export function checkAndIncrement(inputHash, fingerprint, ip, limit) {
  const store = loadStore();
  purgeOldEntries(store);

  const todayStr = getTodayDateStr();
  const keys = [
    `ih:${inputHash}:${todayStr}`,
    ...(fingerprint && fingerprint.length > 8 ? [`fp:${fingerprint}:${todayStr}`] : []),
    `ip:${ip}:${todayStr}`,
  ];

  // 세 신호 중 하나라도 한도를 넘으면 차단
  for (const key of keys) {
    if ((store[key] || 0) >= limit) {
      saveStore(store);
      return { allowed: false, keys };
    }
  }

  // 모두 허용: 세 키 모두 증가
  for (const key of keys) {
    store[key] = (store[key] || 0) + 1;
  }
  saveStore(store);
  return { allowed: true, keys };
}

/**
 * 요청 실패 시 선점한 슬롯을 롤백합니다.
 * @param {string[]} keys
 */
export function rollback(keys) {
  const store = loadStore();
  for (const key of keys) {
    if (store[key] && store[key] > 0) {
      store[key] -= 1;
      if (store[key] === 0) delete store[key];
    }
  }
  saveStore(store);
}

/**
 * 오늘 사용한 횟수(input_hash 기준)를 반환합니다.
 * @param {string} inputHash
 */
export function getCount(inputHash) {
  const store = loadStore();
  const todayStr = getTodayDateStr();
  return store[`ih:${inputHash}:${todayStr}`] || 0;
}

/**
 * fingerprint 또는 IP 기준으로 오늘 남은 횟수를 반환합니다.
 * @param {string} fingerprint - 브라우저 localStorage UUID
 * @param {string} ip          - 요청 IP
 * @param {number} limit       - 하루 최대 횟수
 * @returns {number} 남은 횟수
 */
export function getRemainingBySignals(fingerprint, ip, limit) {
  const store = loadStore();
  purgeOldEntries(store);
  const todayStr = getTodayDateStr();

  const signals = [
    ...(fingerprint && fingerprint.length > 8 ? [`fp:${fingerprint}:${todayStr}`] : []),
    `ip:${ip}:${todayStr}`,
  ];

  let minRemaining = limit;
  for (const key of signals) {
    const used = store[key] || 0;
    const remaining = Math.max(0, limit - used);
    if (remaining < minRemaining) minRemaining = remaining;
  }
  return minRemaining;
}
