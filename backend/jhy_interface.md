# JHY Booking 接口记录

修改时间：2026-12-10
服务地址：`http://127.0.0.1:8116`
统一响应：

```json
{
  "code": 0,
  "msg": "ok",
  "data": {}
}
```

需要登录的接口使用请求头：

```http
Authorization: Bearer <token>
```

---

## GET /api/health

- 修改时间：2026-12-10
- 请求参数：无
- 成功响应示例：

```json
{
  "code": 0,
  "msg": "ok",
  "data": {
    "service": "booking-mobile",
    "database": "mysql",
    "hotelCount": 8,
    "uptime": 12
  }
}
```

## GET /api/home

- 修改时间：2026-12-10
- 请求参数：无；携带 token 时返回完整评价
- 成功响应示例：

```json
{
  "code": 0,
  "msg": "ok",
  "data": {
    "hotels": [],
    "destinations": [],
    "reviews": [],
    "reviewsLocked": false
  }
}
```

## GET /api/hotels

- 修改时间：2026-12-10
- 请求参数示例：`?destination=上海&maxPrice=1000&minRating=8&types=精品酒店,豪华酒店&sort=price-asc`
- 成功响应示例：

```json
{
  "code": 0,
  "msg": "ok",
  "data": [
    {
      "id": "waitan-cloud",
      "name": "上海外滩云栖酒店",
      "price": 788,
      "rating": "9.4",
      "rooms": []
    }
  ]
}
```

## GET /api/hotels/:id

- 修改时间：2026-12-10
- 请求参数示例：`id=waitan-cloud`
- 成功响应示例：

```json
{
  "code": 0,
  "msg": "ok",
  "data": {
    "id": "waitan-cloud",
    "name": "上海外滩云栖酒店",
    "gallery": [],
    "tags": [],
    "amenities": [],
    "rooms": []
  }
}
```

## GET /api/faqs

- 修改时间：2026-12-10
- 请求参数示例：`?q=取消`
- 成功响应示例：

```json
{
  "code": 0,
  "msg": "ok",
  "data": [
    {
      "id": 1,
      "question": "预订后可以免费取消吗？",
      "answer": "房源详情页会标注具体取消政策。",
      "category": "预订"
    }
  ]
}
```

## POST /api/auth/register

- 修改时间：2026-12-10
- 请求示例：

```json
{
  "name": "测试用户",
  "email": "user@example.com",
  "phone": "13800138000",
  "password": "123456"
}
```

- 成功响应示例：

```json
{
  "code": 0,
  "msg": "注册成功",
  "data": {
    "user": {
      "id": 9,
      "name": "测试用户",
      "role": "user"
    }
  }
}
```

## POST /api/auth/login

- 修改时间：2026-12-10
- 请求示例：

```json
{
  "email": "jhy24001011116@student.example.com",
  "password": "JHY240010"
}
```

- 成功响应示例：

```json
{
  "code": 0,
  "msg": "登录成功",
  "data": {
    "token": "session-token",
    "user": {
      "id": 1,
      "name": "贾皓尧",
      "role": "admin"
    }
  }
}
```

## GET /api/auth/me

- 修改时间：2026-12-10
- 请求参数：Bearer Token
- 成功响应示例：

```json
{
  "code": 0,
  "msg": "ok",
  "data": {
    "id": 1,
    "name": "贾皓尧",
    "role": "admin"
  }
}
```

## DELETE /api/auth/logout

- 修改时间：2026-12-10
- 请求参数：Bearer Token
- 成功响应示例：

```json
{
  "code": 0,
  "msg": "已退出登录",
  "data": null
}
```

## GET /api/reviews

- 修改时间：2026-12-10
- 鉴权：需要登录
- 请求参数示例：`?hotelId=waitan-cloud`
- 成功响应示例：

```json
{
  "code": 0,
  "msg": "ok",
  "data": [
    {
      "id": "r1",
      "hotelId": "waitan-cloud",
      "name": "林女士",
      "score": "9.6",
      "content": "位置太好了。"
    }
  ]
}
```

## POST /api/reviews

- 修改时间：2026-12-10
- 鉴权：需要登录
- 请求示例：

```json
{
  "hotelId": "waitan-cloud",
  "score": 9.5,
  "tripType": "休闲旅行",
  "content": "位置方便，服务很好。"
}
```

- 成功响应示例：

```json
{
  "code": 0,
  "msg": "评价已发布",
  "data": {
    "id": "jiareview-123",
    "hotelId": "waitan-cloud",
    "score": "9.5"
  }
}
```

## GET /api/favorites

- 修改时间：2026-12-10
- 鉴权：需要登录
- 成功响应示例：

```json
{
  "code": 0,
  "msg": "ok",
  "data": {
    "ids": ["waitan-cloud"]
  }
}
```

