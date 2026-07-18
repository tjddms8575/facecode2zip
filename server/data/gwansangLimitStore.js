/**
 * gwansangLimitStore.js
 *
 * 관상 무료 분석 1회 제한 저장소 (파일 기반, 영구 보존).
 * 날짜 기반이 아닌 "평생 1회" 제한을 위해 별도 파일에 저장합니다.
 */

import { readFileSync, writeFileSync, existsSync } from "fs";
import { dirname, join } from "path";
import { fileURLToPath } from "url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const STORE_PATH = join(__dirname, "gwansang-used.json");

function loadStore() {
  if (!existsSync(STORE_PATH)) return { fingerprints: [], ips: [] };
  try {
    return JSON.parse(readFileSync(STORE_PATH, "utf-8"));
  } catch {
    return { fingerprints: [], ips: [] };
  }
}

function saveStore(data) {
  try {
    writeFileSync(STORE_PATH, JSON.stringify(data), "utf-8");
  } catch (err) {
    console.error("관상 제한 저장 오류:", err);
  }
}

/**
 * 관상 무료 분석 사용 여부를 확인하고, 미사용이면 사용으로 표시합니다.
 * fingerprint 또는 IP 중 하나라도 사용 이력이 있으면 차단합니다.
 *
 * @param {string} fingerprint - 브라우저 localStorage UUID
 * @param {string} ip - 요청 IP
 * @returns {{ allowed: boolean }}
 */
export function checkAndMarkGwansang(fingerprint, ip) {
  const store = loadStore();

  const hasFp = fingerprint && fingerprint.length > 8;

  // 이미 사용한 신호가 있으면 차단
  if (hasFp && store.fingerprints.includes(fingerprint)) {
    return { allowed: false };
  }
  if (store.ips.includes(ip)) {
    return { allowed: false };
  }

  // 사용 표시
  if (hasFp) {
    store.fingerprints.push(fingerprint);
  }
  store.ips.push(ip);
  saveStore(store);

  return { allowed: true };
}

/**
 * 관상 무료 분석 사용 이력을 롤백합니다 (오류 발생 시 호출).
 * @param {string} fingerprint
 * @param {string} ip
 */
export function rollbackGwansang(fingerprint, ip) {
  const store = loadStore();
  store.fingerprints = store.fingerprints.filter((f) => f !== fingerprint);
  store.ips = store.ips.filter((i) => i !== ip);
  saveStore(store);
}
