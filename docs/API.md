# REST API 文档

基础地址：`http://127.0.0.1:4173`  
统一响应：`{ "code": 0, "message": "ok", "data": ... }`

需要登录的接口使用：

```http
Authorization: Bearer <token>
```

## 公共接口

| 方法 | 路径 | 说明 |
| --- | --- | --- |
| GET | `/api/health` | 服务和数据库健康状态 |
| GET | `/api/home` | 首页聚合数据 |
| GET | `/api/hotels` | 酒店列表与筛选 |
| GET | `/api/hotels/:id` | 酒店详情 |
| GET | `/api/destinations` | 目的地列表 |
| GET | `/api/faqs` | FAQ 列表，可使用 `?q=关键词` |

酒店列表支持：

```text
destination=上海
maxPrice=1000
minRating=9
types=豪华酒店,精品酒店
sort=price-asc|rating-desc|recommended
favorites=1
```

## 用户接口

### 注册

```http
POST /api/auth/register
Content-Type: application/json

{
  "name": "测试用户",
  "email": "user@example.com",
  "phone": "13800138000",
  "password": "123456"
}
```

### 登录

```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "jhy24001011116@student.example.com",
  "password": "JHY240010"
}
```

返回的 `data.token` 用于后续鉴权请求。

### 当前用户与退出

| 方法 | 路径 | 说明 |
| --- | --- | --- |
| GET | `/api/auth/me` | 当前用户 |
| DELETE | `/api/auth/logout` | 删除当前会话 |

## 评价接口

| 方法 | 路径 | 鉴权 | 说明 |
| --- | --- | --- | --- |
| GET | `/api/reviews?hotelId=waitan-cloud` | Bearer | 登录后查看完整评价 |
| POST | `/api/reviews` | Bearer | 登录用户发布评价 |

游客访问评价接口返回 `401`；首页接口只返回评分事实和 `reviewsLocked: true`，不返回完整评价。

## 收藏接口

| 方法 | 路径 | 说明 |
| --- | --- | --- |
| GET | `/api/favorites` | 当前用户收藏 |
| POST | `/api/favorites/:hotelId` | 添加收藏 |
| DELETE | `/api/favorites/:hotelId` | 取消收藏 |

## 订单接口

### 创建订单

```http
POST /api/orders
Authorization: Bearer <token>
Content-Type: application/json

{
  "hotelId": "waitan-cloud",
  "roomId": "deluxe-river",
  "checkin": "2026-12-08",
  "checkout": "2026-12-10",
  "guests": 2,
  "guestName": "贾皓尧",
  "email": "jhy24001011116@student.example.com",
  "phone": "13800138116",
  "arrivalTime": "16:00–18:00",
  "specialRequest": "高楼层"
}
```

| 方法 | 路径 | 说明 |
| --- | --- | --- |
| GET | `/api/orders` | 当前用户全部订单 |
| GET | `/api/orders/:id` | 订单详情 |
| PATCH | `/api/orders/:id/status` | 修改状态为 `upcoming`、`completed` 或 `cancelled` |
| GET | `/api/account/summary` | 账户、订单和收藏统计 |

## 后台管理接口

以下接口要求登录用户具有管理员角色，否则返回 `403`。列表接口支持 `page`、`size` 和 `q` 参数。

| 方法 | 路径 | 说明 |
| --- | --- | --- |
| GET | `/api/admin/stats` | 仪表盘统计数据 |
| GET / POST | `/api/admin/hotels` | 酒店列表/新增 |
| PUT / DELETE | `/api/admin/hotels/:id` | 酒店编辑/删除 |
| GET / POST | `/api/admin/orders` | 订单列表/新增 |
| PUT / DELETE | `/api/admin/orders/:id` | 订单编辑/删除 |
| GET / POST | `/api/admin/users` | 用户列表/新增 |
| PUT / DELETE | `/api/admin/users/:id` | 用户编辑/删除 |

## 错误码

| HTTP / code | 含义 |
| --- | --- |
| 400 | 请求内容或日期无效 |
| 401 | 未登录或 Token 失效 |
| 403 | 已登录但不是管理员 |
| 404 | 接口、酒店或订单不存在 |
| 409 | 邮箱已注册 |
| 422 | 字段校验失败 |
| 500 | 服务器内部错误 |
