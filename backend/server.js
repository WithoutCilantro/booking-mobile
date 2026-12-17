/* 姓名：【jiahaoyao】 | 学号：【24001011116】 |
   时间：2026-12-10 | 大模型：【GPT-5】 */
// 姓名：【jiahaoyao】 | 学号：【24001011116】 |
// 时间：2026-12-10 | 大模型：【GPT-5】
import jhy_express from 'express';
import jhy_cors from 'cors';
import jhy_path from 'node:path';
import { fileURLToPath } from 'node:url';
import jhy_router from './routes/jhy_api_routes.js';
import { jhy_query } from './config/jhy_db.js';
import { jhy_fail } from './utils/jhy_response.js';

const jhy_app = jhy_express();
const jhy_backendRoot = jhy_path.dirname(fileURLToPath(import.meta.url));
const jhy_frontendRoot = jhy_path.resolve(jhy_backendRoot, '..', 'frontend');
const jhy_port = Number(process.env.PORT) || 8116;

jhy_app.use(jhy_cors());
jhy_app.use(jhy_express.json({ limit: '1mb' }));
jhy_app.use(jhy_express.urlencoded({ extended: true }));
jhy_app.use(jhy_express.static(jhy_frontendRoot));
jhy_app.use('/api', jhy_router);

jhy_app.use('/api', (jhy_request, jhy_response) => {
  return jhy_fail(jhy_response, 404, '接口不存在');
});

jhy_app.use((jhy_error, jhy_request, jhy_response, jhy_next) => {
  console.error(jhy_error);
  return jhy_fail(jhy_response, 500, '服务器内部错误');
});

async function jhy_start() {
  await jhy_query('SELECT 1');
  jhy_app.listen(jhy_port, '0.0.0.0', () => {
    console.log(`Booking Express 服务已启动：http://127.0.0.1:${jhy_port}`);
    console.log(`MySQL 数据库：${process.env.DB_NAME}`);
  });
}

jhy_start().catch((jhy_error) => {
  console.error('服务启动失败：', jhy_error);
  process.exit(1);
});
