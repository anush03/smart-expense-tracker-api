# Smart Expense Tracker API

A RESTful API for tracking personal expenses built with **Node.js** and **Express.js**. Data is persisted in a local JSON file.

## Tech Stack

- **Runtime**: Node.js
- **Framework**: Express.js 5.x
- **Testing**: Jest + Supertest
- **Development**: Nodemon (auto-restart on file changes)

## Features

- **CRUD Operations** – Create, list, and delete expenses
- **Categorization** – 8 predefined categories (Food, Transportation, Utilities, Entertainment, Shopping, Healthcare, Education, Other)
- **Search & Filter** – Filter expenses by category or search by keyword (title/description)
- **Summaries** – Get overall totals or monthly breakdowns grouped by category
- **Input Validation** – Comprehensive validation for title, amount, category, and date
- **Error Handling** – Consistent error response format across all endpoints
- **File-based Storage** – All data stored in `src/data/expenses.json`

## Prerequisites

- [Node.js](https://nodejs.org/) (v14 or higher)

## Installation

```bash
npm install
```

## Running the Server

### Production mode

```bash
npm start
```

The server starts on `http://localhost:3000` 


## Running Tests

```bash
npm test
```

The test suite includes over 30 tests covering:
- CRUD operations (create, list, delete)
- Category and keyword filtering
- Monthly and overall summaries
- Input validation (missing fields, invalid types, edge cases)
- Error handling (404, 400, boundary values)

## API Documentation

All endpoints are prefixed with `/api/v1`.

### 1. List All Expenses

```http
GET /api/v1/expenses
```

**Query Parameters** (all optional):

| Parameter  | Type   | Description                                   |
|------------|--------|-----------------------------------------------|
| `category` | string | Filter by category (case-insensitive)         |
| `search`   | string | Search by keyword in title or description     |

**Response** `200 OK`:
```json
[
  {
    "id": "1",
    "title": "Groceries",
    "amount": 50.75,
    "category": "Food",
    "date": "2025-01-15",
    "createdAt": "2025-01-15T10:00:00.000Z"
  }
]
```

**Curl Examples**:

```bash
# List all expenses
curl http://localhost:3000/api/v1/expenses

# Filter by category (case-insensitive)
curl "http://localhost:3000/api/v1/expenses?category=Food"

# Search by keyword in title or description
curl "http://localhost:3000/api/v1/expenses?search=Groc"

# Combine category filter and search
curl "http://localhost:3000/api/v1/expenses?category=Food&search=Groc"
```

### 2. Create an Expense

```http
POST /api/v1/expenses
```

**Request Body**:

| Field      | Type   | Required | Description                                     |
|------------|--------|----------|-------------------------------------------------|
| `title`    | string | Yes      | Title of the expense                            |
| `amount`   | number | Yes      | Positive decimal amount                         |
| `category` | string | Yes      | Must be one of the predefined categories        |
| `date`     | string | Yes      | Date in `YYYY-MM-DD` format                     |
| `description` | string | No    | Optional description                            |

**Response** `201 Created`:
```json
{
  "id": "1737100000000",
  "title": "Dinner",
  "amount": 45.5,
  "category": "Food",
  "date": "2025-02-10",
  "createdAt": "2025-01-17T10:00:00.000Z"
}
```

**Validation Error** `400 Bad Request`:
```json
{
  "errors": [
    "Title is required and must be a string",
    "Amount is required and must be a positive number",
    "Category is required and must be one of: Food, Transportation, Utilities, Entertainment, Shopping, Healthcare, Education, Other",
    "Date is required and must be a valid date string (YYYY-MM-DD)"
  ]
}
```

**Curl Examples**:

```bash
# Create an expense (minimal valid body) — 201 Created
curl -X POST http://localhost:3000/api/v1/expenses -H "Content-Type: application/json" -d "{\"title\":\"Dinner\",\"amount\":45.50,\"category\":\"Food\",\"date\":\"2025-02-10\"}"

# Create an expense with an optional description
curl -X POST http://localhost:3000/api/v1/expenses -H "Content-Type: application/json" -d "{\"title\":\"Metro Card\",\"amount\":30,\"category\":\"Transportation\",\"date\":\"2025-01-16\",\"description\":\"Monthly bus and metro pass\"}"

# Empty body — 400 Bad Request with validation errors
curl -X POST http://localhost:3000/api/v1/expenses -H "Content-Type: application/json" -d "{}"
```

### 3. Delete an Expense

```http
DELETE /api/v1/expenses/:id
```

**Path Parameters**:

| Parameter | Type   | Description                         |
|-----------|--------|-------------------------------------|
| `id`      | string | The unique ID of the expense to delete |

**Response** `200 OK`:
```json
{
  "message": "Expense deleted successfully"
}
```

**Error** `404 Not Found`:
```json
{
  "error": "Expense not found"
}
```

**Curl Examples**:

```bash
# Delete an expense by ID — 200 OK
curl -X DELETE http://localhost:3000/api/v1/expenses/1

# Delete a non-existent expense — 404 Not Found
curl -X DELETE http://localhost:3000/api/v1/expenses/nonexistent-id
```

### 4. Get Overall Summary

```http
GET /api/v1/expenses/summary
```

**Response** `200 OK`:
```json
{
  "total": 200.75,
  "byCategory": {
    "Food": 50.75,
    "Transportation": 30,
    "Utilities": 120
  },
  "count": 3
}
```

**Curl Example**:

```bash
curl http://localhost:3000/api/v1/expenses/summary
```

### 5. Get Monthly Summary

```http
GET /api/v1/expenses/summary/monthly?year=2025&month=1
```

**Query Parameters**:

| Parameter | Type   | Required | Description                         |
|-----------|--------|----------|-------------------------------------|
| `year`    | number | Yes      | The year (e.g., 2025)               |
| `month`   | number | Yes      | The month (1–12)                    |

**Response** `200 OK`:
```json
{
  "total": 200.75,
  "byCategory": {
    "Food": 50.75,
    "Transportation": 30,
    "Utilities": 120
  },
  "count": 3,
  "month": 1,
  "year": 2025
}
```

**Error** `400 Bad Request`:
```json
{
  "error": "Year and month query parameters are required. Month must be between 1-12."
}
```

**Curl Examples**:

```bash
# Valid year and month — summary for January 2025
curl "http://localhost:3000/api/v1/expenses/summary/monthly?year=2025&month=1"

# Invalid month (13) — 400 Bad Request
curl "http://localhost:3000/api/v1/expenses/summary/monthly?year=2025&month=13"
```

## Project Structure

```
smart-expense-tracker-api/
├── src/
│   ├── app.js                     # Express app setup (middleware, routes)
│   ├── server.js                  # Server entry point (listens on port)
│   ├── config/
│   │   └── constants.js           # API prefix, categories, HTTP status codes
│   ├── controllers/
│   │   └── expenseController.js   # Request handlers
│   ├── data/
│   │   └── expenses.json          # JSON file storage
│   ├── middleware/
│   │   ├── errorHandler.js        # Global error handler
│   │   └── validateExpense.js     # Request body validation
│   ├── models/
│   │   └── expenseModel.js        # Data access layer (CRUD operations)
│   ├── routes/
│   │   └── expenseRoutes.js       # Route definitions
│   ├── services/
│   │   └── expenseService.js      # Business logic layer
│   └── utils/
│       ├── calculateTotals.js     # Aggregation helpers
│       └── fileStorage.js         # File read/write utilities
├── tests/
│   ├── expense.test.js            # Comprehensive test suite
│   ├── sampleData.json            # Seed data for tests
│   └── setup.js                   # Test setup (beforeEach/afterEach)
├── package.json
├── jest.config.js
└── README.md
```

## Available Categories

| Category       |
|----------------|
| Food           |
| Transportation |
| Utilities      |
| Entertainment  |
| Shopping       |
| Healthcare     |
| Education      |
| Other          |

## Error Handling

All errors follow a consistent JSON format:

**Validation Errors** (`400 Bad Request`):
```json
{
  "errors": ["Error message 1", "Error message 2"]
}
```

**Not Found Errors** (`404 Not Found`):
```json
{
  "error": "Expense not found"
}
```

**Server Errors** (`500 Internal Server Error`):
```json
{
  "error": "Internal Server Error"
}
```