## POST /api/favorites/:hotelId

- 修改时间：2026-12-10
- 鉴权：需要登录
- 请求参数示例：`hotelId=waitan-cloud`
- 成功响应示例：

```json
{
  "code": 0,
  "msg": "已收藏",
  "data": {
    "hotelId": "waitan-cloud",
    "active": true
  }
}
```

## DELETE /api/favorites/:hotelId

- 修改时间：2026-12-10
- 鉴权：需要登录
- 成功响应示例：

```json
{
  "code": 0,
  "msg": "已取消收藏",
  "data": {
    "hotelId": "waitan-cloud",
    "active": false
  }
}
```

## GET /api/orders

- 修改时间：2026-12-10
- 鉴权：需要登录
- 请求参数示例：`?status=upcoming`
- 成功响应示例：

```json
{
  "code": 0,
  "msg": "ok",
  "data": [
    {
      "id": "BK20261018001",
      "hotelName": "上海外滩云栖酒店",
      "status": "upcoming",
      "total": 1786
    }
  ]
}
```

## POST /api/orders

- 修改时间：2026-12-10
- 鉴权：需要登录
- 请求示例：

```json
{
  "hotelId": "waitan-cloud",
  "roomId": "deluxe-river",
  "checkin": "2027-01-10",
  "checkout": "2027-01-12",
  "guests": 2,
  "guestName": "贾皓尧",
  "email": "jhy24001011116@student.example.com",
  "phone": "13800138116",
  "arrivalTime": "16:00–18:00",
  "specialRequest": ""
}
```

- 成功响应示例：

```json
{
  "code": 0,
  "msg": "预订成功",
  "data": {
    "id": "BKJHY1234567890",
    "status": "upcoming",
    "total": 1686
  }
}
```

## GET /api/orders/:id

- 修改时间：2026-12-10
- 鉴权：需要登录
- 请求参数示例：`id=BK20261018001`
- 成功响应示例：

```json
{
  "code": 0,
  "msg": "ok",
  "data": {
    "id": "BK20261018001",
    "guestName": "贾皓尧",
    "status": "upcoming"
  }
}
```

## PATCH /api/orders/:id/status

- 修改时间：2026-12-10
- 鉴权：需要登录
- 请求示例：

```json
{
  "status": "cancelled"
}
```

- 成功响应示例：

```json
{
  "code": 0,
  "msg": "订单状态已更新",
  "data": {
    "id": "BK20261018001",
    "status": "cancelled"
  }
}
```

## GET /api/account/summary

- 修改时间：2026-12-10
- 鉴权：需要登录
- 成功响应示例：

```json
{
  "code": 0,
  "msg": "ok",
  "data": {
    "orderCount": 5,
    "favoriteCount": 1,
    "points": 680
  }
}
```

## 后台接口

以下接口均需要管理员 Token，统一支持 `code`、`msg`、`data` 响应结构。

- `GET /api/admin/stats`：返回酒店、订单、用户、营收和图表数据。
- `GET|POST /api/admin/hotels`：酒店列表与新增，支持 `page`、`size`、`q`。
- `PUT|DELETE /api/admin/hotels/:id`：编辑与删除酒店。
- `GET|POST /api/admin/orders`：订单列表与新增，支持 `page`、`size`、`q`、`status`。
- `PUT|DELETE /api/admin/orders/:id`：编辑与删除订单。
- `GET|POST /api/admin/users`：用户列表与新增，支持 `page`、`size`、`q`。
- `PUT|DELETE /api/admin/users/:id`：编辑与删除用户。

修改时间：2026-12-10

---

## 后台接口详细记录

### GET /api/admin/stats

- 修改时间：2026-12-10
- 鉴权：管理员 Bearer Token
- 请求参数：无
- 响应示例：

```json
{
  "code": 0,
  "msg": "ok",
  "data": {
    "hotels": 8,
    "users": 8,
    "orders": 8,
    "revenue": 13666,
    "hotelTypes": [
      { "label": "豪华酒店", "count": 2 }
    ]
  }
}
```

### GET /api/admin/hotels

- 修改时间：2026-12-10
- 鉴权：管理员 Bearer Token
- 请求参数示例：`?page=1&size=5&q=上海`
- 响应示例：

```json
{
  "code": 0,
  "msg": "ok",
  "data": {
    "page": 1,
    "size": 5,
    "total": 4,
    "list": []
  }
}
```

### POST /api/admin/hotels

- 修改时间：2026-12-10
- 鉴权：管理员 Bearer Token
- 请求示例：

```json
{
  "name": "测试酒店",
  "city": "上海",
  "district": "测试区",
  "type": "精品酒店",
  "stars": 4,
  "rating": 8.8,
  "price": 399,
  "originalPrice": 499,
  "image": "images/hotel-wutong.svg",
  "distance": "距地铁站 200 米",
  "description": "后台新增测试酒店",
  "featured": false
}
```

