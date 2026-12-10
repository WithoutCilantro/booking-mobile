<!-- 姓名：【jiahaoyao】 | 学号：【24001011116】 |
时间：2026-12-10 | 大模型：【GPT-5】 -->

# 项目开发规则

## 项目结构与技术栈

- 前端位于 `frontend/` 目录。
  - 仅使用原生 HTML、CSS、JavaScript。
  - 禁止使用任何第三方库、框架或 CDN 链接。
  - 在 `frontend/` 下建立 `css/`、`js/`、`fonts/`、`images/` 子目录。
  - `fonts/` 用于存放 iconfont 图标文件（如有）。
- 后端位于 `backend/` 目录，使用 Node.js + Express，遵循 RESTful + MVC 风格。
- 所有后端接口统一以 `/api/` 为前缀。
- 后端端口固定为 `8116`。
- 使用 `express.static` 托管 `frontend/` 静态资源目录。
- 后端通过 `cors` 中间件开放全部跨域访问；该配置仅用于课程作业。
- 数据库使用 MySQL。所有数据库凭据只能写入 `backend/.env`。
- `backend/.env` 必须加入 `.gitignore`。
- 根据后端需求创建和修改数据库表。每张表创建后，必须插入至少 8 条具有真实业务意义的测试数据。

## 命名与注释

- CSS 类名、JavaScript 变量名、JavaScript 函数名、数据库表名及字段相关命名，一律以 `jhy_` 开头。
- 每个可编辑源文件头部必须包含：

```text
姓名：【jiahaoyao】 | 学号：【24001011116】 |
时间：2026-12-10 | 大模型：【GPT-5】
```

## 记录文件

- `jiahaoyao_prompt.md`：记录 AI 开发指令。
- `backend/jhy_interface.md`：记录接口路径、方法、参数、响应和修改时间。
- `backend/jhy_database.md`：按执行顺序记录建表、改表和测试数据 SQL。

所有接口使用统一 JSON 响应格式：

```json
{
  "code": 0,
  "msg": "提示信息",
  "data": {}
}
```

## 前端约定

- 将服务器返回的数据和错误信息输出到浏览器控制台。
- 新建 HTML 页面后，在 `frontend/index.html` 中追加超链接入口；文件名包含 `detail` 的页面除外。
