/* 姓名：【jiahaoyao】 | 学号：【24001011116】 |
   时间：2026-12-10 | 大模型：【GPT-5】 */
// 姓名：【jiahaoyao】 | 学号：【24001011116】 |
// 时间：2026-12-10 | 大模型：【GPT-5】
import { createHash } from 'node:crypto';
import { jhy_query } from '../config/jhy_db.js';
import { jhy_fail } from '../utils/jhy_response.js';

export function jhy_tokenHash(jhy_token) {
  return createHash('sha256').update(jhy_token).digest('hex');
}

export async function jhy_getSessionUser(jhy_request) {
  const jhy_authorization = jhy_request.headers.authorization || '';
  const jhy_token = jhy_authorization.startsWith('Bearer ')
    ? jhy_authorization.slice(7).trim()
    : '';
  if (!jhy_token) return null;
  const jhy_rows = await jhy_query(`
    SELECT u.jhy_user_id AS id, u.jhy_name AS name, u.jhy_initials AS initials,
      u.jhy_email AS email, u.jhy_phone AS phone, u.jhy_role AS role,
      u.jhy_created_at AS createdAt
    FROM jhy_sessions s
    JOIN jhy_users u ON u.jhy_user_id = s.jhy_user_id
    WHERE s.jhy_token_hash = ? AND s.jhy_expires_at > NOW()
    LIMIT 1
  `, [jhy_tokenHash(jhy_token)]);
  return jhy_rows[0] || null;
}

export async function jhy_requireUser(jhy_request, jhy_response, jhy_next) {
  const jhy_user = await jhy_getSessionUser(jhy_request);
  if (!jhy_user) return jhy_fail(jhy_response, 401, '请先登录');
  jhy_request.jhy_user = jhy_user;
  return jhy_next();
}

export async function jhy_requireAdmin(jhy_request, jhy_response, jhy_next) {
  const jhy_user = await jhy_getSessionUser(jhy_request);
  if (!jhy_user) return jhy_fail(jhy_response, 401, '请先登录');
  if (jhy_user.role !== 'admin') return jhy_fail(jhy_response, 403, '需要管理员权限');
  jhy_request.jhy_user = jhy_user;
  return jhy_next();
}
