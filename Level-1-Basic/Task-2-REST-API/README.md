# Task 2 - Simple REST API (Products)

Codveda Technology Full-Stack Development Internship — Level 1, Task 2.

A beginner-friendly REST API for managing products, built with Node.js, Express.js, and MariaDB (XAMPP). Uses parameterized queries to prevent SQL injection and centralized error handling.

## Tech Stack

- Node.js v24 (CommonJS)
- Express.js v5
- MariaDB 10.4.32 (XAMPP)
- mysql2
- dotenv
- cors
- nodemon

## Folder Structure

```
Task-2-REST-API/
  config/
    db.js            # MariaDB connection pool
  controllers/
    productController.js  # CRUD logic + input validation
  routes/
    productRoutes.js      # API route definitions
  middleware/
    errorHandler.js       # Centralized error handling
  database/
    schema.sql            # products table SQL
  .env                    # Environment variables (gitignored)
  .env.example            # Example environment variables
  .gitignore              # Git ignore rules
  server.js               # Express app entry point
  package.json            # Dependencies and scripts
  README.md
```

## Prerequisites

1. Install [Node.js](https://nodejs.org/) (v24 used).
2. Start XAMPP and ensure **MariaDB** is running on port `3306`.
3. Create the database `codveda_internship` in phpMyAdmin (or via the SQL below).

## Setup

1. Open the project folder:

   ```bash
   cd Level-1-Basic/Task-2-REST-API
   ```

2. Copy the example environment file:

   ```bash
   copy .env.example .env
   ```

3. Edit `.env` and set your MariaDB credentials. For default XAMPP, leave `DB_PASSWORD=` empty.

4. Create the `products` table. Run `database/schema.sql` in phpMyAdmin (SQL tab) or MariaDB client:

   ```sql
   CREATE DATABASE IF NOT EXISTS codveda_internship
     CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
   USE codveda_internship;

   CREATE TABLE IF NOT EXISTS products (
     id INT AUTO_INCREMENT PRIMARY KEY,
     name VARCHAR(100) NOT NULL,
     description TEXT,
     price DECIMAL(10, 2) NOT NULL,
     stock INT NOT NULL DEFAULT 0,
     created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
     updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
   ) ENGINE=InnoDB;
   ```

5. Install dependencies (already installed in this repo; run only if missing):

   ```bash
   npm install
   ```

## Running the Server

Development mode (auto-restart on file changes):

```bash
npm run dev
```

Production mode:

```bash
npm start
```

Server runs at `http://localhost:3000`.

## API Endpoints

Base URL: `http://localhost:3000/api`

| Method | Endpoint | Description | Status |
|--------|----------|-------------|--------|
| GET | `/api/health` | Health check (server + DB) | 200 |
| GET | `/api/products` | List all products | 200 |
| GET | `/api/products/:id` | Get a single product | 200 / 404 |
| POST | `/api/products` | Create a product | 201 / 400 |
| PUT | `/api/products/:id` | Update a product | 200 / 400 / 404 |
| DELETE | `/api/products/:id` | Delete a product | 200 / 404 |

### Request Body (POST / PUT)

```json
{
  "name": "Laptop",
  "description": "14 inch laptop",
  "price": 55000.00,
  "stock": 10
}
```

Validation rules:
- `name`: required, non-empty string
- `description`: optional string
- `price`: required, positive number
- `stock`: required, non-negative integer

### Postman Testing Instructions

1. Open Postman.
2. Create a new request, set the method and URL from the table above.
3. For POST/PUT: select **Body → raw → JSON**, paste the request body, and send.
4. Check the response status code and JSON body.
5. Example flow:
   - POST `/api/products` with a product → note the returned `id`
   - GET `/api/products` → verify the product appears in the list
   - GET `/api/products/:id` → replace `:id` with the created product's id
   - PUT `/api/products/:id` → send updated fields
   - DELETE `/api/products/:id` → verify deletion with a follow-up GET (expects 404)

## Error Handling

All errors are handled centrally by `middleware/errorHandler.js`. Responses follow this format:

```json
{
  "success": false,
  "message": "Error description"
}
```

Validation errors return:

```json
{
  "success": false,
  "errors": ["name is required", "price must be a positive number"]
}
```

## SQL Injection Protection

All database queries use parameterized placeholders (`?`) via `mysql2`. User input is never concatenated into SQL strings.

## Security

- `.env` contains local credentials and is excluded from Git via `.gitignore`.
- Never commit `.env` or real database passwords to GitHub.

## What to Show Your Internship Supervisor

1. Server running on `http://localhost:3000`.
2. Health check: `GET /api/health` returns `database: connected`.
3. Full CRUD flow in Postman: create → read all → read one → update → delete.
4. Validation: submit an empty `name` or negative `price` → expect `400` with error details.
5. Not found: request a non-existent product id → expect `404`.
6. Files created/modified:
   - `config/db.js` — database connection
   - `controllers/productController.js` — CRUD logic and validation
   - `routes/productRoutes.js` — route definitions
   - `middleware/errorHandler.js` — centralized error handling
   - `database/schema.sql` — products table schema
   - `server.js` — Express app with health check
   - `.env`, `.env.example`, `.gitignore` — environment configuration
   - `package.json` — updated scripts (`npm run dev`, `npm start`)
   - `README.md` — this file
