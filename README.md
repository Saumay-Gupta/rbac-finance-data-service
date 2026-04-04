# rbac-finance-data-service
### Backend system for finance data processing with role-based access control (RBAC) using Node.js, Express, and MongoDB

---

## 🏗️ Tech Stack

- **Runtime:** Node.js
- **Framework:** Express.js
- **Database:** MongoDB (via Mongoose ODM)
- **Authentication:** JWT (jsonwebtoken)
- **Password Hashing:** bcrypt
- **Environment Config:** dotenv

---

## 🚀 Getting Started

```bash
# 1. Clone the repository
git clone <repo-url>
cd server

# 2. Install dependencies
npm install

# 3. Create a .env file in the root
PORT=5000
MongoDB=mongodb://localhost:27017/api_testing
JWT_SECRET=your_secret_key_here

# 4. Start the server
npm run dev    # development (with nodemon)
npm start      # production
```

---

## 📌 Task 1 — CRUD Operations

### 👤 User Management

| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| `GET` | `/user` | Get all active users | Analyst, Admin |
| `POST` | `/user` | Create a new user | Admin |
| `PUT` | `/user/roles/:id` | Update a user's role | Admin |
| `PUT` | `/user/status/:id` | Update a user's status | Admin |

### 💰 Record (Financial Entry) Management

| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| `GET` | `/record` | Get all records (with filters) | Analyst, Admin |
| `POST` | `/record` | Create a new record | Admin |
| `PUT` | `/record/update/:id` | Update a record | Admin |
| `PUT` | `/record/delete/:id` | Delete a record | Admin |

**Record fields:** `amount`, `amountType` (income/expense), `category`, `date`, `description`

**Supported query filters on `GET /record`:**
- `?type=income` or `?type=expense` — filter by amount type
- `?category=Food` — filter by category
- `?date=2026-03-15` — filter by exact date

---

## 🔑 Task 2 — Authentication (JWT)

All protected routes require a valid JWT token in the `Authorization` header:

```
Authorization: Bearer <token>
```

### Auth Endpoints

| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| `POST` | `/auth/login` | Login and receive JWT token | Public |

**Login request body:**
```json
{
  "userId": "admin01",
  "password": "securePassword"
}
```

**Login response:**
```json
{
  "message": "Login successful",
  "token": "eyJhbGciOiJIUzI1NiIs...",
  "user": {
    "userId": "admin01",
    "role": "Admin"
  }
}
```

**How it works:**
1. User sends `userId` and `password` to `/auth/login`
2. Server verifies credentials against the database (password compared using **bcrypt**)
3. If valid, a **JWT token** is generated containing user's `_id`, `userId`, `role`, and `status`
4. Token expires after **24 hours**
5. All subsequent API requests must include this token in the `Authorization` header
6. The `authenticateToken` middleware extracts and verifies the token on every protected route, attaching the decoded user data to `req.user`

**Inactive users** are blocked at login with a `403 Forbidden` response.

---

## 📊 Task 3 — Dashboard Summary APIs

APIs that return aggregated/summary-level data for dashboard views. These use MongoDB's **aggregation pipeline** for efficient server-side computation.

| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| `GET` | `/dashboard/summary` | Total income, total expenses, net balance | Viewer, Analyst, Admin |
| `GET` | `/dashboard/category` | Category-wise expense/income totals | Viewer, Analyst, Admin |
| `GET` | `/dashboard/recent` | 5 most recent records | Viewer, Analyst, Admin |

### Example Responses

**`GET /dashboard/summary`**
```json
{
  "totalIncome": 50000,
  "totalExpense": 32000,
  "netBalance": 18000
}
```

**`GET /dashboard/category`**
```json
[
  { "_id": "Food", "total": 12000 },
  { "_id": "Transport", "total": 5000 },
  { "_id": "Salary", "total": 50000 }
]
```

**`GET /dashboard/recent`** — Returns the 5 most recent financial records sorted by date (newest first).

**Implementation detail:** All dashboard endpoints are scoped to the **authenticated user** — each user only sees their own data via `req.user._id` filtering in the aggregation `$match` stage.

---

## 🛡️ Task 4 — Access Control Logic

Access control is enforced at **two levels** using Express middleware:

### Level 1: Authentication Middleware (`authenticateToken`)
- Runs on **all protected routes** (everything except `/auth/login`)
- Extracts the JWT from the `Authorization: Bearer <token>` header
- Verifies the token signature and expiration
- Attaches decoded user info (`_id`, `userId`, `role`, `status`) to `req.user`
- Rejects requests with missing/invalid/expired tokens with `401 Unauthorized`

### Level 2: Role Authorization Middleware (`authorizationRole`)
- Runs **after** authentication on each route
- Accepts a list of allowed roles (e.g., `authorizationRole('Analyst', 'Admin')`)
- Checks if `req.user.role` is in the allowed list
- Also checks if the user's status is `Active` — **inactive users are denied** even if their role matches
- Rejects unauthorized users with `403 Forbidden`

### 🎭 Roles & Permissions Matrix

