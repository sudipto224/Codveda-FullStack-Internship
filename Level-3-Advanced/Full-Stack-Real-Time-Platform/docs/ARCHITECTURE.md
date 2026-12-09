# Codveda Full-Stack Product Management & Real-Time Notification System
## Level 3 Advanced Internship Project

---

## 1. Project Overview

**Application Name:** Codveda Full-Stack Product Management & Real-Time Notification System

**Purpose:** A professional, responsive product management platform with role-based access control (Admin and Normal User) and real-time notifications via WebSockets (Socket.IO).

This project fulfills **two Codveda Level 3 Advanced tasks** in one integrated application:

| Task | Description | How it is fulfilled |
|------|-------------|---------------------|
| **Task 1 — Build a Full-Stack Application (Advanced)** | Fully integrated web app with authentication, RBAC, frontend/backend/database integration, deployment preparation, and performance optimization. | `backend/` (Express + Sequelize + MariaDB) + `frontend/` (React 18 + Vite). Authentication via JWT + bcrypt + HTTP-only cookies. Role-based access control (Admin/User). REST API with pagination, search, filtering. Production build ready. |
| **Task 2 — WebSockets for Real-Time Communication (Advanced)** | WebSockets using Socket.IO, bidirectional communication, user-specific real-time notifications, integration with Express and React, optimized real-time updates. | `backend/sockets/index.js` (Socket.IO server with authenticated server-controlled rooms) + `frontend/src/services/socketService.js` + real-time notification popup in the React frontend. |

---

## 2. Technology Stack

**Frontend:** React 18, Vite, JavaScript, HTML5, CSS3, Axios, Socket.IO Client, React Router DOM

**Backend:** Node.js, Express.js, REST API, JWT Authentication, bcryptjs, Socket.IO

**Database:** MariaDB (XAMPP 10.4.32), Sequelize ORM, mysql2

**Security:** Helmet, CORS, express-rate-limit, secure HTTP-only cookies, input validation

**Development:** VS Code, Git, npm, Postman

---

## 3. System Architecture

```
+----------------+      HTTP + Cookies        +----------------------+
|   React Frontend| <-----------------------> |  Express Backend       |
|   (Vite, port 5173)                        |  (Node, port 5000)     |
+----------------+                            +----------+-----------+
                                                    |
                               WebSocket (Socket.IO)
                                                    v
                                           +----------------------+
                                           |   MariaDB (port 3306)|
                                           |  codveda_level3      |
                                           +----------------------+

Backend layers:
  config/        - Environment configuration
  middleware/    - Auth, RBAC, validation, error handling, asyncHandler
  controllers/   - Route logic (auth, products, categories, users, notifications)
  models/        - Sequelize models + associations (User, Category, Product, Notification)
  routes/        - REST API route definitions
  sockets/       - Socket.IO server (authenticated, server-controlled rooms)
  database/      - Safe DB initialization (CREATE DATABASE IF NOT EXISTS) + admin setup
```

---

## 4. Database Design (codveda_level3)

Tables and relationships (Sequelize models + associations):

**users** — id (PK), name, email (unique), password (hashed), role (admin\|user), isActive, timestamps
**categories** — id (PK), name (unique), description, timestamps
**products** — id (PK), name, description, price (decimal), stock, categoryId (FK → categories), timestamps
**notifications** — id (PK), userId (FK → users), title, message, type, isRead, readAt, timestamps

Relationships:
- Category 1:N Product (Category.hasMany Product, foreignKey categoryId)
- User 1:N Notification (User.hasMany Notification, foreignKey userId)

Safety: No destructive operations. Database created with `CREATE DATABASE IF NOT EXISTS`. Sequelize sync uses `{ alter: false, force: false }`. No DROP/TRUNCATE.

Indexes: email (unique), categoryId, name, userId, (userId, isRead), createdAt.

---

## 5. Authentication & Authorization Workflow

