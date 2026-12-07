# Booking Mobile 全栈项目约定

- 作者：贾皓尧
- 学号：24001011116
- 姓名缩写：JHY
- 项目类型：高级网页设计 I 三级项目移动端测试版

## 目录约定

- HTML 页面全部放在项目根目录。
- 页面样式统一放在 `css/booking.css`，HTML 中不得嵌入大段样式。
- 页面交互统一放在 `js/app.js`，业务数据一律通过 REST API 获取。
- 数据库结构与会话逻辑放在 `backend/`，禁止在前端读取本地 JSON。
- SQLite 数据库文件位于 `data/booking.sqlite`，首次启动由 `backend/seed.sql` 初始化。
- 图片和 SVG 图标放在 `images/`，不得引入 CDN 资源。

## 编码约定

- 页面必须包含 `viewport`、`main`、页脚和底部导航。
- 类名使用简短、语义化的英文；交互函数使用有意义的驼峰命名。
- 需要用户数据的接口必须校验 Bearer Token，错误响应统一为 `{code,message,data}`。
- 修改页面时同步维护学号、姓名缩写和日期注释。
- 移动端优先，最小支持 320px 宽度，主要验收尺寸为 390 × 844。
