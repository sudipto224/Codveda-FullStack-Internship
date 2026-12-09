# Testing Report — Codveda Level 3 Advanced

## Testing Methodology
All tests were executed against a running backend (Node + Express + Sequelize + MariaDB) and a production frontend build. HTTP requests were made with proper authentication cookies. Socket.IO tests used socket.io-client with JWT auth. No test was reported as PASS unless executed successfully.

## Backend API Tests — ALL PASS (26/26)

### Authentication
1. Registration successful — PASS
2. Duplicate registration rejected (409) — PASS
3. Login successful (JWT + cookies) — PASS
4. Invalid credentials rejected (401) — PASS
5. Protected /me route (authenticated) — PASS
6. Protected route without auth → 401 — PASS

### Authorization (RBAC)
7. Admin access /api/users (200) — PASS
8. Normal user denied /api/users (403) — PASS
9. Normal user denied create product (403) — PASS

### Products
10. Create product (admin) — PASS
11. Read product — PASS
12. Products pagination — PASS
13. Product search — PASS
14. Product category filter — PASS
15. Update product (admin) — PASS
16. Delete product (admin) — PASS

### Categories
17. Create category — PASS
18. Read categories — PASS
19. Update category — PASS
20. Delete category — PASS

### Notifications
21. Create notification (admin) — PASS
22. User lists own notifications — PASS
23. Mark notification read — PASS
24. Mark all read — PASS
25. Notification stats — PASS

### Health
26. Health endpoint (database connected) — PASS

## Socket.IO / WebSocket Tests — ALL PASS (4/4)

1. Socket joins server-controlled user room (`user_<id>`) — PASS
2. Notification delivered to correct user via Socket.IO — PASS
3. Other user does NOT receive the notification (isolation) — PASS
4. Socket reconnection works — PASS

## Frontend
- React production build: `npm run build` — PASS (built in ~6s, no errors)
- Frontend preview server serves production build — PASS (HTTP 200)
- Vite dev server starts — PASS

## Backend Syntax Checks
- All backend `.js` files pass `node --check` — PASS

## Notes
- Public registration never allows role=admin (forced to `user`).
- Admin accounts created only via `backend/database/setupAdmin.js`.
- No destructive database operations used (no DROP/TRUNCATE/force).
- `.env` files are gitignored and never committed.
- MariaDB `codveda_level3` created separately; `codveda_internship` and `codveda_level2` untouched.

## Test Evidence
Tests were run live against `http://localhost:5000`. Example responses:
- Login: `{"success":true,"message":"Login successful","accessToken":"...","user":{"id":2,"role":"user"}}`
- Health: `{"success":true,"message":"Server is running","database":"connected"}`
- Create product: `{"success":true,"message":"Product created","product":{...}}`
