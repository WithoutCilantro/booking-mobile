/* 姓名：【jiahaoyao】 | 学号：【24001011116】 |
   时间：2026-12-10 | 大模型：【GPT-5】 */
// 姓名：【jiahaoyao】 | 学号：【24001011116】 |
// 时间：2026-12-10 | 大模型：【GPT-5】
import {
  jhy_createSession,
  jhy_createUser,
  jhy_deleteSession,
  jhy_findUserByEmail,
  jhy_verifyPassword
} from '../models/jhy_user.js';
import { jhy_getSessionUser } from '../middleware/jhy_auth.js';
import { jhy_success } from '../utils/jhy_response.js';

function jhy_publicUser(jhy_user) {
  return {
    id: jhy_user.id,
    name: jhy_user.name,
    initials: jhy_user.initials,
    email: jhy_user.email,
    phone: jhy_user.phone,
    role: jhy_user.role,
    createdAt: jhy_user.createdAt
  };
}

export async function jhy_register(jhy_request, jhy_response) {
  const jhy_body = jhy_request.body;
  const jhy_name = String(jhy_body.name || '').trim();
  const jhy_email = String(jhy_body.email || '').trim().toLowerCase();
  const jhy_phone = String(jhy_body.phone || '').trim();
  const jhy_password = String(jhy_body.password || '');
  if (jhy_name.length < 2 || jhy_name.length > 20) {
    return jhy_response.status(422).json({ code: 422, msg: '姓名需要 2–20 个字符', data: null });
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(jhy_email)) {
    return jhy_response.status(422).json({ code: 422, msg: '电子邮箱格式错误', data: null });
  }
  if (!/^1\d{10}$/.test(jhy_phone)) {
    return jhy_response.status(422).json({ code: 422, msg: '请输入 11 位手机号码', data: null });
  }
  if (jhy_password.length < 6) {
    return jhy_response.status(422).json({ code: 422, msg: '密码至少需要 6 位字符', data: null });
  }
  if (await jhy_findUserByEmail(jhy_email)) {
    return jhy_response.status(409).json({ code: 409, msg: '该电子邮箱已注册', data: null });
  }
  const jhy_user = await jhy_createUser({
    name: jhy_name, email: jhy_email, phone: jhy_phone,
    password: jhy_password, role: 'user'
  });
  return jhy_success(jhy_response, { user: jhy_publicUser(jhy_user) }, '注册成功', 201);
}

export async function jhy_login(jhy_request, jhy_response) {
  const jhy_email = String(jhy_request.body.email || '').trim().toLowerCase();
  const jhy_password = String(jhy_request.body.password || '');
  const jhy_user = await jhy_findUserByEmail(jhy_email);
  if (!jhy_user || !jhy_verifyPassword(jhy_password, jhy_user.passwordHash)) {
    return jhy_response.status(401).json({ code: 401, msg: '邮箱或密码错误', data: null });
  }
  const jhy_token = await jhy_createSession(jhy_user.id);
  return jhy_success(jhy_response, {
    token: jhy_token,
    user: jhy_publicUser(jhy_user)
  }, '登录成功');
}

export async function jhy_me(jhy_request, jhy_response) {
  const jhy_user = await jhy_getSessionUser(jhy_request);
  if (!jhy_user) return jhy_response.status(401).json({ code: 401, msg: '请先登录', data: null });
  return jhy_success(jhy_response, jhy_publicUser(jhy_user));
}

export async function jhy_logout(jhy_request, jhy_response) {
  const jhy_authorization = jhy_request.headers.authorization || '';
  const jhy_token = jhy_authorization.startsWith('Bearer ')
    ? jhy_authorization.slice(7).trim()
    : '';
  if (jhy_token) await jhy_deleteSession(jhy_token);
  return jhy_success(jhy_response, null, '已退出登录');
}
