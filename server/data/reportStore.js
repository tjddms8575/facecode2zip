// 리포트 저장소 — Replit 내장 PostgreSQL 기반
// 서버를 재시작해도 리포트가 유지됩니다.

import pool from "./db.js";

/** DB 행 → JS 리포트 객체 변환 */
function rowToReport(row) {
  if (!row) return null;
  return {
    id: row.id,
    productId: row.product_id,
    productTitle: row.product_title,
    sajuData: row.saju_data,
    reportText: row.report_text,
    userId: row.user_id,
    createdAt: row.created_at,
  };
}

// ── 리포트 단건 조회 ──────────────────────────────────────────────────────────
export async function getReport(id) {
  const { rows } = await pool.query(
    "SELECT * FROM reports WHERE id = $1",
    [id]
  );
  return rowToReport(rows[0]);
}

// ── 리포트 저장 ───────────────────────────────────────────────────────────────
export async function setReport(id, data) {
  await pool.query(
    `INSERT INTO reports (id, product_id, product_title, saju_data, report_text, user_id, created_at)
     VALUES ($1, $2, $3, $4, $5, $6, NOW())`,
    [
      id,
      data.productId || null,
      data.productTitle || null,
      data.sajuData ? JSON.stringify(data.sajuData) : null,
      data.reportText || null,
      data.userId || null,
    ]
  );
}

// ── 리포트 부분 업데이트 (userId 태깅 등) ────────────────────────────────────
export async function updateReport(id, fields) {
  const allowed = { userId: "user_id" };
  const setClauses = [];
  const params = [];
  let i = 1;

  for (const [jsKey, col] of Object.entries(allowed)) {
    if (jsKey in fields) {
      setClauses.push(`${col} = $${i++}`);
      params.push(fields[jsKey] ?? null);
    }
  }
  if (setClauses.length === 0) return;

  params.push(id);
  await pool.query(
    `UPDATE reports SET ${setClauses.join(", ")} WHERE id = $${i}`,
    params
  );
}

// 기존 코드와의 호환을 위해 default export로 객체 형태도 제공합니다.
const reportStore = { get: getReport, set: setReport, update: updateReport };
export default reportStore;
