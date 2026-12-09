# Codveda Full-Stack Product Management & Real-Time Notification System

**Level 3 Advanced Internship Project** — Codveda Full-Stack Development Internship

A professional, responsive product management platform with role-based access control (Admin / Normal User) and real-time notifications via Socket.IO.

## Project Structure

```
Level-3-Advanced/
  Full-Stack-Real-Time-Platform/
    backend/
      config/, controllers/, middleware/, models/, routes/,
      services/, sockets/, database/, tests/
      server.js, package.json, .env.example, .gitignore
    frontend/
      src/components/, pages/, services/, hooks/, context/, assets/
      index.html, package.json, vite.config.js, .env.example, .gitignore
    docs/
      TASK_1_FULL_STACK_APPLICATION.md
      TASK_2_WEBSOCKETS.md
      DATABASE_DESIGN.md
      API_DOCUMENTATION.md
      ARCHITECTURE.md
      DEPLOYMENT_GUIDE.md
      TESTING_REPORT.md
      SUPERVISOR_DEMO_GUIDE.md
    README.md
```

## Technology Stack

Frontend: React 18, Vite, JavaScript, CSS3, Axios, Socket.IO Client, React Router
Backend: Node.js, Express, JWT, bcryptjs, Socket.IO
Database: MariaDB (XAMPP), Sequelize ORM, mysql2

## Quick Start

### Prerequisites
- Node.js 18+, npm
- XAMPP MariaDB 10.4.32 on port 3306 (root, no password)

### Backend
```bash
cd Level-3-Advanced/Full-Stack-Real-Time-Platform/backend
cp .env.example .env
npm install
node database/setupAdmin.js      # creates admin account
npm run dev                      # or npm start
```

### Frontend
```bash
cd Level-3-Advanced/Full-Stack-Real-Time-Platform/frontend
cp .env.example .env
npm install
npm run dev                      # Vite dev server (port 5173)
npm run build                    # production build
npm run preview                  # preview production build
```

## Default Credentials
- Admin: `admin@codveda.com` / `Admin@123` (created via setup script)
- Normal User: register via `/register`

## Key Features
- JWT authentication with bcrypt + HTTP-only secure cookies
- Role-Based Access Control (Admin / User)
- Product CRUD with search, pagination, category filter
- Category CRUD
- User management (admin only)
- Real-time notifications via Socket.IO (user-specific, server-controlled rooms)
- Notification history + mark as read
- Responsive admin & user dashboards
- Production-ready build + deployment docs

## Documentation
See `docs/` for task breakdowns, database design, API reference, architecture,
deployment guide, testing report, and supervisor demo guide.

## Security
- Public registration cannot create admin accounts.
- Admin accounts created only via `backend/database/setupAdmin.js`.
- `.env` is gitignored; never commit real secrets.
- No destructive database operations (no DROP/TRUNCATE/force).
- `codveda_internship` and `codveda_level2` databases are never modified.
