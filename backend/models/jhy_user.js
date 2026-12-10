/* 姓名：【jiahaoyao】 | 学号：【24001011116】 |
   时间：2026-12-10 | 大模型：【GPT-5】 */
// 姓名：【jiahaoyao】 | 学号：【24001011116】 |
// 时间：2026-12-10 | 大模型：【GPT-5】
import { createHash, randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';
import { jhy_query } from '../config/jhy_db.js';

const jhy_userSelect = `
  SELECT jhy_user_id AS id, jhy_name AS name, jhy_initials AS initials,
    jhy_email AS email, jhy_phone AS phone, jhy_role AS role,
    jhy_created_at AS createdAt
  FROM jhy_users
`;

export function jhy_hashPassword(jhy_password) {
  const jhy_salt = randomBytes(16).toString('hex');
  const jhy_hash = scryptSync(jhy_password, jhy_salt, 64).toString('hex');
  return `${jhy_salt}:${jhy_hash}`;
}

export function jhy_verifyPassword(jhy_password, jhy_stored) {
  const [jhy_salt, jhy_expectedHex] = String(jhy_stored || '').split(':');
  if (!jhy_salt || !jhy_expectedHex) return false;
  const jhy_actual = scryptSync(jhy_password, jhy_salt, 64);
  const jhy_expected = Buffer.from(jhy_expectedHex, 'hex');
  return jhy_actual.length === jhy_expected.length
    && timingSafeEqual(jhy_actual, jhy_expected);
}

export async function jhy_findUserByEmail(jhy_email) {
  const jhy_rows = await jhy_query(`
    SELECT jhy_user_id AS id, jhy_name AS name, jhy_initials AS initials,
      jhy_email AS email, jhy_phone AS phone, jhy_role AS role,
      jhy_created_at AS createdAt, jhy_password_hash AS passwordHash
    FROM jhy_users WHERE jhy_email = ? LIMIT 1
  `, [jhy_email]);
  return jhy_rows[0] || null;
}

export async function jhy_findUserById(jhy_id) {
  const jhy_rows = await jhy_query(`${jhy_userSelect} WHERE jhy_user_id = ? LIMIT 1`, [jhy_id]);
  return jhy_rows[0] || null;
}

export async function jhy_createUser(jhy_body) {
  const jhy_initials = String(jhy_body.name || '').replace(/[^A-Za-z]/g, '').slice(0, 3).toUpperCase() || 'JHY';
  const jhy_result = await jhy_query(`
    INSERT INTO jhy_users (
      jhy_name, jhy_initials, jhy_email, jhy_phone, jhy_password_hash,
      jhy_role, jhy_created_at
    ) VALUES (?, ?, ?, ?, ?, ?, NOW())
  `, [
    jhy_body.name, jhy_initials, jhy_body.email, jhy_body.phone,
    jhy_hashPassword(jhy_body.password), jhy_body.role === 'admin' ? 'admin' : 'user'
  ]);
  return jhy_findUserById(jhy_result.insertId);
}

export async function jhy_createSession(jhy_userId) {
  const jhy_token = randomBytes(32).toString('hex');
  const jhy_hash = createHash('sha256').update(jhy_token).digest('hex');
  await jhy_query(`
    INSERT INTO jhy_sessions (
      jhy_token_hash, jhy_user_id, jhy_expires_at, jhy_created_at
    ) VALUES (?, ?, DATE_ADD(NOW(), INTERVAL 30 DAY), NOW())
  `, [jhy_hash, jhy_userId]);
  return jhy_token;
}

export async function jhy_deleteSession(jhy_token) {
  const jhy_hash = createHash('sha256').update(jhy_token).digest('hex');
  return jhy_query('DELETE FROM jhy_sessions WHERE jhy_token_hash = ?', [jhy_hash]);
}

export async function jhy_listUsers(jhy_page, jhy_size, jhy_keyword) {
  const jhy_offset = (jhy_page - 1) * jhy_size;
  if (jhy_keyword) {
    const jhy_term = `%${jhy_keyword}%`;
    const jhy_totalRows = await jhy_query(`
      SELECT COUNT(*) AS count FROM jhy_users
      WHERE jhy_name LIKE ? OR jhy_email LIKE ? OR jhy_phone LIKE ?
    `, [jhy_term, jhy_term, jhy_term]);
    const jhy_list = await jhy_query(`
      ${jhy_userSelect}
      WHERE jhy_name LIKE ? OR jhy_email LIKE ? OR jhy_phone LIKE ?
      ORDER BY jhy_user_id LIMIT ? OFFSET ?
    `, [jhy_term, jhy_term, jhy_term, jhy_size, jhy_offset]);
    return { total: Number(jhy_totalRows[0].count), list: jhy_list };
  }
  const jhy_totalRows = await jhy_query('SELECT COUNT(*) AS count FROM jhy_users');
  const jhy_list = await jhy_query(`
    ${jhy_userSelect} ORDER BY jhy_user_id LIMIT ? OFFSET ?
  `, [jhy_size, jhy_offset]);
  return { total: Number(jhy_totalRows[0].count), list: jhy_list };
}

export async function jhy_updateUser(jhy_id, jhy_body) {
  const jhy_current = await jhy_findUserByEmail(jhy_body.email);
  if (jhy_current && Number(jhy_current.id) !== Number(jhy_id)) return { duplicate: true };
  await jhy_query(`
    UPDATE jhy_users SET jhy_name = ?, jhy_email = ?, jhy_phone = ?, jhy_role = ?
    WHERE jhy_user_id = ?
  `, [
    jhy_body.name, jhy_body.email, jhy_body.phone,
    jhy_body.role === 'admin' ? 'admin' : 'user', jhy_id
  ]);
  if (jhy_body.password) {
    await jhy_query(`
      UPDATE jhy_users SET jhy_password_hash = ? WHERE jhy_user_id = ?
    `, [jhy_hashPassword(jhy_body.password), jhy_id]);
  }
  return { duplicate: false, user: await jhy_findUserById(jhy_id) };
}

export async function jhy_deleteUser(jhy_id) {
  return jhy_query('DELETE FROM jhy_users WHERE jhy_user_id = ?', [jhy_id]);
}
