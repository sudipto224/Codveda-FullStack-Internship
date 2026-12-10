# Codveda Level 3 — Final Deployment Verification Report

**Project:** Codveda Full-Stack Product Management & Real-Time Notification System (Level 3 Advanced)
**Repository:** https://github.com/sudipto224/Codveda-FullStack-Internship
**Branch:** `main`
**Level 3 Directory:** `Level-3-Advanced/Full-Stack-Real-Time-Platform`
**Report Date:** 2026-12-10
**Prepared by:** Kilo (Lead DevOps / Full-Stack Deployment Engineer)

---

## 1. Project Overview

The Codveda Level 3 application is a full-stack product management and real-time notification platform built with:

- **Frontend:** React 18 + Vite 5, React Router DOM, Axios, Socket.IO-client
- **Backend:** Node.js + Express 4, Socket.IO 4
- **ORM/Database:** Sequelize 6 + mysql2 (MySQL dialect), TiDB Cloud Starter
- **Authentication:** JWT (access + refresh tokens), bcryptjs, HTTP-only cookies
- **Authorization:** Role-based access control (admin/user)
- **Testing:** Jest + Supertest (19 backend tests)

---

## 2. GitHub Repository and Deployed Commit

| Item | Value | Status |
|------|-------|--------|
| Repository URL | https://github.com/sudipto224/Codveda-FullStack-Internship | PASS |
| Branch | `main` | PASS |
| Latest deployed commit | `eb47db4d7db884f1277fb966ad9e9891ff866ee9` | PASS |
| Commit message | `fix(deploy): enable TLS for TiDB database initialization` | PASS |
| Remote sync | Local `main` == `origin/main` | PASS |
| Working tree | Clean (audit doc untracked intentionally) | PASS |

The latest commit `eb47db4` adds shared TLS configuration (`backend/config/tls.js`) used by both the main Sequelize connection (`backend/models/index.js`) and database initialization (`backend/database/init.js`), fixing the TiDB Cloud Starter TLS requirement for the initial database connection.

---

## 3. Render Deployment Details

| Item | Value | Status |
|------|-------|--------|
| Platform | Render Free Web Service | PASS |
| Service name | codveda-level3-demo | PASS |
| Region | Singapore | PASS |
| Runtime | Node.js | PASS |
| Root Directory | `Level-3-Advanced/Full-Stack-Real-Time-Platform/backend` | PASS |
| Build Command | `npm install --omit=dev && cd ../frontend && npm install && npm run build` | PASS |
| Start Command | `npm start` | PASS |
| Health Check Path | `/api/health` | PASS |
| Instance Type | Free | PASS |

### Build/Start Configuration (verified from source)
- Backend `package.json`: `start` → `node server.js`, no build step needed
- Frontend `package.json`: `build` → `vite build` → `frontend/dist/`
- Express serves `frontend/dist/` via `express.static()` when `NODE_ENV=production`
- SPA fallback `*` serves `index.html` after all API/Socket.IO routes
- Socket.IO initialized on the same Express server instance

---

## 4. Live Website URL

| Item | Value | Status |
|------|-------|--------|
| Base URL | https://codveda-fullstack-internship-rdkd.onrender.com | PASS |
| Health URL | https://codveda-fullstack-internship-rdkd.onrender.com/api/health | PASS |

---

## 5. Database Configuration Verification

| Item | Value | Status |
|------|-------|--------|
| Database | `codveda_level3_demo` (TiDB Cloud Starter) | PASS (code) |
| DB_HOST | From TiDB Cloud dashboard | NOT VERIFIED (dashboard) |
| DB_PORT | 4000 | PASS (code) |
| DB_SSL_ENABLED | `true` | PASS (code) |
| TLS | Enabled for both Sequelize connections | PASS (code) |
| `rejectUnauthorized` | `true` (never disabled) | PASS (code) |
| Minimum TLS version | `TLSv1.2` | PASS (code) |
| Trusted CA verification | `DB_TLS_CA` (inline PEM or secret file path) | PASS (code) |
| CA certificate | `isrgrootx1.pem` (Render secret file / env var) | NOT VERIFIED (dashboard) |
| Non-destructive init | `CREATE DATABASE IF NOT EXISTS`, `sync({alter:false, force:false})` | PASS (code) |
| Local MariaDB in production | Not used when `DB_SSL_ENABLED=true` | PASS (code) |

