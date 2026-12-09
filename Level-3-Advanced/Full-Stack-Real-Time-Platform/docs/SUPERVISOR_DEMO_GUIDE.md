# Supervisor Demonstration Guide

## What to show

1. **Registration & Login**
   - Open `http://localhost:5173/register`, create a normal user account.
   - Open `http://localhost:5173/login`, log in as the new user.
   - Observe redirect to the User Dashboard.

2. **Admin Login**
   - Log in with: `admin@codveda.com` / `Admin@123` (created by setup script).
   - Observe redirect to the Admin Dashboard.

3. **Admin Dashboard**
   - Show statistics cards (products, categories, users).
   - Go to **Products**: add, edit, delete a product; search and filter by category.
   - Go to **Categories**: add/edit/delete a category.
   - Go to **Users**: view registered users.
   - Go to **Send Notification**: pick a user, enter title/message, send.
   - Observe a "Notification sent and delivered in real time" toast.

4. **User Dashboard (Real-Time Notification)**
   - Open a second browser tab/window, log in as the normal user you notified.
   - Go to **Notifications**.
   - Observe the notification popup appears instantly (no page refresh) — delivered via Socket.IO.
   - Mark the notification as read; observe it moves to read.
   - Click "Mark All Read".

5. **Role-Based Access**
   - As a normal user, try to access admin features — they are restricted (redirect or 403).
   - As admin, access all features.

6. **Responsive Design**
   - Resize the browser / use device toolbar to confirm mobile-friendly sidebar.

## Prerequisites for the demo
- Backend running: `npm start` (or `npm run dev`) in `backend/`.
- Frontend running: `npm run dev` in `frontend/`.
- MariaDB (XAMPP) running on port 3306.
- Admin account created: run `node database/setupAdmin.js` once.

## URLs
- Frontend: `http://localhost:5173`
- Backend API: `http://localhost:5000`
- Health check: `http://localhost:5000/api/health`

## Default Credentials
| Role | Email | Password |
|------|-------|----------|
| Admin | admin@codveda.com | Admin@123 |
| User | (register your own) | (your choice) |
