// 주문(결제 대기 상태) 저장소 - MVP용 인메모리 Map
// 실제 서비스에서는 DB(PostgreSQL 등)로 교체하세요. 서버 재시작 시 모두 사라집니다.
//
// 주문 하나가 담는 정보:
// {
//   id, productId, product(title/price 스냅샷),
//   birthDate, birthTime, gender,
//   photoBuffer, photoMimeType,   // 사진 원본 (결제 확정 후 리포트 생성에 사용, 이후 파기 권장)
//   sajuData,                     // 주문 시점에 미리 계산해둔 사주 데이터
//   amount, status,               // 'pending' | 'confirmed' | 'failed'
//   createdAt
// }

const orderStore = new Map();

export default orderStore;