### TLS Implementation Details
`backend/config/tls.js` exports `buildDialectOptions()`:
- Returns `{}` when `DB_SSL_ENABLED !== "true"` (local MariaDB unaffected)
- When `true`: `ssl = { rejectUnauthorized: true, minVersion: "TLSv1.2" }`
- CA loaded from `DB_TLS_CA` env var (inline PEM string or file path via `fs.existsSync`/`readFileSync`)
- Throws clear error if CA cannot be loaded
- Used by both `backend/models/index.js` and `backend/database/init.js`

---

## 6. Frontend Verification

| Test | Result | Status | Evidence |
|------|--------|--------|----------|
| GET `/` | HTTP 200 | PASS | HTML with React app title |
| JS asset load | HTTP 200, 297 KB | PASS | `/assets/index-*.js` |
| CSS asset load | HTTP 200, 10 KB | PASS | `/assets/index-*.css` |
| SPA routing | HTTP 200 for `/admin` | PASS | Returns `index.html` |
| Localhost API URLs | None in production build | PASS | `VITE_API_BASE_URL=/api`, no `localhost:5000` |
| React app title | "Codveda - Product Management & Real-Time Notifications" | PASS | Verified in HTML |

---

## 7. Backend Verification

| Test | Result | Status | Evidence |
|------|--------|--------|----------|
| GET `/api/health` | HTTP 200 | PASS | `{"success":true,"database":"connected"}` |
| API routes respond | `/api/products`, `/api/categories` | PASS | HTTP 200 |
| Database connection | TiDB connected | PASS | Health endpoint reports `connected` |
| Sequelize sync | Non-destructive (`alter:false, force:false`) | PASS | Code verified |
| Socket.IO init | On Express server | PASS | Code verified |

---

## 8. Authentication and Authorization Verification

All tests performed against the live Render deployment using Node.js HTTPS client.

| Test | Result | Status | Evidence |
|------|--------|--------|----------|
| User registration | HTTP 201 | PASS | `{"success":true,"message":"Registration successful"}` |
| User login | HTTP 200 | PASS | `{"success":true,"message":"Login successful"}` |
| HTTP-only cookie | `HttpOnly` flag set | PASS | Set-Cookie header |
| Secure cookie | `Secure` flag set | PASS | Set-Cookie header |
| SameSite cookie | `SameSite=Lax` | PASS | Set-Cookie header |
| Cookie path | `Path=/` | PASS | Set-Cookie header |
| GET `/api/auth/me` | HTTP 200 | PASS | Returns user data with cookies |
| Refresh token | HTTP 200 | PASS | `{"success":true,"message":"Access token refreshed"}` |
| Logout | HTTP 200 | PASS | `{"success":true,"message":"Logged out successfully"}` |
| RBAC (non-admin) | HTTP 403 for category create | PASS | `Access denied. Insufficient permissions` |
| JWT in response body | Not exposed | PASS | Tokens only in HTTP-only cookies |

### Cookie Configuration (from live Set-Cookie headers)
```
access_token=...; Max-Age=900; Path=/; Expires=...; HttpOnly; Secure; SameSite=Lax
refresh_token=...; Max-Age=604800; Path=/; Expires=...; HttpOnly; Secure; SameSite=Lax
```

---

## 9. Socket.IO Verification

| Test | Result | Status | Evidence |
|------|--------|--------|----------|
| Polling handshake | HTTP 200 | PASS | Valid session ID, websocket upgrade available |
| Connection without token | Rejected | PASS | `Authentication required` |
| Connection with JWT | Connected | PASS | `{"message":"WebSocket connected","room":"user_6","userId":6,"role":"user"}` |
| User-specific rooms | `user_<userId>` | PASS | Verified in connection data |
| Transport | WebSocket + polling | PASS | `upgrades:["websocket"]` |

---

## 10. Security Audit

| Check | Result | Status |
|-------|--------|--------|
| No `.env` files committed | `.env` in `.gitignore` | PASS |
| No `.pem`/certificate files committed | `*.pem` in `.gitignore` | PASS |
| No database backups committed | `*.sql` in `.gitignore` | PASS |
| No hardcoded credentials | Code verified | PASS |
| No exposed JWT secrets | Code verified | PASS |
| `rejectUnauthorized` never disabled | Code verified (`true` always) | PASS |
| TLS minimum version | TLS 1.2 | PASS |
| No insecure cookie config | `Secure=true, SameSite=Lax, HttpOnly` | PASS |
| `trust proxy` enabled in production | Code verified | PASS |
| No `force:true` or destructive sync | `alter:false, force:false` | PASS |
| No localhost production URLs | `VITE_API_BASE_URL=/api` | PASS |

