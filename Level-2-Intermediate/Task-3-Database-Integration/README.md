# Task 3 - Database Integration (Sequelize ORM)

Codveda Full-Stack Internship — Level 2, Task 3.

A professional backend built with Node.js, Express.js, and Sequelize ORM connecting to XAMPP MariaDB. Features categories and products with a one-to-many relationship, validation, pagination, search, filtering, and centralized error handling.

## Tech Stack

- Node.js
- Express.js
- Sequelize ORM (MySQL/MariaDB dialect)
- mysql2
- dotenv
- cors
- nodemon

## Folder Structure

```
Task-3-Database-Integration/
  config/
    db.js              # Sequelize connection
  models/
    Category.js        # Category model
    Product.js         # Product model
    index.js           # Model associations
  controllers/
    categoryController.js
    productController.js
  routes/
    categoryRoutes.js
    productRoutes.js
  middleware/
    errorHandler.js
  database/
    init.js            # Safe database creation (CREATE DATABASE IF NOT EXISTS)
  .env                 # Environment variables (gitignored)
  .env.example         # Example environment variables
  .gitignore           # Git ignore rules
  server.js            # Express app entry point
  package.json         # Dependencies and scripts
  README.md
```

## Database Models

### Category
- id (PK, Auto Increment)
- name (String, required, unique)
- description (Text)
- createdAt, updatedAt

### Product
- id (PK, Auto Increment)
- name (String, required)
- description (Text)
- price (Decimal, required, positive)
- stock (Integer, required, non-negative)
- categoryId (FK → categories.id)
- createdAt, updatedAt

## Relationships

- One Category has many Products (`Category.hasMany(Product)`)
- One Product belongs to one Category (`Product.belongsTo(Category)`)
- Foreign key: `categoryId` with `ON UPDATE CASCADE`, `ON DELETE RESTRICT`

## Indexes

- `categories.name` — unique index
- `products.categoryId` — index for filtering
- `products.name` — index for search

## Setup

### 1. Prerequisites

- Node.js installed
- XAMPP MariaDB running on port `3306`

### 2. Install dependencies

```bash
cd Level-2-Intermediate/Task-3-Database-Integration
npm install
```

### 3. Configure environment

```bash
copy .env.example .env
```

For default XAMPP, leave `DB_PASSWORD=` empty.

### 4. Create the database

Run the safe initialization script (uses `CREATE DATABASE IF NOT EXISTS`, no destructive operations):

```bash
node database/init.js
```

Or let the server start handle it automatically (server.js calls initDatabase on startup).

### 5. Run the server

Development (nodemon):

```bash
npm run dev
```

Production:

```bash
npm start
```

Backend: `http://localhost:5000`

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/health` | Health check (server + DB) |
| GET | `/api/categories` | List all categories |
| POST | `/api/categories` | Create a category |
| GET | `/api/products` | List products (pagination, search, filter) |
| GET | `/api/products/:id` | Get a single product |
| POST | `/api/products` | Create a product |
| PUT | `/api/products/:id` | Update a product |
| DELETE | `/api/products/:id` | Delete a product |

### Query parameters (GET /api/products)

- `page` — page number (default 1)
- `limit` — items per page (default 10)
- `search` — search by product name (case-insensitive)
- `categoryId` — filter by category

### Example request body (POST /api/products)

```json
{
  "name": "Laptop",
  "description": "14 inch laptop",
  "price": 55000.00,
  "stock": 10,
  "categoryId": 1
}
```

## Validation

- Product name: required, non-empty
- Price: required, positive number
- Stock: required, non-negative integer
- categoryId: required, must reference an existing category
- Category name: required, non-empty, unique

## Error Handling

Centralized error handling in `middleware/errorHandler.js`. Handles Sequelize validation errors, unique constraint errors, foreign key errors, and generic errors with proper HTTP status codes.

## Safety

- No `force: true`, no `DROP DATABASE`, no `DROP TABLE`, no `TRUNCATE`
- Uses `sequelize.sync({ alter: false, force: false })` — non-destructive
- Database created with `CREATE DATABASE IF NOT EXISTS`
- `.env` excluded from Git via `.gitignore`
