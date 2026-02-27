# 项目调整与优化建议

本文档基于当前代码与结构，列出可调整与可优化项，并注明优先级与涉及文件，便于后续按优先级实施。

---

## 1. 安全与认证

### 1.1 密码明文存储

| 项目 | 说明 |
|------|------|
| **现状** | `backend/src/routes/auth.js` 注册时注释写「In production, use bcrypt to hash」，但实际未使用；登录为 `user.password !== password` 明文比较。密码以明文写入 `data/users.json`。 |
| **建议** | 注册时使用 `bcrypt.hash(password, 10)` 存储哈希；登录时使用 `bcrypt.compare(password, user.password)` 校验。项目已依赖 `bcryptjs`，仅需在 auth 路由中接入。 |
| **涉及文件** | `timetable-app/backend/src/routes/auth.js` |
| **优先级** | 高 |

### 1.2 JWT 密钥

| 项目 | 说明 |
|------|------|
| **现状** | 多处使用 `process.env.JWT_SECRET || 'secret'`，生产环境若未设置 `.env` 会使用默认值 `'secret'`，存在安全风险。 |
| **建议** | 生产环境必须通过 `.env` 设置 `JWT_SECRET`；启动时若未设置可打印警告或直接报错退出。在 README 或本文档中说明，并确保 `backend/.env.example` 含 `JWT_SECRET=` 示例。 |
| **涉及文件** | `timetable-app/backend/src/routes/auth.js`、`events.js`、`calendar.js`；`timetable-app/backend/.env.example`；`timetable-app-plan/README-timetable-app.md` |
| **优先级** | 高 |

---

## 2. 配置与运行环境

### 2.1 端口与代理

| 项目 | 说明 |
|------|------|
| **现状** | 后端默认 5000，在部分环境（如 macOS）5000 被系统占用，实际使用 `PORT=5001`。前端 `vite.config.ts` 已代理 `/api` 到 `http://localhost:5001`，但 README 仍写 5000。 |
| **建议** | 在文档中统一说明：默认端口 5000，若被占用可设置 `PORT=5001` 启动后端；前端代理需与后端端口一致（当前为 5001 时可保持 vite 配置不变）。在 README 中注明「后端默认 5000，可设 PORT=5001」。 |
| **涉及文件** | `timetable-app/frontend/vite.config.ts`；`timetable-app-plan/README-timetable-app.md` |
| **优先级** | 中 |

### 2.2 单命令启动

| 项目 | 说明 |
|------|------|
| **现状** | 需分别在不同终端执行 `cd backend && npm start` 与 `cd frontend && npm run dev`，本地联调略繁琐。 |
| **建议** | 在 `timetable-app` 根目录增加 `package.json`（若尚无），或在其现有 `package.json` 中增加 `dev` 脚本，使用 `concurrently` 或简单 shell 同时启动 backend 与 frontend，例如：`"dev": "concurrently \"npm run dev:backend\" \"npm run dev:frontend\""`，并配合 `PORT=5001` 等环境变量。 |
| **涉及文件** | `timetable-app/package.json`（或新建）、`timetable-app/backend/package.json`、`timetable-app/frontend/package.json` |
| **优先级** | 中 |

### 2.3 后端 dev 脚本与 EMFILE

| 项目 | 说明 |
|------|------|
| **现状** | `npm run dev` 使用 `node --watch src/server.js`，在部分环境下曾出现「too many open files」(EMFILE)。 |
| **建议** | 保留现有 `dev` 脚本，在文档中说明：若遇 EMFILE，可改用 `npm start` 并配合 `PORT=5001` 启动后端；或减少 watch 范围、提高系统 fd 限制。 |
| **涉及文件** | `timetable-app/backend/package.json`；本文档或 README |
| **优先级** | 中 |

---

## 3. 代码质量与可维护性

### 3.1 前端调试日志

| 项目 | 说明 |
|------|------|
| **现状** | `naturalLanguageParser.ts`、`Calendar.tsx`、`NaturalLanguageInput.tsx` 中有多处 `console.log`（如解析过程、事件创建等），生产构建后仍会输出到浏览器控制台。 |
| **建议** | 生产构建前移除这些日志，或改为仅在开发环境输出，例如：`if (import.meta.env.DEV) console.log(...)`。 |
| **涉及文件** | `timetable-app/frontend/src/utils/naturalLanguageParser.ts`；`timetable-app/frontend/src/components/Calendar.tsx`；`timetable-app/frontend/src/components/NaturalLanguageInput.tsx` |
| **优先级** | 高 |

### 3.2 未使用依赖（mongoose）

| 项目 | 说明 |
|------|------|
| **现状** | `backend/package.json` 中有 `mongoose`，当前数据持久化仅用 `config/fileDb.js` 的 JSON 文件，未连接 MongoDB。 |
| **建议** | 若短期内不接入 MongoDB，可从依赖中移除 `mongoose` 以减小安装体积；若计划后续接入，可在 README 或本文档中注明「mongoose 为预留依赖，当前未使用」。 |
| **涉及文件** | `timetable-app/backend/package.json`；文档说明 |
| **优先级** | 低 |

### 3.3 EventModal 未使用参数

