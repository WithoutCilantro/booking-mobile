# 三级项目要求对照

依据：《高级网页设计 I》三级项目实验指导书
项目路线：**A（Node.js + Express 真实后端 + MySQL 真实数据库）**

| 指导书要求 | 当前实现 | 状态 |
| --- | --- | --- |
| 不采用路径 C | 已删除本地 JSON 数据文件，前端只请求 REST API | 完成 |
| 前台不少于 8 页 | 10 个前台页面 | 完成 |
| 首页、列表、详情、登录、注册、个人中心 | `frontend/index.html`、`search.html`、`hotel-detail.html`、`login.html`、`register.html`、`account.html` | 完成 |
| 页面包含页头、主体、页脚和 viewport | 所有页面具备完整结构 | 完成 |
| 列表和详情由接口驱动 | `/api/hotels`、`/api/hotels/:id` | 完成 |
| 至少 5 个接口，含列表、详情、搜索 | 当前接口数量超过 20 个 | 完成 |
| RESTful 与统一响应 | 资源路径、HTTP 方法、`{code,message,data}` | 完成 |
| 登录注册、表单校验 | 前后端双重校验 | 完成 |
| 登录态保持 | Bearer Token + localStorage/sessionStorage | 完成 |
| 密码安全存储 | 随机盐 + scrypt 哈希 | 完成 |
| 游客/登录用户内容区分 | 评价、订单、收藏、账户统计需登录 | 完成 |
| 后台鉴权 | Token + 管理员角色，401/403 区分 | 完成 |
| 后台 3 个实体 CRUD | 酒店、订单、用户 | 完成 |
| 后台搜索与分页 | 三个实体列表接口均支持 `q`、`page`、`size` | 完成 |
| 仪表盘图表 | 酒店类型分布，数据来自 `/api/admin/stats` | 完成 |
| 6 个以上 JS 效果 | 搜索、筛选、选项卡、收藏、表单校验、折叠、分页、灯箱式图库等 | 完成 |
| 3 处以上动画 | Canvas、CSS transition、CSS animation | 完成 |
| 本地图片和图标、无 CDN | 全部资源本地 | 完成 |
| 文件头含姓名、学号、时间 | HTML、CSS、主要 JS/后端文件含项目信息 | 完成 |
| 项目规则与 README | `agents.md`、`README.md` | 完成 |
| 提示词记录不少于 10 条 | `24001011116-贾皓尧-prompt.md` | 完成 |
| 接口与数据库文档 | `docs/API.md`、`docs/DATABASE.md`、`backend/schema.sql` | 完成 |
| Git 公开与多次提交 | Gitee/GitHub 发布，按功能拆分提交 | 进行中 |

## 仍需在课程提交前补齐的材料

- 项目报告 PDF 与 DOCX。
- 1–3 分钟 MP4 演示视频。
- Booking 参考页面截图或原创原型稿。
- LLM 实际调用需要自行配置第三方模型密钥；当前课程版本未将 API Key 写入前端或仓库。指导书允许仅完成界面设计，但该项可能按评分标准扣分。
