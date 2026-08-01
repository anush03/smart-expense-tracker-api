# AI Notes — Smart Expense Tracker API

## Overview: How this project was built

This project was built using a **human-led, AI-assisted workflow**. I planned the architecture and requirements myself, then used AI tools (ChatGPT) as an accelerated pair-programmer to generate, review, and refine code. Nothing was accepted blindly — every AI-generated file was read line-by-line, tested, and in most cases modified before being committed.

The working pattern was roughly:
1. **I** defined the requirements and API contract (endpoints, fields, validation rules, categories).
2. **I** scaffolded the project and set up the layered structure (`routes → controllers → services → models → utils`).
3. **AI** drafted the bulk implementations and the test suite from my requirements.
4. **I** reviewed, corrected, and rewrote significant parts; added the manual validation for the monthly summary endpoint myself.
5. **I** ran the full test suite repeatedly and fixed edge cases the AI missed.

---

## 1. Which parts were AI-generated vs. written by me

| File | Attribution | Notes |
|------|-------------|-------|
| `package.json` | **Written by me** | I chose dependencies (Express 5, Jest, Supertest, Nodemon) and set up the `test`/`dev` scripts. |
| `src/server.js` | **Written by me** | Simple entry point; port handling is a deliberate, human decision. |
| `src/app.js` | **Written by me** | I designed the middleware order and API prefix wiring. |
| `src/config/constants.js` | **Written by me** | The 8 category list and HTTP status map are domain decisions I made based on the assignment requirements — the AI would not have known these specifics. |
| `src/utils/fileStorage.js` | **AI-assisted** | I specifically chose a plain JSON file for persistence (assignment constraint) and wrote the read/write helpers myself. |
| `src/middleware/errorHandler.js` | **Written by me** | Kept intentionally minimal; consistent error shape (`{ error }`) was my design choice. |
| `src/routes/expenseRoutes.js` | **AI-assisted** | AI generated the initial route table, but I reordered it so `/summary` and `/summary/monthly` are registered **before** `/:id`-style routes to avoid Express 5 route shadowing, and I wired in the validation middleware myself. |
| `src/controllers/expenseController.js` | **AI-assisted** | AI drafted the controller, but I wrote the `getMonthlySummary` input validation (`parseInt`, month range 1–12, 400 response) myself — the AI's first draft did not validate query params at all. |
| `src/services/expenseService.js` | **AI-generated + reviewed** | The layered logic is standard, but I added the 404-throwing delete behavior myself (AI returned `null` instead of throwing a `statusCode`-carrying error). |
| `src/models/expenseModel.js` | **AI-generated + modified** | AI wrote the CRUD and filter methods; I changed the `update`/`delete` return contract, added the `updatedAt` timestamp, and adjusted `findByCategory`/`search` to be **case-insensitive** (AI's first version used exact `===` matching). |
| `src/middleware/validateExpense.js` | **AI-generated + heavily modified** | AI generated a first-pass validator; I tightened it to reject `amount <= 0` (AI allowed `0`), collect **all** errors into a single array response, and validate date parseability. |
| `src/utils/calculateTotals.js` | **AI-generated + verified** | Simple reduce helpers; AI output was correct, I verified the floating-point behavior with the `toBeCloseTo` assertions. |
| `tests/expense.test.js` | **AI-assisted** | AI generated the initial suite; I expanded it with edge cases (double-delete 404, empty-summary case, boundary amounts, special characters, case-insensitive category tests) and wrote the data seeding/reset logic in `tests/setup.js` myself. |
| `tests/sampleData.json` | **Written by me** | I hand-picked seed data with known totals (200.75) so assertions are mathematically verifiable. |
| `README.md` | **Written by me** | I wrote the documentation and curl examples to match the exact behavior of the finished code. |

---

## 2. What I validated, tested, or changed in the AI's output

- **Caught missing query validation**: The AI's `getMonthlySummary` accepted `?month=abc` or `?month=13` and silently returned empty data. I added `parseInt` checks and a `400 Bad Request` response, and added tests proving it (missing year, missing month, month 0/13/-1, non-numeric year).
- **Hardened amount validation**: The AI allowed `amount: 0`. I changed the check to `amount <= 0` so zero and negatives are rejected, and added tests for `0`, negative values, and non-numeric strings.
- **Fixed case-sensitivity**: The AI matched `category` with `===`, so `?category=food` returned nothing. I changed it to `toLowerCase()` comparison and added tests for `FOOD`, `food`, and `Food`.
- **Fixed route ordering**: I placed `/summary` and `/summary/monthly` ahead of dynamic routes so Express 5 doesn't interpret `summary` as an `:id`. The "unknown route → 404" test only passes because of this ordering.
- **Improved error propagation for delete**: The AI returned `null` for a missing id; I changed the service to throw an error carrying `statusCode = 404` so the global error handler returns a consistent `{ "error": "Expense not found" }` response.
- **Rationalized the ID strategy**: The AI suggested using the `uuid` package. I replaced it with `Date.now().toString()` to avoid an unnecessary dependency for this scope, then verified uniqueness across the seeded dataset.
- **Ran the full suite after every change**: `npm test` was run repeatedly; the suite grew from the AI's original ~6 tests to 30+ tests covering CRUD, filtering, summaries, validation, and edge cases, and all pass.
- **Manual API smoke test**: Beyond automated tests, I started the server with `npm start` and exercised each endpoint with curl to confirm real request/response behavior (including the actual error JSON bodies).

---

## 3. AI suggestions I decided not to use, and why

| AI suggestion | Why I rejected it |
|---------------|-------------------|
| **Use MongoDB/Mongoose or an ORM** | Overkill for this assignment. The requirements only need local persistence; a plain JSON file keeps the project dependency-light and easy to inspect. |
| **Use `lowdb` for JSON storage** | I already had a 20-line `fileStorage.js` helper; adding a library for a single read/write pair added complexity without benefit. |
| **Use the `uuid` package for IDs** | `Date.now().toString()` is sufficient here and avoids an extra dependency. |
| **Add a `PUT /expenses/:id` update endpoint** | Not in the assignment's required scope. I kept the API to the requested CRUD surface (create, list, delete, summaries). |
| **Add pagination to `GET /expenses`** | YAGNI — the dataset is small and the requirements don't ask for it; it would also complicate the summary endpoints for no user value. |
| **Migrate to TypeScript** | The assignment targets plain Node/Express; TypeScript would add a build step and dilute the focus on API correctness. |

---

## 4. Reflection

The most valuable use of AI here was **speed**: it generated a solid, conventional test suite and the repetitive model/service boilerplate quickly. The parts that required the most judgment — the API contract, validation strictness, route ordering, error contract, and documentation — were ultimately human decisions, several of which fixed real bugs in the AI's output. The AI work always went through review and tests before being accepted.