| Action | Viewer | Analyst | Admin |
|--------|:------:|:-------:|:-----:|
| View dashboard summary | ✅ | ✅ | ✅ |
| View category breakdown | ✅ | ✅ | ✅ |
| View recent activity | ✅ | ✅ | ✅ |
| View all records | ❌ | ✅ | ✅ |
| Create records | ❌ | ❌ | ✅ |
| Update records | ❌ | ❌ | ✅ |
| Delete records | ❌ | ❌ | ✅ |
| View all users | ❌ | ✅ | ✅ |
| Create users | ❌ | ❌ | ✅ |
| Update user roles | ❌ | ❌ | ✅ |
| Update user status | ❌ | ❌ | ✅ |

### How it's applied (example from `routes/record.js`):
```js
recordRouter.use(authenticateToken);  // all routes need valid JWT

recordRouter.get('/', authorizationRole('Analyst', 'Admin'), getAllRecords);
recordRouter.post('/', authorizationRole('Admin'), createRecords);
recordRouter.put('/update/:id', authorizationRole('Admin'), updateRecords);
recordRouter.put('/delete/:id', authorizationRole('Admin'), deleteRecords);
```

---

## ✅ Task 5 — Validation & Error Handling

### Input Validation

- **Login:** Checks that both `userId` and `password` are provided before querying the database — returns `400 Bad Request` if missing
- **User roles:** Only accepts valid enum values (`Viewer`, `Analyst`, `Admin`) — returns `400 Bad Request` for invalid roles
- **User status:** Only accepts valid enum values (`Active`, `Inactive`) — returns `400 Bad Request` for invalid status
- **Records:** Mongoose schema enforces required fields (`amount`, `amountType`, `category`, `date`, `description`) and enum validation on `amountType` (`income`/`expense`)
- **Duplicate users:** Checks for existing `userId` before creation — returns `409 Conflict` if user already exists

### HTTP Status Codes Used

| Code | Meaning | Used For |
|------|---------|----------|
| `200` | OK | Successful GET/PUT operations |
| `201` | Created | Successful user creation |
| `400` | Bad Request | Missing/invalid input fields |
| `401` | Unauthorized | Missing or invalid JWT token |
| `403` | Forbidden | Insufficient role or inactive account |
| `404` | Not Found | Record/user not found for update/delete |
| `409` | Conflict | Duplicate user registration |
| `500` | Internal Server Error | Unexpected server errors |

### Error Response Format
All error responses follow a consistent structure:
```json
{
  "message": "Human-readable error description",
  "error": "Technical details (included where helpful)"
}
```

### Protection Against Invalid Operations
- Users cannot access resources outside their role
- Inactive users are blocked at both login and middleware levels
- Non-existent record/user operations return `404` instead of crashing
- All controller logic is wrapped in `try-catch` blocks to prevent unhandled exceptions

---

## 💾 Task 6 — Data Persistence

### Database: MongoDB (Document Database)

This project uses **MongoDB** as the persistence layer, accessed through the **Mongoose ODM** (Object Document Mapper).

**Why MongoDB?**
- Flexible schema suits financial records with varying categories
- Native aggregation pipeline for dashboard summary computations
- Works well with JavaScript/Node.js ecosystem
- Easy to set up locally for development

### Connection
The database connection is managed in `connectDB.js` using Mongoose's `connect()` method. The connection string is stored in the `.env` file for security.

### Data Models

**User Schema (`models/user.js`)**
| Field | Type | Constraints |
|-------|------|-------------|
| `userId` | String | Required, Unique |
| `password` | String | Required (stored as bcrypt hash) |
| `role` | String | Required, Enum: `Viewer`, `Analyst`, `Admin` |
| `status` | String | Required, Enum: `Active`, `Inactive` |
| `createdAt` | Date | Auto-generated (timestamps) |
| `updatedAt` | Date | Auto-generated (timestamps) |

**Record Schema (`models/record.js`)**
| Field | Type | Constraints |
|-------|------|-------------|
| `user` | ObjectId | Required, References `User` |
| `amount` | Number | Required |
| `amountType` | String | Required, Enum: `income`, `expense` |
| `category` | String | Required |
| `date` | Date | Required |
| `description` | String | Required |
| `createdAt` | Date | Auto-generated (timestamps) |
| `updatedAt` | Date | Auto-generated (timestamps) |

---

## 📁 Project Structure

```
server/
├── controllers/
│   ├── createRecords.js
│   ├── createUser.js
│   ├── deleteRecords.js
│   ├── getAllRecords.js
│   ├── getAllUsers.js
│   ├── getCategorySummary.js
│   ├── getDashboardSummary.js
│   ├── getMontlyTrends.js
│   ├── getRecentActivity.js
│   ├── loginUser.js
│   ├── updateRecords.js
│   ├── updateUserRoles.js
│   └── updateUserStatus.js
├── middlewares/
│   ├── authenticateToken.js
│   └── authorizationRoles.js
├── models/
│   ├── record.js
│   └── user.js
├── routes/
│   ├── auth.js
│   ├── dashboard.js
│   ├── record.js
│   └── user.js
├── connectDB.js
├── index.js
├── package.json
└── .env
```
