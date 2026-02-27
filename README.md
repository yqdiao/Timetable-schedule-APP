# Timetable App

Full-stack personal timetable and schedule app (The Chinese University of Hong Kong, Shenzhen).

**文档与规划**：参见 `docs/` 文件夹。

---

## 一、作为网页直接访问（推荐：单机部署）

在项目根目录 `timetable-app` 下执行：

```bash
npm install
cd frontend && npm install && cd ..
npm run build
npm run start
```

然后在浏览器打开 **http://localhost:3100** 即可使用整站（前端 + 接口同一端口）。

- 修改端口：在 `backend/.env` 中设置 `PORT=端口号`（如 `PORT=3000`），然后重新执行 `npm run start`。同时修改 `frontend/vite.config.ts` 中的 `proxy.target`。
- 数据目录：用户与日程数据保存在 `backend/data/`（无需 MongoDB）。

---

## 二、开发模式（前后端分离）

```bash
npm install
cd frontend && npm install && cd ..
npm run dev
```

前端会使用 Vite 单独端口（如 http://localhost:5173），后端默认 3100；前端通过代理访问 `/api`。若修改端口，需同步修改 `backend/.env` 和 `frontend/vite.config.ts` 中的 `proxy.target`。

---

## 三、脚本说明（根目录）

| 命令 | 说明 |
|------|------|
| `npm run build` | 构建前端到 `frontend/dist` |
| `npm run start` | 启动后端并对外提供网页与 API（需先执行 `build`） |
| `npm run dev` | 同时启动后端与前端开发服务器 |
| `npm run tunnel` | 仅启动 ngrok 公网隧道（需先在本机运行 `npm run start`） |
| `npm run start:public` | 同时启动服务 + ngrok（会先清理端口和已有 ngrok，再启动） |

部署到服务器时，在同一台机上执行 **一** 中的命令即可；若使用 Nginx 等反向代理，可将请求转发到 `http://127.0.0.1:3100`。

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
   该命令会**先清理**占用端口的进程和已有 ngrok 进程，再启动服务，可避免「端口已被占用」「ERR_NGROK_334」等关闭后重开时的问题。终端会打印公网 URL（形如 `https://xxxx.ngrok-free.app`），用浏览器打开即可；**无需填写 IP**。
3. **修改端口**：只需修改 `backend/.env` 中的 `PORT`，`tunnel` 和 `start:public` 会自动读取该端口。
