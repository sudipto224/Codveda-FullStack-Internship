# Database Design — codveda_level3

## Safety Rules Followed
- New database `codveda_level3` only.
- `codveda_internship` and `codveda_level2` never modified.
- Level 1 / Level 2 tables never modified.
- No `DROP DATABASE`, no `DROP TABLE`, no `TRUNCATE`, no `force: true`.
- Database created via `CREATE DATABASE IF NOT EXISTS \`codveda_level3\``.
- Sequelize sync: `{ alter: false, force: false }` (no destructive changes).

## Tables

### 1. users
| Column | Type | Constraints |
|--------|------|-------------|
| id | INTEGER | PK, autoIncrement |
| name | STRING(100) | notNull, 2-100 chars |
| email | STRING(150) | notNull, unique, valid email |
| password | STRING(255) | notNull, hashed via bcrypt (hook) |
| role | ENUM('admin','user') | notNull, default 'user' |
| isActive | BOOLEAN | notNull, default true |
| createdAt, updatedAt | DATETIME | timestamps |

Indexes: `email` (unique), `role`.

### 2. categories
| Column | Type | Constraints |
|--------|------|-------------|
| id | INTEGER | PK, autoIncrement |
| name | STRING(100) | notNull, unique, 1-100 chars |
| description | TEXT | nullable |
| createdAt, updatedAt | DATETIME | timestamps |

Indexes: `name` (unique).

### 3. products
| Column | Type | Constraints |
|--------|------|-------------|
| id | INTEGER | PK, autoIncrement |
| name | STRING(150) | notNull, 1-150 chars |
| description | TEXT | nullable |
| price | DECIMAL(10,2) | notNull, > 0 |
| stock | INTEGER | notNull, >= 0, default 0 |
| categoryId | INTEGER | notNull, FK → categories.id |
| createdAt, updatedAt | DATETIME | timestamps |

Indexes: `categoryId`, `name`, `stock`.

### 4. notifications
| Column | Type | Constraints |
|--------|------|-------------|
| id | INTEGER | PK, autoIncrement |
| userId | INTEGER | notNull, FK → users.id (CASCADE) |
| title | STRING(200) | notNull, 1-200 chars |
| message | TEXT | notNull |
| type | STRING(50) | notNull, default 'info' (info/success/warning/error) |
| isRead | BOOLEAN | notNull, default false |
| readAt | DATETIME | nullable |
| createdAt, updatedAt | DATETIME | timestamps |

Indexes: `userId`, `(userId, isRead)`, `createdAt`.

## Relationships (Sequelize associations)
- `Category.hasMany(Product, foreignKey: categoryId, onDelete: RESTRICT)`
- `Product.belongsTo(Category, foreignKey: categoryId, onDelete: RESTRICT)`
- `User.hasMany(Notification, foreignKey: userId, onDelete: CASCADE)`
- `Notification.belongsTo(User, foreignKey: userId, onDelete: CASCADE)`

## Validation
- Sequelize model validators + route-level validation middleware.
- Password never stored plain-text (bcrypt hash in `beforeCreate`/`beforeUpdate` hooks).
- `email` unique; `toJSON` excludes password from responses.
