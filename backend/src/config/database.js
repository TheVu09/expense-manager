import mysql from 'mysql2/promise';
import { env } from './env.js';

/**
 * Shared MySQL pool. Repositories receive the pool (dependency injection) for testability.
 */
export const pool = mysql.createPool({
  host: env.db.host,
  port: env.db.port,
  user: env.db.user,
  password: env.db.password,
  database: env.db.database,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  enableKeepAlive: true,
  /** DATE trả về chuỗi YYYY-MM-DD, tránh Date + toISOString() lệch ngày theo múi giờ */
  dateStrings: true,
  ssl: {
    rejectUnauthorized: true
  }
});

/**
 * Verify connectivity at startup (optional health check helper).
 */
export async function pingDatabase() {
  const conn = await pool.getConnection();
  try {
    await conn.ping();
  } finally {
    conn.release();
  }
}
