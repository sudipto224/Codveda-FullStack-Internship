# Task 1 — Full-Stack Application (Advanced)

## Requirement vs Implementation

| Requirement | Implementation |
|-------------|----------------|
| Fully integrated web application | React frontend + Express backend + MariaDB database, all connected via REST API + Axios |
| User authentication | JWT access + refresh tokens, bcrypt password hashing, HTTP-only secure cookies, register/login/logout/me |
| Role-based access control | `adminOnly`, `userOnly`, `adminOrUser` middleware; Admin and Normal User roles |
| Integrate frontend, backend, and database | Axios API layer; React Router protected routes; Sequelize ORM on MariaDB |
| Prepare frontend and backend for deployment | `npm run build` (frontend), `npm start` (backend), production `.env`, CORS, secure cookies |
| Implement performance optimization | DB indexes, pagination, efficient Sequelize queries, React memoization-friendly components, minified production build |

## Features

### Admin Dashboard
- View total products, categories, registered users
- Create / edit / delete products
- Create / edit / delete categories
- Manage product inventory (stock field)
- Send notifications to individual users
- View notification activity (admin notifications page)

### User Dashboard
- Register and log in
- View available products
- Search products
- Filter products by category
- View product details
- Receive real-time notifications (Socket.IO)
- View notification history
- Mark notifications as read
- Log out

## Files
- `backend/server.js` — app entry point
- `backend/models/*.js` — Sequelize models
- `backend/routes/*.js` — REST routes
- `backend/controllers/*.js` — controller logic
- `backend/middleware/*.js` — auth, RBAC, validation, error handling
- `backend/database/init.js` — safe DB creation
- `frontend/src/pages/*.jsx` — admin & user pages
- `frontend/src/components/*.jsx` — reusable UI
- `frontend/src/services/api.js` — Axios API client
- `frontend/src/context/AuthContext.jsx` — auth state
