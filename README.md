# Booking 移动端全栈版

贾皓尧 · 姓名缩写 **JHY** · 学号 **24001011116**  
《高级网页设计 I》三级项目 · 2026-12-07

Gitee 仓库：<https://gitee.com/rampantjiahaoyao/booking-mobile>

GitHub 仓库：<https://github.com/WithoutCilantro/booking-mobile>

本项目采用 **原生 HTML/CSS/JavaScript + Node.js REST API + SQLite**。前端不再读取本地 JSON，酒店、目的地、评价、FAQ、用户、收藏和订单均通过 API 从服务器数据库读取或写入。

后端路线明确选择指导书中的 **路径 A：真实后端 + 真实数据库**。未使用路径 B 的 BaaS，也未使用路径 C 的本地 JSON/mock。

## 技术架构

```text
浏览器移动端页面
      │ fetch + Bearer Token
      ▼
Node.js HTTP REST API
      │ 参数校验、鉴权、业务处理
      ▼
SQLite 数据库（data/booking.sqlite）
```

- Node.js 24 内置 `node:http`、`node:sqlite`、`node:crypto`
- 无 Express、无前端 UI 框架、无 CDN
- 密码使用 `scrypt` 加盐哈希
- 登录使用数据库持久化会话 Token
- 订单、收藏和用户数据具备服务器端鉴权
- HTML 与 CSS 分离：页面结构在各 HTML 文件中，样式集中在 `css/booking.css`

## 页面

| 页面 | 文件 | API 数据 |
| --- | --- | --- |
| 首页 | `index.html` | `/api/home` |
| 搜索 | `search.html` | `/api/hotels`、`/api/favorites` |
| 详情 | `hotel.html` | `/api/hotels/:id`、收藏 API |
| 订单 | `booking.html` | `/api/hotels/:id`、`POST /api/orders` |
| 确认 | `confirmation.html` | `/api/orders/:id` |
| 行程 | `trips.html` | `/api/orders`、订单状态 API |
| 账户 | `account.html` | `/api/account/summary`、退出登录 API |
| 登录 | `login.html` | `POST /api/auth/login` |
| 注册 | `register.html` | `POST /api/auth/register` |
| 帮助 | `help.html` | `/api/faqs` |
| 后台 | `admin.html` | 酒店、订单、用户 CRUD 与统计数据 |

## 目录结构

```text
booking-mobile/
├─ backend/
│  ├─ auth.mjs          # 密码哈希、会话 Token 与鉴权
│  ├─ database.mjs      # SQLite 连接与表结构
│  └─ seed.sql          # 初始课程数据
├─ css/booking.css
├─ data/booking.sqlite  # 运行时数据库，不提交静态 JSON
├─ docs/                # 测试报告与移动端截图
├─ images/
├─ js/app.js
├─ tools/
├─ *.html
├─ server.mjs
├─ package.json
├─ agents.md
└─ README.md
```

## REST API

所有业务响应统一使用：

```json
{ "code": 0, "message": "ok", "data": {} }
```

主要接口：

| 方法 | 路径 | 说明 | 鉴权 |
| --- | --- | --- | --- |
| GET | `/api/health` | 服务与数据库状态 | 否 |
| GET | `/api/home` | 首页酒店、目的地、评价 | 否 |
| GET | `/api/hotels` | 酒店搜索、筛选、排序 | 否 |
| GET | `/api/hotels/:id` | 酒店详情、房型与设施 | 否 |
| GET | `/api/faqs` | FAQ 查询 | 否 |
| POST | `/api/auth/register` | 注册 | 否 |
| POST | `/api/auth/login` | 登录并返回 Token | 否 |
| GET | `/api/auth/me` | 当前用户 | Bearer |
| DELETE | `/api/auth/logout` | 退出登录 | Bearer |
| GET | `/api/favorites` | 收藏列表 | Bearer |
| POST | `/api/favorites/:hotelId` | 添加收藏 | Bearer |
| DELETE | `/api/favorites/:hotelId` | 取消收藏 | Bearer |
| GET | `/api/orders` | 当前用户订单 | Bearer |
| POST | `/api/orders` | 创建订单 | Bearer |
| GET | `/api/orders/:id` | 订单详情 | Bearer |
| PATCH | `/api/orders/:id/status` | 修改订单状态 | Bearer |
| GET | `/api/account/summary` | 账户统计 | Bearer |
| GET | `/api/admin/stats` | 后台汇总数据 | Bearer |

后台管理接口还需要管理员角色，普通用户访问返回 `403`：

```text
GET|POST        /api/admin/hotels
PUT|DELETE      /api/admin/hotels/:id
GET|POST        /api/admin/orders
PUT|DELETE      /api/admin/orders/:id
GET|POST        /api/admin/users
PUT|DELETE      /api/admin/users/:id
```

## 登录内容差异

- 游客可以浏览首页、搜索住宿、查看酒店详情和帮助中心。
- 游客不能查看完整评价、个人订单、收藏或后台，相关位置会显示登录提示。
- 登录用户可以查看订单、评价与收藏，并可以预订和发布评价。
- 管理员额外可以进入后台，对酒店、订单和用户执行搜索、分页及增删改查。

详细权限说明见 `docs/ACCESS.md`。

鉴权请求头：

```http
Authorization: Bearer <token>
```

## 演示账户

```text
邮箱：jhy24001011116@student.example.com
密码：JHY240010
```

登录页提供“使用 JHY 演示账户”按钮。注册页创建的数据会写入 SQLite 数据库。

## 启动

```powershell
npm start
```

本机访问：

```text
http://127.0.0.1:4173
```

同一 Wi-Fi 手机访问：

```text
http://电脑局域网IP:4173
```

首次启动时如果数据库为空，服务器会执行 `backend/seed.sql` 创建初始课程数据。后续新增用户、收藏和订单会持久化在 `data/booking.sqlite`。

## 测试

```powershell
npm test
```

自动测试会检查 10 个页面在 390×844 与 320px 宽度下的布局、资源加载、控制台错误、登录状态和完整预订流程。接口测试：

```powershell
npm run test:api
```

## 数据与管理说明

- 前端源码不包含对 `data/*.json` 的读取。
- SQLite 文件和 SQL 种子文件不会通过静态服务器公开下载。
- 密码不会以明文保存，登录 Token 在数据库中只保存 SHA-256 摘要。
- 后台管理接口同时校验登录 Token 和管理员角色。
- 所有酒店、用户和订单均为课程演示数据。