---

## 11. Test Results

| Test Suite | Result | Status |
|------------|--------|--------|
| Backend Jest tests | 19/19 PASS | PASS |
| Frontend production build | PASS (140 modules, ~7s) | PASS |
| Live health endpoint | HTTP 200, database connected | PASS |
| Live auth flow | Register/Login/Me/Refresh/Logout | PASS |
| Live Socket.IO | Auth connect, no-auth reject | PASS |
| Live product/category APIs | HTTP 200 | PASS |

---

## 12. Remaining Manual Actions

### CRITICAL: Set CLIENT_URL in Render Dashboard

**Problem:** CORS preflight returns `Access-Control-Allow-Origin: http://localhost:5173`, confirming `CLIENT_URL` is not set in the Render environment (defaults to `http://localhost:5173`).

While REST API works (frontend and backend are same-origin on Render), **Socket.IO browser connections may fail** because Socket.IO checks the `Origin` header against `config.clientUrl`.

**Action required (Render Dashboard):**
1. Log in to Render Dashboard at https://dashboard.render.com
2. Select the `codveda-level3-demo` Web Service
3. Go to **Environment** tab
4. Add environment variable: `CLIENT_URL` = `https://codveda-fullstack-internship-rdkd.onrender.com`
5. Save changes (Render will auto-redeploy)

### Other Manual Actions

| Action | Details | Status |
|--------|---------|--------|
| TiDB firewall | Add Render Singapore outbound IP CIDRs to TiDB Cloud IP access list (never `0.0.0.0/0`) | PENDING (done by user) |
| CA certificate on Render | Set `DB_TLS_CA` as Render Secret File or multiline env var (not local Windows path) | PENDING (done by user) |
| JWT secrets | Set `JWT_ACCESS_SECRET` and `JWT_REFRESH_SECRET` in Render dashboard | PENDING (done by user) |
| Admin credentials | Set `ADMIN_EMAIL` and `ADMIN_PASSWORD` in Render dashboard | PENDING (done by user) |
| DB credentials | Set `DB_HOST`, `DB_USER`, `DB_PASSWORD` in Render dashboard | PENDING (done by user) |
| Admin access test | Login as admin via browser, test admin routes and product CRUD | PENDING (needs admin credentials) |

---

## 13. Final Submission Checklist

| Item | Status |
|------|--------|
| GitHub contains final verified code (`eb47db4`) | PASS |
| TiDB Cloud connection over TLS (code verified) | PASS |
| Render service Live (deployment reported successful) | PASS |
| Frontend loads from Render URL | PASS |
| Backend connects to database | PASS |
| Authentication works (register/login/me/refresh/logout) | PASS |
| Socket.IO works (auth connect, user rooms) | PASS |
| Final documentation committed and pushed | PENDING (this report) |
| CLIENT_URL set in Render dashboard | PENDING (manual action) |

---

## 14. Free-Tier Limitations

| Limitation | Details | Impact |
|------------|---------|--------|
| Render Free RAM | 512 MiB | Sufficient for demo |
| Render Free spin-down | 15 min inactivity | Cold-start delay on first request |
| Render Free bandwidth | 100 GB/month | Sufficient for demo |
| Render Free persistent disk | None | App uses no local file storage |
| TiDB Starter storage | Limited (TiDB Cloud Starter quota) | Sufficient for demo data |
| TiDB Starter connections | Limited concurrent connections | Connection pool max 10 (within limits) |
| No custom domain | Render provides `.onrender.com` URL | Acceptable for demo |
| No paid features | Strictly free tier | No billing risk |

---

## Conclusion

The Codveda Level 3 application is deployed on Render Free Web Service, connected to TiDB Cloud Starter over TLS, with frontend, backend, authentication, RBAC, and Socket.IO functioning. All code changes are committed and pushed to GitHub `main` at commit `eb47db4`.

**One critical manual action remains:** Set `CLIENT_URL=https://codveda-fullstack-internship-rdkd.onrender.com` in the Render dashboard Environment variables to ensure Socket.IO browser connections work correctly.

Once CLIENT_URL is configured and admin access is tested, the project is ready for Codveda submission.