| 项目 | 说明 |
|------|------|
| **现状** | `EventModal` 接收 `events` 参数但以 `events: _events` 形式规避未使用告警，未在组件内使用。 |
| **建议** | 若接口设计上需要保留 `events` 以备将来使用（如冲突检测、重复校验），可在文档中注明；否则可考虑从 Props 与调用处移除该参数。 |
| **涉及文件** | `timetable-app/frontend/src/components/EventModal.tsx`；`Calendar.tsx` 中传入 `events` 的调用 |
| **优先级** | 低 |

---

## 4. 测试与验证

### 4.1 自动化测试

| 项目 | 说明 |
|------|------|
| **现状** | 前端无单元测试（未配置 Jest/Vitest）；后端无接口测试。Quick Add 解析与 API 行为主要依赖手动测试与静态 HTML 测试页。 |
| **建议** | 列为中期优化：为 `naturalLanguageParser` 增加单元测试（多种日期/时间格式、多行输入）；为 `/api/auth`、`/api/events` 增加基础接口测试（可用 Node + fetch 或 supertest）。 |
| **涉及文件** | 新建 `timetable-app/frontend/src/utils/naturalLanguageParser.test.ts` 等；新建 `timetable-app/backend/tests/` 或类似；`package.json` 中增加 test 脚本 |
| **优先级** | 中 |

### 4.2 测试资产位置

| 项目 | 说明 |
|------|------|
| **现状** | 项目根目录下有 `test-quick-add.sh`、`test-quick-add-dates.html`、`test-parser.html`、`test-date-debug.html`，与 Quick Add 解析与手动测试相关。 |
| **建议** | 在文档中说明上述文件用途；可选：将脚本与 HTML 迁移到 `timetable-app/scripts/` 或 `timetable-app/tests/manual/`，或在 `timetable-app-plan` 的测试说明中引用路径，以保持根目录简洁。 |
| **涉及文件** | `test-quick-add.sh`、`test-quick-add-dates.html`、`test-parser.html`、`test-date-debug.html`；`timetable-app-plan/QUICK_ADD_TESTING_GUIDE.md` 或本文档 |
| **优先级** | 中 |

---

## 5. 功能与体验

### 5.1 自然语言解析增强

| 项目 | 说明 |
|------|------|
| **现状** | 当前支持英文月份+日期、数字日期、时间范围等；`DATE_PARSER_FIX_SUMMARY.md` 已列「下一步建议」：相对日期（tomorrow, next week）、中文日期、日期范围。 |
| **建议** | 在后续迭代中按需增加：相对日期解析、中文日期（如「三月六日」）、日期范围（如 March 6–8）。可在 `naturalLanguageParser.ts` 中扩展 `extractDate` 与相关正则/分支。 |
| **涉及文件** | `timetable-app/frontend/src/utils/naturalLanguageParser.ts`；`timetable-app-plan/DATE_PARSER_FIX_SUMMARY.md` |
| **优先级** | 低 |

### 5.2 错误与加载状态

| 项目 | 说明 |
|------|------|
| **现状** | Quick Add 提交、部分 API 调用已有错误提示；事件列表加载、拖拽保存等未必都有统一的 loading/error 反馈。 |
| **建议** | 检查事件列表拉取、事件拖拽保存、日历导入导出等异步流程是否均有 loading 与 error 反馈；建议统一全局或页面级错误/loading 策略（如 Toast 或顶部条）。 |
| **涉及文件** | `timetable-app/frontend/src/components/Calendar.tsx`；各调用 API 的页面与组件 |
| **优先级** | 低 |

---

## 6. 文档与仓库结构

### 6.1 README 与端口说明

| 项目 | 说明 |
|------|------|
| **现状** | `timetable-app-plan/README-timetable-app.md` 中写后端 `http://localhost:5000`，与实际常用 5001 不一致。 |
| **建议** | 更新 README：说明默认 5000，若端口被占用可设置 `PORT=5001`；前端开发时需确保 vite 代理目标与后端端口一致（见 2.1）。 |
| **涉及文件** | `timetable-app-plan/README-timetable-app.md` |
| **优先级** | 中 |

### 6.2 本建议文档的入口

| 项目 | 说明 |
|------|------|
| **现状** | 优化建议集中在本文件，需在规划文档中有入口便于发现。 |
| **建议** | 在 `timetable-app-plan.md` 末尾增加一句：「优化与调整建议见 [OPTIMIZATION_RECOMMENDATIONS.md](OPTIMIZATION_RECOMMENDATIONS.md)。」 |
| **涉及文件** | `timetable-app-plan/timetable-app-plan.md` |
| **优先级** | 中 |

---

## 优先级汇总

- **高**：密码哈希（1.1）、JWT_SECRET 使用与文档（1.2）、生产环境移除或保护 console 输出（3.1）。
- **中**：端口与启动方式文档统一（2.1）、单命令启动（2.2）、后端 dev 与 EMFILE 说明（2.3）、自动化测试规划与测试资产位置（4.1、4.2）、README 端口更新（6.1）、规划文档链接（6.2）。
- **低**：mongoose 依赖说明或移除（3.2）、EventModal 参数（3.3）、自然语言解析增强（5.1）、全局 loading/error 策略（5.2）。
