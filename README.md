<!-- 姓名：【jiahaoyao】 | 学号：【24001011116】 |
时间：2026-12-17 | 大模型：【GPT-5】 -->

# Booking 移动端全栈课程项目

贾皓尧 · **JHY** · 24001011116
《高级网页设计 I》三级项目 · 2026-12-17

- Gitee：<https://gitee.com/rampantjiahaoyao/booking-mobile>
- GitHub：<https://github.com/WithoutCilantro/booking-mobile>
- 在线网站：<https://booking-mobile-production.up.railway.app>
- 项目报告：`24001011116-贾皓尧-高级网页设计I三级项目报告.docx`

## 技术架构

```text
frontend/ 原生 HTML + CSS + JavaScript
                │
                │ fetch JSON API
                ▼
backend/ Node.js + Express MVC + CORS
                │
                │ mysql2 连接池
                ▼
MySQL 8.0（数据库名由 backend/.env 配置）
```

- 前端位于 `frontend/`，不使用第三方前端库、UI 框架或 CDN。
- 后端位于 `backend/`，采用路由、控制器、模型分层。
- 服务端口固定为 `8116`。
- 业务接口统一使用 `/api/` 前缀。
- 响应结构统一为 `{ code, msg, data }`。
- 数据库所有表名和字段使用 `jhy_` 前缀。
- `express.static` 托管前端目录，`cors()` 开放课程测试所需跨域访问。

## 目录结构

```text
booking-mobile/
├─ frontend/
│  ├─ index.html
│  ├─ search.html
│  ├─ saved.html
│  ├─ hotel-detail.html
│  ├─ booking.html
│  ├─ confirmation.html
│  ├─ trips.html
│  ├─ account.html
│  ├─ login.html
│  ├─ register.html
│  ├─ help.html
│  ├─ admin.html
│  ├─ css/booking.css
│  ├─ css/booking-redesign.css
│  ├─ js/app.js
│  └─ images/
├─ backend/
│  ├─ config/jhy_db.js
│  ├─ controllers/
│  ├─ middleware/
│  ├─ models/
│  ├─ routes/
│  ├─ utils/
│  ├─ schema.sql
│  ├─ jhy_interface.md
│  ├─ jhy_database.md
│  ├─ .env
│  └─ server.js
├─ tools/
├─ docs/
├─ agents.md
├─ jiahaoyao_prompt.md
├─ package.json
└─ README.md
```

## 数据库配置

在 `backend/.env` 中填写，禁止提交该文件：

```env
DB_USER=root
DB_PASSWORD=你的MySQL密码
DB_HOST=127.0.0.1
DB_NAME=你的数据库名
```

数据库表结构与至少 8 条测试数据记录在：

- `backend/jhy_database.md`
- `backend/schema.sql`

## 启动

```powershell
npm install
npm start
```

访问：

```text
http://127.0.0.1:8116
```

同一 Wi-Fi 下手机访问：

```text
http://电脑局域网IP:8116
```

## 云平台部署

后端已兼容云端运行环境：

- 本地默认端口仍为 `8116`。
- 云平台设置 `PORT` 环境变量时会自动使用平台端口。
- MySQL 支持 `DB_PORT` 和 `DB_SSL=true`，可连接云数据库。
- 健康检查接口为 `GET /api/health`。

部署到 Railway、Zeabur 或 Render 等 Node.js 平台时，需要配置：

```env
DB_USER=云数据库用户名
DB_PASSWORD=云数据库密码
DB_HOST=云数据库主机
DB_PORT=云数据库端口
DB_NAME=云数据库名称
DB_SSL=true
```

数据库初始化可导入项目根目录的 `24001011116-贾皓尧.sql`，其中包含全部 12 张表和测试数据。

当前正式环境已部署在 Railway，Web 服务连接 GitHub `main` 分支自动部署，数据存储在 Railway 私有 MySQL 服务中：

```text
https://booking-mobile-production.up.railway.app
```

## 演示账户

```text
邮箱：jhy24001011116@student.example.com
密码：JHY240010
```

该账户具有管理员角色。其他测试用户密码统一为 `123456`。

## 登录权限

- 游客：首页、搜索、酒店详情、帮助中心；进入收藏、订单和账号页时显示登录引导。
- 登录用户：订单、收藏分组、完整评价、发布评价、预订和账号管理。
- 管理员：在登录用户权限之外可进入后台，管理酒店、订单和用户。

移动端底部导航按真实 Booking 页面还原为四栏：搜索、已保存、订单、我的账号。

接口鉴权使用：

```http
Authorization: Bearer <token>
```

## 主要接口

| 方法 | 路径 | 说明 |
| --- | --- | --- |
| GET | `/api/home` | 首页聚合数据 |
| GET | `/api/hotels` | 酒店列表与搜索 |
| GET | `/api/hotels/:id` | 酒店详情 |
| POST | `/api/auth/register` | 注册 |
| POST | `/api/auth/login` | 登录 |
| GET/POST | `/api/reviews` | 登录评价查询与发布 |
| GET/POST | `/api/orders` | 订单查询与创建 |
| GET | `/api/favorites` | 收藏列表 |
| GET/POST/PUT/DELETE | `/api/admin/*` | 三类后台实体管理 |
| GET | `/api/admin/stats` | 仪表盘真实统计数据 |

完整请求与响应示例见 `backend/jhy_interface.md`。

## 测试

```powershell
npm run test:api
npm test
```

测试覆盖 MySQL 连接、登录权限、三类实体 CRUD、酒店搜索、订单、收藏、评价、后台图表和移动端页面。

## 说明

- 酒店、用户、订单、评价均为课程演示数据。
- 密码使用随机盐与 `scrypt` 哈希保存。
- 登录 Token 在数据库中仅保存 SHA-256 摘要。
- `backend/.env` 已在 `.gitignore` 中排除。
