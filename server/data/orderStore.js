// 주문 저장소 — Replit 내장 PostgreSQL 기반
// 서버를 재시작해도 주문이 유지됩니다.
//
// photo_buffer 는 DB에 저장하지 않습니다.
// 결제 확정 → generateReport 호출 → 메모리에서 파기하는 기존 방식을 그대로 유지합니다.
// (서버가 재시작되면 사진은 사라지지만 주문/리포트 데이터는 보존됩니다.)

import pool from "./db.js";

/** DB 행(row) → JS 주문 객체 변환 */
function rowToOrder(row) {
  if (!row) return null;
  return {
    id: row.id,
    productId: row.product_id,
    product: row.product_snapshot,        // title, subtitle, price 스냅샷
    birthDate: row.birth_date,
    birthTime: row.birth_time,
    gender: row.gender,
    sajuData: row.saju_data,
    partnerSajuData: row.partner_saju_data,
    partnerBirthDate: row.partner_birth_date,
    partnerBirthTime: row.partner_birth_time,
    partnerGender: row.partner_gender,
    customerKey: row.customer_key,
    anonymousId: row.anonymous_id,
    userId: row.user_id,
    amount: row.amount,
    originalAmount: row.original_amount,
    couponCode: row.coupon_code,
    status: row.status,
    reportId: row.report_id,
    reportText: row.report_text,
    paymentKey: row.payment_key,
    photoBuffer: null,    // DB에 저장하지 않음 — 결제 확정 전까지만 메모리에 유지
    photoMimeType: null,
    createdAt: row.created_at,
  };
}

// ── 주문 단건 조회 ────────────────────────────────────────────────────────────
export async function getOrder(id) {
  const { rows } = await pool.query(
    "SELECT * FROM orders WHERE id = $1",
    [id]
  );
  return rowToOrder(rows[0]);
}

// ── 주문 생성 ─────────────────────────────────────────────────────────────────
export async function setOrder(id, order) {
  await pool.query(
    `INSERT INTO orders (
       id, product_id, product_snapshot,
       birth_date, birth_time, gender,
       saju_data, partner_saju_data,
       partner_birth_date, partner_birth_time, partner_gender,
       customer_key, anonymous_id, user_id,
       amount, status, created_at
     ) VALUES (
       $1, $2, $3,
       $4, $5, $6,
       $7, $8,
       $9, $10, $11,
       $12, $13, $14,
       $15, $16, NOW()
     )`,
    [
      id,
      order.productId,
      JSON.stringify(order.product),
      order.birthDate || null,
      order.birthTime || null,
      order.gender || null,
      order.sajuData ? JSON.stringify(order.sajuData) : null,
      order.partnerSajuData ? JSON.stringify(order.partnerSajuData) : null,
      order.partnerBirthDate || null,
      order.partnerBirthTime || null,
      order.partnerGender || null,
      order.customerKey || null,
      order.anonymousId || null,
      order.userId || null,
      order.amount,
      order.status || "pending",
    ]
  );
}

// ── 주문 부분 업데이트 ────────────────────────────────────────────────────────
// payments.js, orders.js(쿠폰)에서 특정 필드만 갱신할 때 사용합니다.
const FIELD_MAP = {
  status:         "status",
  reportId:       "report_id",
  reportText:     "report_text",
  paymentKey:     "payment_key",
  userId:         "user_id",
  amount:         "amount",
  originalAmount: "original_amount",
  couponCode:     "coupon_code",
};

export async function updateOrder(id, fields) {
  const setClauses = [];
  const params = [];
  let i = 1;

  for (const [jsKey, col] of Object.entries(FIELD_MAP)) {
    if (jsKey in fields) {
      setClauses.push(`${col} = $${i++}`);
      params.push(fields[jsKey] ?? null);
    }
  }
  if (setClauses.length === 0) return;

  params.push(id);
  await pool.query(
    `UPDATE orders SET ${setClauses.join(", ")} WHERE id = $${i}`,
    params
  );
}

// ── 사용자별 확정 주문 조회 (마이페이지용) ────────────────────────────────────
export async function getOrdersByUserId(userId) {
  const { rows } = await pool.query(
    "SELECT * FROM orders WHERE user_id = $1 AND status = 'confirmed' ORDER BY created_at DESC",
    [userId]
  );
  return rows.map(rowToOrder);
}

// 기존 코드와의 호환을 위해 default export로 객체 형태도 제공합니다.
const orderStore = { get: getOrder, set: setOrder, update: updateOrder, getByUserId: getOrdersByUserId };
export default orderStore;
