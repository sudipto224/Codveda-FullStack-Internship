# Deployment Guide

## Production Environment Variables (.env)
Create a production `.env` (never commit it):

```
PORT=5000
NODE_ENV=production
CLIENT_URL=https://your-frontend-domain.com

DB_HOST=127.0.0.1
DB_PORT=3306
DB_USER=your_db_user
DB_PASSWORD=your_db_password
DB_NAME=codveda_level3

JWT_ACCESS_SECRET=<long-random-string-min-32-chars>
JWT_REFRESH_SECRET=<long-random-string-min-32-chars>
JWT_ACCESS_EXPIRES_IN=15m
JWT_REFRESH_EXPIRES_IN=7d

COOKIE_SECURE=true
COOKIE_SAME_SITE=Lax

RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX=100

ADMIN_EMAIL=admin@codveda.com
ADMIN_PASSWORD=<strong-admin-password>
ADMIN_NAME=System Administrator
```

Important: Change `JWT_ACCESS_SECRET` and `JWT_REFRESH_SECRET` to strong random values. Set `COOKIE_SECURE=true` when serving over HTTPS.

## Frontend Production Build
```bash
cd frontend
npm install
npm run build          # outputs to dist/
npm run preview        # test production build locally
```
The `dist/` folder can be served by any static host (Netlify, Vercel, GitHub Pages, S3, IIS, Nginx).

## Backend Production Start
```bash
cd backend
npm install --omit=dev
node database/setupAdmin.js   # ensure admin account exists
npm start                     # node server.js
```
Use a process manager (PM2) for production:
```bash
npm install -g pm2
pm2 start server.js --name "codveda-backend"
```

## Socket.IO Production Configuration
- CORS `origin` set to production `CLIENT_URL` with `credentials: true`.
- `transports: ["websocket", "polling"]` with fallback.
- Behind a proxy (Nginx), enable WebSocket proxying and `trust proxy` (already set in server.js for production).

## MariaDB Configuration
- Create database: `CREATE DATABASE IF NOT EXISTS codveda_level3;`
- The app runs `setupAdmin.js` to seed the admin user.
- No destructive sync: `{ alter: false, force: false }`.

## Hosting Recommendations
- Backend: Render, Railway, Fly.io, AWS Elastic Beanstalk, Azure App Service, or a VPS with Node.js + PM2.
- Frontend: Netlify, Vercel, GitHub Pages, or serve `dist/` via Nginx.
- Database: MariaDB on the same VPS or a managed MariaDB/Amazon RDS instance.

## Remaining Manual Steps (require external accounts/credentials)
1. Provision hosting (backend + frontend + database).
2. Set production environment variables on the host.
3. Configure CORS `CLIENT_URL` to the production frontend domain.
4. Set `COOKIE_SECURE=true` and serve frontend over HTTPS.
5. Point a custom domain and configure SSL (Let's Encrypt).
6. Run `npm run build` on frontend and deploy `dist/`.
7. Run backend `npm start` via PM2 and `setupAdmin.js`.
