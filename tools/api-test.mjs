/* 姓名：【jiahaoyao】 | 学号：【24001011116】 |
   时间：2026-12-10 | 大模型：【GPT-5】 */
// Booking 全栈 API 验收 | 贾皓尧 | 24001011116 | JHY | 2026-12-07
import { writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const baseUrl = process.env.TEST_URL || 'http://127.0.0.1:8116';
const projectRoot = resolve(fileURLToPath(new URL('..', import.meta.url)));
const results = [];

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

async function request(path, options = {}) {
  const response = await fetch(baseUrl + path, {
    ...options,
    headers: { Accept: 'application/json', ...(options.headers || {}) }
  });
  let payload = null;
  try {
    payload = await response.json();
  } catch {
    // Static 404 responses may not return JSON.
  }
  return { response, payload };
}

async function test(name, callback) {
  const startedAt = performance.now();
  try {
    await callback();
    results.push({ name, passed: true, durationMs: Math.round(performance.now() - startedAt) });
  } catch (error) {
    results.push({ name, passed: false, error: error.message });
  }
}

let token = '';
let currentUser = null;

await test('MySQL 健康检查', async () => {
  const { response, payload } = await request('/api/health');
  assert(response.status === 200, `HTTP ${response.status}`);
  assert(payload.data.database === 'mysql', '数据库类型不是 MySQL');
  assert(payload.data.hotelCount >= 8, '酒店数据未导入');
});

await test('酒店首页数据来自 API', async () => {
  const { response, payload } = await request('/api/home');
  assert(response.status === 200, `HTTP ${response.status}`);
  assert(payload.data.hotels.length >= 8, '酒店数量不足');
  assert(payload.data.destinations.length >= 8, '目的地数量不足');
  assert(payload.data.reviews.length === 0, '游客不应获得完整评价内容');
  assert(payload.data.reviewsLocked === true, '游客评价状态不正确');
});

await test('订单接口拒绝未登录请求', async () => {
  const { response, payload } = await request('/api/orders');
  assert(response.status === 401, `预计 401，实际 ${response.status}`);
  assert(payload.code === 401, '错误响应格式不正确');
});

await test('评价接口拒绝未登录请求', async () => {
  const { response, payload } = await request('/api/reviews');
  assert(response.status === 401, `预计 401，实际 ${response.status}`);
  assert(payload.code === 401, '错误响应格式不正确');
});

await test('后台接口拒绝未登录请求', async () => {
  const { response } = await request('/api/admin/hotels');
  assert(response.status === 401, `预计 401，实际 ${response.status}`);
});

await test('演示账户登录并签发 Token', async () => {
  const { response, payload } = await request('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      email: 'jhy24001011116@student.example.com',
      password: 'JHY240010'
    })
  });
  assert(response.status === 200, `HTTP ${response.status}`);
  assert(payload.data.user.name === '贾皓尧', '登录用户不正确');
  assert(payload.data.token.length >= 32, 'Token 未正确签发');
  token = payload.data.token;
  currentUser = payload.data.user;
  assert(currentUser.role === 'admin', '演示账户缺少管理员角色');
});

await test('用户订单从 MySQL 读取', async () => {
  const { response, payload } = await request('/api/orders', {
    headers: { Authorization: `Bearer ${token}` }
  });
  assert(response.status === 200, `HTTP ${response.status}`);
  assert(payload.data.length >= 5, '订单数量不足');
  assert(payload.data.every((order) => order.id && order.hotelName), '订单字段不完整');
});

await test('登录后读取完整评价', async () => {
  const { response, payload } = await request('/api/reviews', {
    headers: { Authorization: `Bearer ${token}` }
  });
  assert(response.status === 200, `HTTP ${response.status}`);
  assert(payload.data.length > 0, '登录后评价数据为空');
});

await test('普通用户不能访问后台管理接口', async () => {
  const email = `normal-${Date.now()}@example.com`;
  const registered = await request('/api/auth/register', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name: '普通用户', email, phone: '13800138002', password: '123456' })
  });
  assert(registered.response.status === 201, `注册 HTTP ${registered.response.status}`);
  const login = await request('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password: '123456' })
  });
  const denied = await request('/api/admin/stats', {
    headers: { Authorization: `Bearer ${login.payload.data.token}` }
  });
  assert(denied.response.status === 403, `普通用户后台状态应为 403，实际 ${denied.response.status}`);
  const userId = login.payload.data.user.id;
  await request(`/api/admin/users/${userId}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${token}` }
  });
});

await test('账户统计接口', async () => {
  const { response, payload } = await request('/api/account/summary', {
    headers: { Authorization: `Bearer ${token}` }
  });
  assert(response.status === 200, `HTTP ${response.status}`);
  assert(payload.data.user.studentId === undefined, '不应暴露非业务字段');
  assert(typeof payload.data.orderCount === 'number', '订单统计缺失');
});

