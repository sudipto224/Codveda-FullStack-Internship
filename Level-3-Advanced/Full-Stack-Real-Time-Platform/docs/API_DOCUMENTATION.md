# API Documentation

Base URL: `http://localhost:5000/api` (development)

All mutating auth API calls use HTTP-only cookies (`access_token`, `refresh_token`). Protected routes require the `access_token` cookie. Socket.IO uses the JWT access token via `auth.token`.

## Authentication

### POST /api/auth/register
Public. Creates a normal user (role forced to `user`).
Body: `{ name, email, password }`
Response 201: `{ success, message, user }`
Response 409: email already registered

### POST /api/auth/login
Public. Verifies credentials; sets HTTP-only cookies; returns accessToken + refreshToken in body.
Body: `{ email, password }`
Response 200: `{ success, message, accessToken, refreshToken, user }`
Response 401: invalid credentials

### POST /api/auth/logout
Clears auth cookies. Response 200.

### GET /api/auth/me
Auth required. Returns current user (password excluded). Response 200 / 401.

## Products

### GET /api/products
Auth (admin or user). Query: `page`, `limit`, `search`, `categoryId`.
Response: `{ success, products[], total, page, limit, totalPages }`

### GET /api/products/:id
Auth (admin or user). Response 200 with product + category / 404.

### POST /api/products
Admin only. Body: `{ name, description, price, stock, categoryId }`. Response 201 / 400 / 403.

### PUT /api/products/:id
Admin only. Partial update. Response 200 / 400 / 403 / 404.

### DELETE /api/products/:id
Admin only. Response 200 / 403 / 404.

## Categories

### GET /api/categories
Auth (admin or user). Response: `{ success, categories[] }`

### POST /api/categories
Admin only. Body: `{ name, description }`. Response 201 / 400 / 403 / 409.

### PUT /api/categories/:id
Admin only. Response 200 / 400 / 403 / 404.

### DELETE /api/categories/:id
Admin only. Response 200 / 403 / 404.

## Users

### GET /api/users
Admin only. Response: `{ success, users[] }` (passwords excluded). Normal users get 403.

## Notifications

### GET /api/notifications
User only. Query: `page`, `limit`. Response: `{ success, notifications[], total, page, limit, totalPages }`

### GET /api/notifications/stats
User only. Response: `{ success, total, unread }`

### POST /api/notifications
Admin only. Body: `{ userId, title, message, type? }`. Saves to DB + delivers via Socket.IO to `user_<userId>`. Response 201 / 400 / 403 / 404.

### PATCH /api/notifications/:id/read
User only. Marks own notification read. Response 200 / 404.

### PATCH /api/notifications/read-all
User only. Marks all own unread notifications read. Response 200.

## Health

### GET /api/health
Public. Response: `{ success, message, database: "connected\|disconnected" }`

## Error Format
`{ success: false, message: "...", errors?: [...] }`
Status codes: 200 OK, 201 Created, 400 Validation, 401 Unauthorized, 403 Forbidden, 404 Not Found, 409 Conflict, 500 Server Error.

## Security Headers / Middleware
Helmet, CORS (credentials, configured origin), express-rate-limit, cookie-parser, authenticateToken, authorizeRoles, centralized errorHandler.
