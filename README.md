# Timetable App

Full-stack personal timetable and schedule app (The Chinese University of Hong Kong, Shenzhen).

**文档与规划**：参见上级目录下的 `timetable-app-plan/` 文件夹。

---

## 一、作为网页直接访问（推荐：单机部署）

在项目根目录 `timetable-app` 下执行：

```bash
npm install
cd frontend && npm install && cd ..
npm run build
npm run start
```

然后在浏览器打开 **http://localhost:5002** 即可使用整站（前端 + 接口同一端口）。

- 修改端口：在 `backend` 目录下创建或修改 `.env`，设置 `PORT=端口号`（如 `PORT=3000`），然后重新执行 `npm run start`。
- 数据目录：用户与日程数据保存在 `backend/data/`（无需 MongoDB）。

---

## 二、开发模式（前后端分离）

```bash
npm install
cd frontend && npm install && cd ..
npm run dev
```

前端会使用 Vite 单独端口（如 http://localhost:5173），后端默认 5002；前端通过代理访问 `/api`。若 5002 被占用，可在 `backend/.env` 中设置 `PORT=5003` 等，并同步修改 `frontend/vite.config.ts` 中的 `proxy.target`。

---

## 三、脚本说明（根目录）

| 命令 | 说明 |
|------|------|
| `npm run build` | 构建前端到 `frontend/dist` |
| `npm run start` | 启动后端并对外提供网页与 API（需先执行 `build`） |
| `npm run dev` | 同时启动后端与前端开发服务器 |
| `npm run tunnel` | 仅启动 ngrok 公网隧道（需先在本机运行 `npm run start`） |
| `npm run start:public` | 同时启动服务 + ngrok，获得公网访问链接 |

部署到服务器时，在同一台机上执行 **一** 中的命令即可；若使用 Nginx 等反向代理，可将请求转发到 `http://127.0.0.1:5002`。

---

## 四、公网访问（ngrok）

让任意设备通过链接访问本机运行的应用：

1. **一次性配置**：到 [ngrok 官网](https://ngrok.com) 注册（免费），在后台获取 **Authtoken**，在终端执行：
   ```bash
   npx ngrok config add-authtoken <你的 Authtoken>
   ```
2. 在项目根目录执行：
   ```bash
   npm run start:public
   ```
   终端会打印公网 URL（形如 `https://xxxx.ngrok-free.app`），用浏览器打开即可；**无需填写 IP**。
3. 若本机端口不是 3080，请先修改 `backend/.env` 中的 `PORT`，并同步修改 `package.json` 里 `tunnel` / `start:public` 中的端口。