await test('收藏写入与删除', async () => {
  const hotelId = 'waitan-cloud';
  const current = await request('/api/favorites', {
    headers: { Authorization: `Bearer ${token}` }
  });
  const existed = current.payload.data.ids.includes(hotelId);
  if (!existed) {
    const added = await request(`/api/favorites/${hotelId}`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` }
    });
    assert(added.response.status === 201, `收藏 HTTP ${added.response.status}`);
  }
  const afterAdd = await request('/api/favorites', {
    headers: { Authorization: `Bearer ${token}` }
  });
  assert(afterAdd.payload.data.ids.includes(hotelId), '收藏未写入数据库');
  if (!existed) {
    const removed = await request(`/api/favorites/${hotelId}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` }
    });
    assert(removed.response.status === 200, `取消收藏 HTTP ${removed.response.status}`);
  }
});

await test('仪表盘和三类实体分页接口', async () => {
  const headers = { Authorization: `Bearer ${token}` };
  const stats = await request('/api/admin/stats', { headers });
  assert(stats.response.status === 200, `统计 HTTP ${stats.response.status}`);
  assert(stats.payload.data.hotelTypes.length > 0, '图表数据为空');
  for (const entity of ['hotels', 'orders', 'users']) {
    const result = await request(`/api/admin/${entity}?page=1&size=2`, { headers });
    assert(result.response.status === 200, `${entity} HTTP ${result.response.status}`);
    assert(result.payload.data.page === 1, `${entity} 分页字段缺失`);
    assert(result.payload.data.list.length <= 2, `${entity} 分页数量错误`);
  }
});

await test('酒店后台增删改查', async () => {
  const headers = { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' };
  const created = await request('/api/admin/hotels', {
    method: 'POST',
    headers,
    body: JSON.stringify({
      name: '接口测试酒店',
      city: '上海',
      district: '测试区',
      type: '精品酒店',
      stars: 4,
      rating: 8.8,
      price: 399,
      originalPrice: 499,
      image: 'images/hotel-wutong.svg',
      distance: '距测试站 100 米',
      description: '接口自动化测试创建的临时酒店。'
    })
  });
  assert(created.response.status === 201, `新增酒店 HTTP ${created.response.status}`);
  const hotelId = created.payload.data.id;
  const updated = await request(`/api/admin/hotels/${hotelId}`, {
    method: 'PUT',
    headers,
    body: JSON.stringify({ ...created.payload.data, price: 429 })
  });
  assert(updated.response.status === 200 && updated.payload.data.price === 429, '酒店编辑失败');
  const searched = await request(`/api/admin/hotels?q=${encodeURIComponent('接口测试')}`, { headers });
  assert(searched.payload.data.total === 1, '酒店搜索失败');
  const removed = await request(`/api/admin/hotels/${hotelId}`, { method: 'DELETE', headers });
  assert(removed.response.status === 200, `删除酒店 HTTP ${removed.response.status}`);
});

await test('用户后台增删改查', async () => {
  const headers = { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' };
  const email = `api-test-${Date.now()}@example.com`;
  const created = await request('/api/admin/users', {
    method: 'POST',
    headers,
    body: JSON.stringify({ name: '测试用户', email, phone: '13800138001', password: '123456', role: 'user' })
  });
  assert(created.response.status === 201, `新增用户 HTTP ${created.response.status}`);
  const userId = created.payload.data.id;
  const updated = await request(`/api/admin/users/${userId}`, {
    method: 'PUT',
    headers,
    body: JSON.stringify({ name: '测试用户已编辑', email, phone: '13800138001', role: 'user' })
  });
  assert(updated.response.status === 200, '用户编辑失败');
  const removed = await request(`/api/admin/users/${userId}`, { method: 'DELETE', headers });
  assert(removed.response.status === 200, `删除用户 HTTP ${removed.response.status}`);
});

await test('订单后台增删改查', async () => {
  const headers = { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' };
  const created = await request('/api/admin/orders', {
    method: 'POST',
    headers,
    body: JSON.stringify({
      userId: currentUser.id,
      hotelId: 'waitan-cloud',
      roomId: 'deluxe-river',
      checkin: '2027-01-10',
      checkout: '2027-01-12',
      guests: 2,
      guestName: '接口测试订单',
      email: currentUser.email,
      phone: currentUser.phone,
      arrivalTime: '16:00–18:00',
      specialRequest: '',
      status: 'upcoming'
    })
  });
  assert(created.response.status === 201, `新增订单 HTTP ${created.response.status}`);
  const orderId = created.payload.data.id;
  const updated = await request(`/api/admin/orders/${orderId}`, {
    method: 'PUT',
    headers,
    body: JSON.stringify({ status: 'completed', guestName: '接口测试订单', email: currentUser.email, phone: currentUser.phone })
  });
  assert(updated.response.status === 200 && updated.payload.data.status === 'completed', '订单编辑失败');
  const removed = await request(`/api/admin/orders/${orderId}`, { method: 'DELETE', headers });
  assert(removed.response.status === 200, `删除订单 HTTP ${removed.response.status}`);
});

await test('登录用户发布评价', async () => {
  const { response, payload } = await request('/api/reviews', {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      hotelId: 'waitan-cloud',
      score: 9.5,
      tripType: '休闲旅行',
      content: '接口自动化测试评价，登录后可以正常发布。'
    })
  });
  assert(response.status === 201, `HTTP ${response.status}`);
  assert(payload.data.content.includes('自动化测试'), '评价内容未写入');
});

await test('数据库与后端文件不可静态下载', async () => {
  const database = await fetch(baseUrl + '/backend/schema.sql');
  const backend = await fetch(baseUrl + '/backend/server.js');
  const oldJSON = await fetch(baseUrl + '/data/hotels.json');
  assert(database.status === 404, `数据库文件状态为 ${database.status}`);
  assert(backend.status === 404, `后端源码状态为 ${backend.status}`);
  assert(oldJSON.status === 404, `旧 JSON 数据状态为 ${oldJSON.status}`);
});

const failed = results.filter((item) => !item.passed);
writeFileSync(
  resolve(projectRoot, 'docs', 'api-test-report.json'),
  JSON.stringify(results, null, 2),
  'utf8'
);
console.log(JSON.stringify(results, null, 2));
if (failed.length) process.exitCode = 1;
