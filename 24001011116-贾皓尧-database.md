# 数据库设计

作者：贾皓尧 · 24001011116 · JHY  
数据库：SQLite  
数据库文件：`data/booking.sqlite`  
建表脚本：`backend/schema.sql`
首次启动初始化：`backend/seed.sql`

## 数据表

| 表名 | 用途 |
| --- | --- |
| `hotels` | 酒店主信息、评分、价格与封面 |
| `hotel_gallery` | 酒店图库，按顺序关联酒店 |
| `hotel_tags` | 酒店标签 |
| `hotel_amenities` | 酒店设施 |
| `rooms` | 房型、床型、价格与剩余数量 |
| `destinations` | 热门目的地 |
| `reviews` | 住客评价 |
| `faqs` | 帮助中心常见问题 |
| `users` | 用户、邮箱、角色和加盐密码摘要 |
| `sessions` | 登录会话 Token 摘要与过期时间 |
| `favorites` | 用户与酒店的多对多收藏关系 |
| `orders` | 用户订单、价格明细与状态 |

## 关系

```text
users 1 ─── N sessions
users N ─── N hotels        (favorites)
users 1 ─── N orders
hotels 1 ─── N rooms
hotels 1 ─── N hotel_gallery
hotels 1 ─── N reviews
orders N ─── 1 hotels
orders N ─── 1 rooms
```

## 安全设计

- 用户密码使用随机盐和 `scrypt` 派生，不保存明文。
- 登录 Token 使用 32 字节随机数生成，数据库只保存其 SHA-256 摘要。
- 订单与收藏接口必须携带 `Authorization: Bearer <token>`。
- 后台接口还要求 `users.role = 'admin'`，普通用户访问返回 `403`。
- SQLite 文件、后端源码和 SQL 种子文件均被静态服务器阻止直接访问。

## 持久化

用户、收藏和订单写入数据库后，服务重启仍会保留。删除 `data/booking.sqlite` 后重新启动，可依据 `backend/seed.sql` 恢复课程初始数据。
