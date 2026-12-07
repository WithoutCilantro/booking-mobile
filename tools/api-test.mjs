// Booking 全栈 API 验收 | 贾皓尧 | 24001011116 | JHY | 2026-12-07
import { writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const baseUrl = process.env.TEST_URL || 'http://127.0.0.1:4173';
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

await test('SQLite 健康检查', async () => {
  const { response, payload } = await request('/api/health');
  assert(response.status === 200, `HTTP ${response.status}`);
  assert(payload.data.database === 'sqlite', '数据库类型不是 SQLite');
  assert(payload.data.hotelCount >= 8, '酒店数据未导入');
});

await test('酒店首页数据来自 API', async () => {
  const { response, payload } = await request('/api/home');
  assert(response.status === 200, `HTTP ${response.status}`);
  assert(payload.data.hotels.length >= 8, '酒店数量不足');
  assert(payload.data.destinations.length >= 8, '目的地数量不足');
  assert(payload.data.reviews.length > 0, '评价数据为空');
});

await test('订单接口拒绝未登录请求', async () => {
  const { response, payload } = await request('/api/orders');
  assert(response.status === 401, `预计 401，实际 ${response.status}`);
  assert(payload.code === 401, '错误响应格式不正确');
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
});

await test('用户订单从 SQLite 读取', async () => {
  const { response, payload } = await request('/api/orders', {
    headers: { Authorization: `Bearer ${token}` }
  });
  assert(response.status === 200, `HTTP ${response.status}`);
  assert(payload.data.length >= 5, '订单数量不足');
  assert(payload.data.every((order) => order.id && order.hotelName), '订单字段不完整');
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

await test('数据库与后端文件不可静态下载', async () => {
  const database = await fetch(baseUrl + '/data/booking.sqlite');
  const backend = await fetch(baseUrl + '/backend/database.mjs');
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
