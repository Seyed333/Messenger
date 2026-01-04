# Messenger Frontend (Telegram-like UI)

This is a **frontend-only** messenger UI built with **React + TypeScript + Vite + Tailwind**.

✅ Features included now:
- Login screen (mock auth)
- Private chats layout (chat list + conversation)
- Send/receive text messages
- Send attachments (images/video/audio/files) **in mock mode**
- API layer ready for your future backend (`/api` endpoints proxied to `http://localhost:5000`)

## 1) Requirements (Windows 10)
- Install **Node.js LTS** (includes npm).  
  After install, open PowerShell and run:
  ```bash
  node -v
  npm -v
  ```

## 2) Run the frontend
In the project folder:
```bash
npm install
npm run dev
```

Then open:
- http://localhost:5173

## 3) Mock mode vs HTTP mode

### Mock mode (default)
- No backend required.
- Data is stored in `localStorage`.
- Attachments work (stored as data URLs).

### HTTP mode (for when backend is ready)
Create a file named `.env` in the project root:
```bash
VITE_API_MODE=http
```

In HTTP mode:
- Frontend calls `/api/...`
- Vite proxies it to **http://localhost:5000** (see `vite.config.ts`)
- Your future .NET backend should expose endpoints like:
  - `POST /api/auth/login`
  - `GET /api/auth/me`
  - `POST /api/auth/logout`
  - `GET /api/chats`
  - `POST /api/chats`
  - `POST /api/chats/{chatId}/read`
  - `GET /api/chats/{chatId}/messages`
  - `POST /api/chats/{chatId}/messages`

**Note:** In HTTP mode, the UI currently disables attachments because the backend should handle file uploads (you can change this later).

## 4) Reset demo data
Since mock mode uses `localStorage`, to reset:
- Open DevTools → Application → Local Storage → delete `messenger_mock_v1`
- or clear site data for localhost.

## 5) Next backend steps (when you’re ready)
We can build a .NET backend with:
- ASP.NET Core Web API
- WebSockets (SignalR) for realtime messaging
- Oracle DB for persistence
- Redis for caching + pub/sub
- JWT auth, file storage, message delivery receipts, etc.
