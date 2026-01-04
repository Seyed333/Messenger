# Messenger Backend (Phase 1 - Learning-Friendly)

ASP.NET Core (.NET 8) Web API + SignalR hub. Works now with in-memory storage.

## Install (Windows 10)

1) Install **.NET 8 SDK**.
   Verify:
   ```powershell
   dotnet --version
   ```

Optional: Visual Studio 2022 Community or VS Code.

## Run backend

```powershell
cd src\Messenger.Backend
dotnet restore
dotnet run
```

Swagger:
- http://localhost:5000/swagger

## Connect frontend

In the frontend project, create `.env`:
```env
VITE_API_MODE=http
```

Frontend calls `/api` and Vite proxies to http://localhost:5000.

## Endpoints

- POST /api/auth/login
- GET  /api/auth/me
- POST /api/auth/logout
- GET  /api/chats
- POST /api/chats
- GET  /api/chats/{chatId}
- POST /api/chats/{chatId}/read
- GET  /api/chats/{chatId}/messages
- POST /api/chats/{chatId}/messages
- POST /api/chats/{chatId}/simulate-incoming

SignalR hub:
- /hubs/chat