- 响应示例：

```json
{
  "code": 0,
  "msg": "酒店已创建",
  "data": {
    "id": "jiahotel-123456",
    "name": "测试酒店"
  }
}
```

### PUT /api/admin/hotels/:id

- 修改时间：2026-12-10
- 鉴权：管理员 Bearer Token
- 请求参数：路径参数 `id`，请求体与新增酒店相同
- 响应示例：

```json
{
  "code": 0,
  "msg": "酒店已更新",
  "data": {
    "id": "jiahotel-123456",
    "price": 429
  }
}
```

### DELETE /api/admin/hotels/:id

- 修改时间：2026-12-10
- 鉴权：管理员 Bearer Token
- 请求参数示例：`id=jiahotel-123456`
- 响应示例：

```json
{
  "code": 0,
  "msg": "酒店已删除",
  "data": {
    "id": "jiahotel-123456"
  }
}
```

### GET /api/admin/orders

- 修改时间：2026-12-10
- 鉴权：管理员 Bearer Token
- 请求参数示例：`?page=1&size=5&q=上海&status=upcoming`
- 响应示例：

```json
{
  "code": 0,
  "msg": "ok",
  "data": {
    "page": 1,
    "size": 5,
    "total": 1,
    "list": []
  }
}
```

### POST /api/admin/orders

- 修改时间：2026-12-10
- 鉴权：管理员 Bearer Token
- 请求示例：

```json
{
  "userId": 1,
  "hotelId": "waitan-cloud",
  "roomId": "deluxe-river",
  "checkin": "2027-01-10",
  "checkout": "2027-01-12",
  "guests": 2,
  "guestName": "贾皓尧",
  "email": "jhy24001011116@student.example.com",
  "phone": "13800138116",
  "arrivalTime": "16:00–18:00",
  "specialRequest": "",
  "status": "upcoming"
}
```

- 响应示例：

```json
{
  "code": 0,
  "msg": "订单已创建",
  "data": {
    "id": "BKJHY1234567890",
    "status": "upcoming"
  }
}
```

### PUT /api/admin/orders/:id

- 修改时间：2026-12-10
- 鉴权：管理员 Bearer Token
- 请求示例：

```json
{
  "guestName": "贾皓尧",
  "email": "jhy24001011116@student.example.com",
  "phone": "13800138116",
  "guests": 2,
  "arrivalTime": "18:00–20:00",
  "specialRequest": "高楼层",
  "status": "completed"
}
```

- 响应示例：

```json
{
  "code": 0,
  "msg": "订单已更新",
  "data": {
    "id": "BKJHY1234567890",
    "status": "completed"
  }
}
```

### DELETE /api/admin/orders/:id

- 修改时间：2026-12-10
- 鉴权：管理员 Bearer Token
- 请求参数示例：`id=BKJHY1234567890`
- 响应示例：

```json
{
  "code": 0,
  "msg": "订单已删除",
  "data": {
    "id": "BKJHY1234567890"
  }
}
```

### GET /api/admin/users

- 修改时间：2026-12-10
- 鉴权：管理员 Bearer Token
- 请求参数示例：`?page=1&size=5&q=贾皓尧`
- 响应示例：

```json
{
  "code": 0,
  "msg": "ok",
  "data": {
    "page": 1,
    "size": 5,
    "total": 1,
    "list": []
  }
}
```

### POST /api/admin/users

- 修改时间：2026-12-10
- 鉴权：管理员 Bearer Token
- 请求示例：

```json
{
  "name": "测试用户",
  "email": "test@example.com",
  "phone": "13800138009",
  "password": "123456",
  "role": "user"
}
```

- 响应示例：

```json
{
  "code": 0,
  "msg": "用户已创建",
  "data": {
    "id": 9,
    "name": "测试用户",
    "role": "user"
  }
}
```

### PUT /api/admin/users/:id

- 修改时间：2026-12-10
- 鉴权：管理员 Bearer Token
- 请求示例：

```json
{
  "name": "测试用户已编辑",
  "email": "test@example.com",
  "phone": "13800138009",
  "role": "user",
  "password": ""
}
```

- 响应示例：

```json
{
  "code": 0,
  "msg": "用户已更新",
  "data": {
    "id": 9,
    "name": "测试用户已编辑"
  }
}
```

### DELETE /api/admin/users/:id

- 修改时间：2026-12-10
- 鉴权：管理员 Bearer Token
- 请求参数示例：`id=9`
- 响应示例：

```json
{
  "code": 0,
  "msg": "用户已删除",
  "data": {
    "id": 9
  }
}
```
