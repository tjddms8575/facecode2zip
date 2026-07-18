// 토스페이먼츠는 결제위젯 초기화 시 customerKey(구매자 식별값)가 필요합니다.
// 아직 회원 시스템이 없는 MVP 단계라, 브라우저별로 랜덤 키를 생성해 localStorage에 보관합니다.
// TODO: 회원 시스템 도입 후에는 로그인한 유저의 고유 ID로 교체하세요.

const STORAGE_KEY = "facecode2_customer_key";

export function getCustomerKey() {
  let key = localStorage.getItem(STORAGE_KEY);
  if (!key) {
    key = `guest_${crypto.randomUUID()}`;
    localStorage.setItem(STORAGE_KEY, key);
  }
  return key;
}
