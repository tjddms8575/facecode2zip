/**
 * gwansangLimitStore.js
 *
 * 관상 무료 분석 1회 제한 저장소 (PostgreSQL 기반, 영구 보존).
 * 날짜 기반이 아닌 "평생 1회" 제한을 위해 DB에 저장합니다.
 *
 * 동시성 안전:
 *   - fingerprint/ip 각각에 UNIQUE 제약이 있어 중복 삽입이 DB 레벨에서 차단됩니다.
 *   - "SELECT 후 INSERT" 경쟁 조건을 피하기 위해 INSERT … ON CONFLICT DO NOTHING 을
 *     사용하고 삽입 결과(rowCount)로 허용 여부를 판단합니다.
 */

import pg from "pg";

const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });

/** 서버 시작 시 테이블/인덱스를 생성합니다. */
export async function initGwansangLimitSchema() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS gwansang_used (
      id         SERIAL PRIMARY KEY,
      fingerprint VARCHAR(255) UNIQUE,
      ip          VARCHAR(100) NOT NULL UNIQUE,
      used_at     TIMESTAMP DEFAULT NOW()
    );
    CREATE INDEX IF NOT EXISTS idx_gwansang_fingerprint ON gwansang_used(fingerprint);
    CREATE INDEX IF NOT EXISTS idx_gwansang_ip          ON gwansang_used(ip);
  `);
}

/**
 * 관상 무료 분석 사용 여부를 확인하고, 미사용이면 사용으로 표시합니다.
 * fingerprint 또는 IP 중 하나라도 사용 이력이 있으면 차단합니다.
 *
 * UNIQUE 제약 + ON CONFLICT DO NOTHING 을 이용해 원자적으로 처리하므로
 * 동시 요청이 와도 한 번만 허용됩니다.
 *
 * @param {string} fingerprint - 브라우저 localStorage UUID
 * @param {string} ip - 요청 IP
 * @returns {Promise<{ allowed: boolean }>}
 */
export async function checkAndMarkGwansang(fingerprint, ip) {
  const hasFp = fingerprint && fingerprint.length > 8;

  if (hasFp) {
    // fingerprint 와 ip 를 동시에 삽입 시도
    // UNIQUE 위반(이미 사용한 fingerprint 또는 ip)이면 ON CONFLICT 로 무시됨
    const result = await pool.query(
      `INSERT INTO gwansang_used (fingerprint, ip)
       VALUES ($1, $2)
       ON CONFLICT DO NOTHING`,
      [fingerprint, ip]
    );
    return { allowed: result.rowCount > 0 };
  } else {
    // fingerprint 없이 ip 만 삽입 시도
    const result = await pool.query(
      `INSERT INTO gwansang_used (fingerprint, ip)
       VALUES (NULL, $1)
       ON CONFLICT DO NOTHING`,
      [ip]
    );
    return { allowed: result.rowCount > 0 };
  }
}

/**
 * 관상 무료 분석 사용 이력을 롤백합니다 (오류 발생 시 호출).
 * @param {string} fingerprint
 * @param {string} ip
 */
export async function rollbackGwansang(fingerprint, ip) {
  const hasFp = fingerprint && fingerprint.length > 8;

  if (hasFp) {
    await pool.query(
      "DELETE FROM gwansang_used WHERE ip = $1 OR fingerprint = $2",
      [ip, fingerprint]
    );
  } else {
    await pool.query(
      "DELETE FROM gwansang_used WHERE ip = $1",
      [ip]
    );
  }
}
