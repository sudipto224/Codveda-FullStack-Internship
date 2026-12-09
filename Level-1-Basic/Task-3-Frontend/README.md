# Task 3 - Product Management Frontend

Codveda Technology Full-Stack Development Internship — Level 1, Task 3.

A professional Product Management Dashboard built with **HTML5, CSS3, and Vanilla JavaScript** that connects to the REST API from Task 2.

## Tech Stack

- HTML5
- CSS3 (responsive design)
- Vanilla JavaScript (ES6+)
- Fetch API

## Folder Structure

```
Task-3-Frontend/
  index.html   # Dashboard markup
  style.css    # Responsive styling
  app.js       # Fetch API logic + DOM rendering
  README.md    # This file
```

## Prerequisites

The frontend consumes the Task 2 REST API, so the backend must be running:

1. Ensure **MariaDB** (XAMPP) is running on port `3306`.
2. Ensure the `codveda_internship` database and `products` table exist (run `database/schema.sql` from Task 2).
3. Start the Task 2 backend:

   ```bash
   cd Level-1-Basic/Task-2-REST-API
   npm run dev
   ```

   Server: `http://localhost:3000`

## How to Run the Frontend

1. Open the folder:

   ```bash
   cd Level-1-Basic/Task-3-Frontend
   ```

2. Open `index.html` in your browser. No build step or local server is required — you can double-click the file or use a live-server extension.

   ```bash
   # Optional: with VS Code Live Server, right-click index.html → "Open with Live Server"
   ```

The frontend calls `http://localhost:3000/api/products` for all operations.

## Features

- **Fetch & display all products** — GET `/api/products`, rendered in a responsive table showing ID, name, description, price, and stock.
- **Add new product** — POST `/api/products` via the "Add New Product" form.
- **Edit product** — PUT `/api/products/:id` via the edit modal.
- **Delete product** — DELETE `/api/products/:id` with confirmation dialog.
- **Loading indicator** — shown while fetching data.
- **Success & error messages** — temporary alerts for every API action.
- **Empty state** — shown when there are no products.
- **Responsive design** — works on mobile and desktop (single-column form and stacked action buttons on small screens).
- **XSS protection** — product text is escaped before insertion into the DOM.

## API Endpoints Used

| Method | Endpoint | Purpose |
|--------|----------|---------|
| GET | `/api/products` | List all products |
| POST | `/api/products` | Create a product |
| PUT | `/api/products/:id` | Update a product |
| DELETE | `/api/products/:id` | Delete a product |

## Files Created

| File | Purpose |
|------|---------|
| `index.html` | Semantic HTML5 structure: header, add form, product table, edit modal, footer |
| `style.css` | Responsive CSS3 styling with cards, table, modal, messages, and media queries |
| `app.js` | Vanilla JavaScript: Fetch API calls, DOM rendering, form handling, error handling |
| `README.md` | Setup and usage instructions |

## What to Show Your Internship Supervisor

1. Backend running on `http://localhost:3000`.
2. Open `index.html` — products load from the real API (not hardcoded).
3. Add a product via the form → appears in the table.
4. Click Edit → update name/price/stock → table reflects changes.
5. Click Delete → confirm → product removed.
6. Trigger an error (e.g., stop the backend) → error message displays gracefully.
7. Resize the browser / open on mobile → layout adapts.
