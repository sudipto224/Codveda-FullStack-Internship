# Task 2 — WebSockets for Real-Time Communication (Advanced)

## Requirement vs Implementation

| Requirement | Implementation |
|-------------|----------------|
| WebSockets using Socket.IO | `backend/sockets/index.js` (Socket.IO server) + `socket.io-client` in React |
| Bidirectional communication | Client connects and server emits events; client can join rooms |
| User-specific real-time notifications | Server emits to room `user_<userId>`; only the target user receives |
| Integrate WebSockets with Express and React | Socket.IO attached to the Express HTTP server; React socket service connects on login |
| Optimize real-time updates | Server-controlled rooms, authenticated connections, minimal events, reconnection handling |

## Socket.IO Workflow

1. User logs in → frontend stores JWT access token and calls `initSocket(token)`.
2. Socket.IO client connects with `auth: { token }`.
3. Server middleware verifies JWT; extracts `userId` from decoded token (never from client).
4. Server adds socket to room `user_<userId>` (server-controlled).
5. Admin creates a notification via `POST /api/notifications` → saved to MariaDB.
6. `notifyUser(userId, payload)` emits `notification` to room `user_<userId>`.
7. Target user's frontend receives `notification` event instantly → popup appears.
8. Notification is also in the user's notification history (REST + DB).
9. User marks it read via `PATCH /api/notifications/:id/read`.

## Security
- Socket connections authenticated via JWT (`auth.token`).
- Rooms are server-controlled (`user_<socket.userId>` from decoded JWT).
- Client-supplied user IDs are never trusted for room authorization → prevents cross-user notification leaks.
- Connection/disconnection/reconnection handled; delivery errors caught and emitted as `error` events.

## Files
- `backend/sockets/index.js` — Socket.IO server init, auth middleware, `notifyUser`
- `backend/controllers/notificationController.js` — saves notification + emits via `req.app.get("io")`
- `backend/routes/notificationRoutes.js` — `POST /api/notifications` (admin only)
- `frontend/src/services/socketService.js` — `initSocket`, `getSocket`, `updateToken`, `disconnectSocket`
- `frontend/src/context/AuthContext.jsx` — connects socket on login
- `frontend/src/pages/UserNotifications.jsx` — listens for socket notifications
- `frontend/src/components/NotificationPopup.jsx` — real-time popup UI
