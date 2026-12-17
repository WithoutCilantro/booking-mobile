/* 姓名：【jiahaoyao】 | 学号：【24001011116】 |
   时间：2026-12-10 | 大模型：【GPT-5】 */
// 姓名：【jiahaoyao】 | 学号：【24001011116】 |
// 时间：2026-12-10 | 大模型：【GPT-5】
import jhy_dotenv from 'dotenv';
import jhy_path from 'node:path';
import { fileURLToPath } from 'node:url';
import jhy_mysql from 'mysql2/promise';

const jhy_backendRoot = jhy_path.dirname(jhy_path.dirname(fileURLToPath(import.meta.url)));
jhy_dotenv.config({ path: jhy_path.join(jhy_backendRoot, '.env'), quiet: true });

const jhy_pool = jhy_mysql.createPool({
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  ssl: process.env.DB_SSL === 'true' ? { rejectUnauthorized: false } : undefined,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  charset: 'utf8mb4'
});

export async function jhy_query(jhy_sql, jhy_params = []) {
  const [jhy_rows] = await jhy_pool.execute(jhy_sql, jhy_params);
  return jhy_rows;
}

export async function jhy_transaction(jhy_callback) {
  const jhy_connection = await jhy_pool.getConnection();
  try {
    await jhy_connection.beginTransaction();
    const jhy_result = await jhy_callback(jhy_connection);
    await jhy_connection.commit();
    return jhy_result;
  } catch (jhy_error) {
    await jhy_connection.rollback();
    throw jhy_error;
  } finally {
    jhy_connection.release();
  }
}

export default jhy_pool;