- Registration: `POST /api/auth/register` — bcrypt hashes password, role forced to `user` (public registration can never create admin).
- Login: `POST /api/auth/login` — verifies bcrypt password, issues JWT access (15m) + refresh (7d) tokens, set as HTTP-only cookies. Tokens also returned in body for Socket.IO auth.
- Logout: `POST /api/auth/logout` — clears cookies.
- Current user: `GET /api/auth/me` (authenticated).
- Middleware: `authenticateToken` (cookie JWT), `authorizeRoles(...)` (RBAC), `adminOnly`, `userOnly`, `adminOrUser`.
- Admin accounts: created only via secure setup script (`backend/database/setupAdmin.js`), never via public registration.
- Security: Helmet, CORS with credentials, rate limiting, HTTP-only + SameSite cookies, input validation, parameterized queries via Sequelize.

---

## 6. REST API Endpoints

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | /api/health | Public | Health + DB status |
| POST | /api/auth/register | Public | Register (role=user) |
| POST | /api/auth/login | Public | Login (JWT cookies) |
| POST | /api/auth/logout | Public | Logout (clear cookies) |
| GET | /api/auth/me | Auth | Current user |
| GET | /api/products | Admin+User | List products (pagination, search, category filter) |
| GET | /api/products/:id | Admin+User | Product detail |
| POST | /api/products | Admin | Create product |
| PUT | /api/products/:id | Admin | Update product |
| DELETE | /api/products/:id | Admin | Delete product |
| GET | /api/categories | Admin+User | List categories |
| POST | /api/categories | Admin | Create category |
| PUT | /api/categories/:id | Admin | Update category |
| DELETE | /api/categories/:id | Admin | Delete category |
| GET | /api/users | Admin | List users |
| GET | /api/notifications | User | List own notifications (pagination) |
| GET | /api/notifications/stats | User | Unread/total count |
| POST | /api/notifications | Admin | Create + Socket.IO deliver |
| PATCH | /api/notifications/:id/read | User | Mark read |
| PATCH | /api/notifications/read-all | User | Mark all read |

Centralized error handling with proper HTTP status codes (200, 201, 400, 401, 403, 404, 409, 500).

---

## 7. Socket.IO Real-Time Workflow

1. Admin logs into dashboard.
2. Admin selects a registered user and writes notification title/message.
3. Backend saves notification to MariaDB (`notifications` table).
4. Socket.IO server emits `notification` event to server-controlled room `user_<userId>`.
5. Target user's React frontend receives it instantly (no refresh).
6. Notification popup appears; also saved in notification history.
7. User can mark it as read.

Security:
- Socket connections authenticated via JWT (`auth.token`).
- Rooms are server-controlled (`user_<socket.userId>` from decoded JWT).
- Client-supplied user IDs are never trusted for room authorization.
- Connection/disconnection/reconnection handled; delivery errors caught.

---

## 8. Relationship Between Task 1 and Task 2

Task 1 provides the full-stack foundation: authentication, RBAC, REST API, product/category management, and the notification CRUD + history. Task 2 builds on top of Task 1's notification system and authentication layer, adding real-time delivery via Socket.IO. The notification created through Task 1's `POST /api/notifications` endpoint is delivered instantly through Task 2's WebSocket — they are one integrated feature, not two separate apps.

---

## 9. Installation & Running

### Prerequisites
- Node.js (v18+), npm
- XAMPP MariaDB 10.4.32 running on port 3306 (root, no password)

### Backend
```bash
cd Level-3-Advanced/Full-Stack-Real-Time-Platform/backend
cp .env.example .env
# edit .env if needed (ADMIN_EMAIL, ADMIN_PASSWORD, JWT secrets)
npm install
node database/setupAdmin.js      # create admin account
npm run dev                      # dev (nodemon)  OR  npm start
```

### Frontend
```bash
cd Level-3-Advanced/Full-Stack-Real-Time-Platform/frontend
cp .env.example .env
npm install
npm run dev                      # dev (Vite, port 5173)
npm run build                    # production build
npm run preview                  # preview production build
```

### Default credentials
- Admin: admin@codveda.com / Admin@123 (created by setup script)
- Normal user: register via /register

---

## 10. Deployment Readiness

- Production `.env` variables documented in `.env.example`.
- Frontend production build: `npm run build` (outputs to `dist/`).
- Backend production start: `npm start` (`node server.js`).
- Production CORS configured via `CLIENT_URL` env.
- Socket.IO production config (credentials, origins).
- `COOKIE_SECURE=true` should be set in production (HTTPS).
- `.env` is gitignored and never committed.

Remaining manual step: deploy to a hosting provider (see DEPLOYMENT_GUIDE.md).
