// PostgreSQL Pool — 프로젝트 전역에서 공유하는 단일 연결 풀
// Replit 내장 PostgreSQL이 DATABASE_URL 환경변수를 자동으로 주입합니다.

import pg from "pg";
const { Pool } = pg;

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  // Replit 내장 DB는 SSL 불필요 (로컬 소켓)
  ssl: process.env.DATABASE_URL?.includes("localhost") ? false : undefined
});

/**
 * 서버 시작 시 필요한 테이블이 없으면 자동으로 생성합니다.
 * photo_buffer는 DB에 저장하지 않습니다 — 결제 확정 직후 리포트를 생성하고 메모리에서 파기합니다.
 */
export async function initDb() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS orders (
      id UUID PRIMARY KEY,
      product_id TEXT NOT NULL,
      product_snapshot JSONB,
      birth_date TEXT,
      birth_time TEXT,
      gender TEXT,
      saju_data JSONB,
      partner_saju_data JSONB,
      partner_birth_date TEXT,
      partner_birth_time TEXT,
      partner_gender TEXT,
      customer_key TEXT,
      anonymous_id TEXT,
      user_id TEXT,
      amount INTEGER NOT NULL,
      original_amount INTEGER,
      coupon_code TEXT,
      status TEXT NOT NULL DEFAULT 'pending',
      report_id TEXT,
      report_text TEXT,
      payment_key TEXT,
      created_at TIMESTAMP NOT NULL DEFAULT NOW()
    )
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS reports (
      id UUID PRIMARY KEY,
      product_id TEXT,
      product_title TEXT,
      saju_data JSONB,
      report_text TEXT,
      user_id TEXT,
      created_at TIMESTAMP NOT NULL DEFAULT NOW()
    )
  `);

  console.log("[db] orders / reports 테이블 준비 완료");
}

export default pool;
