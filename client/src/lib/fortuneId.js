/**
 * fortuneId.js
 *
 * 브라우저에 고유한 운세 식별자를 생성해 localStorage에 보관합니다.
 * 서버는 이 값을 X-Fortune-ID 헤더로 받아 하루 제한에 사용합니다.
 * IP가 달라져도(VPN, 네트워크 변경, 기기 전환) 같은 브라우저라면 제한이 유지됩니다.
 */

const STORAGE_KEY = "facecode2_fortune_id";

export function getFortuneId() {
  let id = localStorage.getItem(STORAGE_KEY);
  if (!id) {
    id = `fid_${crypto.randomUUID()}`;
    localStorage.setItem(STORAGE_KEY, id);
  }
  return id;
}
