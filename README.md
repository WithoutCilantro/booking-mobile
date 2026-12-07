# Booking 移动端测试版

贾皓尧 · 姓名缩写 **JHY** · 学号 **24001011116**  
《高级网页设计 I》三级项目 · 2026-12-03

Gitee 仓库：<https://gitee.com/rampantjiahaoyao/booking-mobile>

这是先用于手机测试的 Booking 风格移动端网页版本。HTML 与 CSS 文件分离，数据使用本地 JSON，不依赖 CDN；确认交互和视觉效果正常后，再整理提交材料与发布版本。

## 页面

| 页面 | 文件 | 主要内容 |
| --- | --- | --- |
| 首页 | `index.html` | 住宿搜索、精选酒店、热门目的地、评价 |
| 搜索 | `search.html` | URL 参数搜索、快捷筛选、价格/类型/评分筛选、排序、收藏 |
| 详情 | `hotel.html` | URL `id` 加载酒店、图库、设施、房型和收藏 |
| 订单 | `booking.html` | 住客校验、特殊需求、实时价格计算 |
| 确认 | `confirmation.html` | 订单号、入住信息与总价 |
| 行程 | `trips.html` | 状态筛选、取消演示订单、本地持久化 |
| 账户 | `account.html` | JHY 个人信息、账户、偏好和安全 |
| 登录 | `login.html` | 邮箱与密码校验、演示账户、登录状态 |
| 注册 | `register.html` | 姓名、邮箱、手机号和密码校验 |
| 帮助 | `help.html` | FAQ 搜索和折叠展开 |

## 目录结构

```text
booking-mobile/
├─ index.html
├─ search.html
├─ hotel.html
├─ booking.html
├─ confirmation.html
├─ trips.html
├─ account.html
├─ login.html
├─ register.html
├─ help.html
├─ css/
│  └─ booking.css
├─ js/
│  └─ app.js
├─ data/
│  ├─ hotels.json
│  ├─ destinations.json
│  ├─ reviews.json
│  ├─ orders.json
│  └─ faqs.json
├─ images/
├─ server.mjs
├─ package.json
├─ AGENTS.md
└─ README.md
```

## 手机测试

在项目目录运行：

```powershell
npm start
```

或：

```powershell
node server.mjs
```

电脑本机访问：

```text
http://127.0.0.1:4173
```

同一 Wi-Fi 下手机访问终端输出的局域网地址，例如：

```text
http://192.168.1.20:4173
```

首次从手机访问时，Windows 可能弹出防火墙提示，请允许“专用网络”访问。不要直接双击 HTML 文件打开；浏览器会阻止本地 `fetch` 读取 JSON。

自动验收（需先启动本地服务器）：

```powershell
npm test
```

测试使用 Edge 的移动端设备模拟，检查 390×844 和 320px 宽度下的页面溢出、控制台错误、资源加载、收藏、选房、FAQ 和完整预订流程。结果写入 `docs/mobile-test-report.json`，截图位于 `docs/screenshots/`。

## 已实现的交互

1. 入住/退房日期联动与住客数量计数。
2. 首页 JSON 酒店、目的地和评价渲染。
3. 搜索结果多条件筛选、排序和收藏。
4. URL `id` 加载酒店详情与图库切换。
5. 房型选择与价格计算。
6. 表单校验、订单保存和确认页跳转。
7. 行程状态筛选和取消订单。
8. 登录状态、账户选项卡和旅行偏好持久化。
9. FAQ 搜索和折叠展开。
10. Canvas 旅行路线背景、CSS 过渡、关键帧动画和滚动进入效果。

## 发布前待确认

- 用真实手机检查首页、搜索、详情、订单、确认和行程完整流程。
- 确认个人信息最终写法仍满足任课教师要求；当前使用 `贾皓尧 / JHY / 24001011116`。
- 发布时删除测试截图和不需要的临时文件。
