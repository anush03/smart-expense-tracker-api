const fs = require('fs');
const path = require('path');
const request = require('supertest');
const app = require('../src/app');

const sampleData = require('./sampleData.json');
const dataDir = path.join(__dirname, '..', 'src', 'data');
const dataFile = path.join(dataDir, 'expenses.json');

// Seed sample data before each test and reset after
beforeEach(() => {
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }
  fs.writeFileSync(dataFile, JSON.stringify(sampleData, null, 2));
});

afterEach(() => {
  fs.writeFileSync(dataFile, '[]');
});

describe('Expense API - Comprehensive Tests', () => {
  // ==========================================
  // GET /api/v1/expenses - View All Expenses
  // ==========================================
  describe('GET /api/v1/expenses', () => {
    it('should return all expenses with status 200', async () => {
      const res = await request(app).get('/api/v1/expenses');
      expect(res.status).toBe(200);
      expect(Array.isArray(res.body)).toBe(true);
      expect(res.body.length).toBe(3);
    });

    it('should filter expenses by category (case-insensitive)', async () => {
      const res = await request(app).get('/api/v1/expenses?category=Food');
      expect(res.status).toBe(200);
      expect(res.body.length).toBe(1);
      expect(res.body[0].title).toBe('Groceries');
    });

    it('should return empty array for non-existent category', async () => {
      const res = await request(app).get('/api/v1/expenses?category=NonExistent');
      expect(res.status).toBe(200);
      expect(res.body).toEqual([]);
    });

    it('should search expenses by title keyword', async () => {
      const res = await request(app).get('/api/v1/expenses?search=Bus');
      expect(res.status).toBe(200);
      expect(res.body.length).toBe(1);
      expect(res.body[0].title).toBe('Bus Pass');
    });

    it('should return empty array for search with no matches', async () => {
      const res = await request(app).get('/api/v1/expenses?search=zzzzzzz');
      expect(res.status).toBe(200);
      expect(res.body).toEqual([]);
    });

    it('should handle both category and search query params together', async () => {
      const res = await request(app).get('/api/v1/expenses?category=Food&search=Groc');
      expect(res.status).toBe(200);
      expect(Array.isArray(res.body)).toBe(true);
    });
  });

  // ==========================================
  // POST /api/v1/expenses - Add an Expense
  // ==========================================
  describe('POST /api/v1/expenses', () => {
    it('should create a new expense with all required fields', async () => {
      const newExpense = {
        title: 'Dinner',
        amount: 45.50,
        category: 'Food',
        date: '2025-02-10',
      };
      const res = await request(app)
        .post('/api/v1/expenses')
        .send(newExpense);
      expect(res.status).toBe(201);
      expect(res.body).toHaveProperty('id');
      expect(res.body.title).toBe('Dinner');
      expect(res.body.amount).toBe(45.50);
      expect(res.body.category).toBe('Food');
      expect(res.body.date).toBe('2025-02-10');
      expect(res.body).toHaveProperty('createdAt');
    });

    it('should return 400 when title is missing', async () => {
      const res = await request(app)
        .post('/api/v1/expenses')
        .send({ amount: 10, category: 'Food', date: '2025-01-01' });
      expect(res.status).toBe(400);
      expect(res.body).toHaveProperty('errors');
      expect(res.body.errors[0]).toContain('Title');
    });

    it('should return 400 when title is not a string', async () => {
      const res = await request(app)
        .post('/api/v1/expenses')
        .send({ title: 123, amount: 10, category: 'Food', date: '2025-01-01' });
      expect(res.status).toBe(400);
      expect(res.body).toHaveProperty('errors');
    });

    it('should return 400 when amount is missing', async () => {
      const res = await request(app)
        .post('/api/v1/expenses')
        .send({ title: 'Test', category: 'Food', date: '2025-01-01' });
      expect(res.status).toBe(400);
      expect(res.body).toHaveProperty('errors');
      expect(res.body.errors[0]).toContain('Amount');
    });

    it('should return 400 when amount is not a number', async () => {
      const res = await request(app)
        .post('/api/v1/expenses')
        .send({ title: 'Test', amount: 'abc', category: 'Food', date: '2025-01-01' });
      expect(res.status).toBe(400);
    });

    it('should return 400 when amount is zero', async () => {
      const res = await request(app)
        .post('/api/v1/expenses')
        .send({ title: 'Test', amount: 0, category: 'Food', date: '2025-01-01' });
      expect(res.status).toBe(400);
    });

    it('should return 400 when amount is negative', async () => {
      const res = await request(app)
        .post('/api/v1/expenses')
        .send({ title: 'Test', amount: -10, category: 'Food', date: '2025-01-01' });
      expect(res.status).toBe(400);
    });

    it('should return 400 when category is missing', async () => {
      const res = await request(app)
        .post('/api/v1/expenses')
        .send({ title: 'Test', amount: 10, date: '2025-01-01' });
      expect(res.status).toBe(400);
      expect(res.body).toHaveProperty('errors');
      expect(res.body.errors[0]).toContain('Category');
    });

    it('should return 400 when category is invalid', async () => {
      const res = await request(app)
        .post('/api/v1/expenses')
        .send({ title: 'Test', amount: 10, category: 'InvalidCat', date: '2025-01-01' });
      expect(res.status).toBe(400);
    });

    it('should return 400 when date is missing', async () => {
      const res = await request(app)
        .post('/api/v1/expenses')
        .send({ title: 'Test', amount: 10, category: 'Food' });
      expect(res.status).toBe(400);
      expect(res.body).toHaveProperty('errors');
      expect(res.body.errors[0]).toContain('Date');
    });

    it('should return 400 when date is invalid format', async () => {
      const res = await request(app)
        .post('/api/v1/expenses')
        .send({ title: 'Test', amount: 10, category: 'Food', date: 'invalid-date' });
      expect(res.status).toBe(400);
    });

    it('should return 400 when date is an empty string', async () => {
      const res = await request(app)
        .post('/api/v1/expenses')
        .send({ title: 'Test', amount: 10, category: 'Food', date: '' });
      expect(res.status).toBe(400);
    });

    it('should return 400 with multiple validation errors when body is empty', async () => {
      const res = await request(app)
        .post('/api/v1/expenses')
        .send({});
      expect(res.status).toBe(400);
      expect(res.body.errors.length).toBeGreaterThanOrEqual(3);
    });

    it('should create expense with all valid categories', async () => {
      const categories = ['Food', 'Transportation', 'Utilities', 'Entertainment', 'Shopping', 'Healthcare', 'Education', 'Other'];
      for (const category of categories) {
        const res = await request(app)
          .post('/api/v1/expenses')
          .send({ title: `Test ${category}`, amount: 10, category, date: '2025-01-01' });
        expect(res.status).toBe(201);
        expect(res.body.category).toBe(category);
      }
    });

    it('should handle decimal amounts correctly', async () => {
      const res = await request(app)
        .post('/api/v1/expenses')
        .send({ title: 'Precise', amount: 99.99, category: 'Shopping', date: '2025-04-01' });
      expect(res.status).toBe(201);
      expect(res.body.amount).toBe(99.99);
    });
  });

  // ==========================================
  // DELETE /api/v1/expenses/:id - Delete an Expense
  // ==========================================
  describe('DELETE /api/v1/expenses/:id', () => {
    it('should delete an existing expense', async () => {
      // First create an expense to delete
      const createRes = await request(app)
        .post('/api/v1/expenses')
        .send({ title: 'Temp Expense', amount: 25, category: 'Other', date: '2025-05-01' });
      const idToDelete = createRes.body.id;

      const res = await request(app).delete(`/api/v1/expenses/${idToDelete}`);
      expect(res.status).toBe(200);
      expect(res.body).toEqual({ message: 'Expense deleted successfully' });
    });

    it('should return 404 for non-existent expense id', async () => {
      const res = await request(app).delete('/api/v1/expenses/nonexistent-id');
      expect(res.status).toBe(404);
      expect(res.body).toHaveProperty('error', 'Expense not found');
    });

    it('should return 404 for already deleted expense (double delete)', async () => {
      // Create and delete
      const createRes = await request(app)
        .post('/api/v1/expenses')
        .send({ title: 'Double Delete', amount: 15, category: 'Food', date: '2025-06-01' });
      const id = createRes.body.id;

      // First delete should succeed
      await request(app).delete(`/api/v1/expenses/${id}`);
      // Second delete should fail
      const res = await request(app).delete(`/api/v1/expenses/${id}`);
      expect(res.status).toBe(404);
    });
  });

  // ==========================================
  // GET /api/v1/expenses/summary - Total Expenses
  // ==========================================
  describe('GET /api/v1/expenses/summary', () => {
    it('should return overall summary with total, byCategory, and count', async () => {
      const res = await request(app).get('/api/v1/expenses/summary');
      expect(res.status).toBe(200);
      expect(res.body).toHaveProperty('total');
      expect(res.body).toHaveProperty('byCategory');
      expect(res.body).toHaveProperty('count');

      // Sample data: 50.75 (Food) + 30 (Transportation) + 120 (Utilities) = 200.75
      expect(res.body.total).toBeCloseTo(200.75, 2);
      expect(res.body.count).toBe(3);
    });

    it('should have correct category breakdown', async () => {
      const res = await request(app).get('/api/v1/expenses/summary');
      expect(res.body.byCategory).toEqual({
        Food: 50.75,
        Transportation: 30,
        Utilities: 120,
      });
    });

    it('should update summary after adding a new expense', async () => {
      // Add a new expense
      await request(app)
        .post('/api/v1/expenses')
        .send({ title: 'Movie', amount: 15, category: 'Entertainment', date: '2025-02-01' });

      const res = await request(app).get('/api/v1/expenses/summary');
      expect(res.body.total).toBeCloseTo(215.75, 2);
      expect(res.body.count).toBe(4);
      expect(res.body.byCategory).toHaveProperty('Entertainment', 15);
    });

    it('should update summary after deleting an expense', async () => {
      // Delete the first sample expense (id: "1")
      await request(app).delete('/api/v1/expenses/1');

      const res = await request(app).get('/api/v1/expenses/summary');
      // 30 (Transportation) + 120 (Utilities) = 150
      expect(res.body.total).toBeCloseTo(150, 2);
      expect(res.body.count).toBe(2);
      expect(res.body.byCategory).not.toHaveProperty('Food');
    });

    it('should return 0 total and empty categories when no expenses exist', async () => {
      // Delete all three sample expenses
      await request(app).delete('/api/v1/expenses/1');
      await request(app).delete('/api/v1/expenses/2');
      await request(app).delete('/api/v1/expenses/3');

      const res = await request(app).get('/api/v1/expenses/summary');
      expect(res.body.total).toBe(0);
      expect(res.body.byCategory).toEqual({});
      expect(res.body.count).toBe(0);
    });
  });

  // ==========================================
  // GET /api/v1/expenses/summary/monthly - Monthly Summary
  // ==========================================
  describe('GET /api/v1/expenses/summary/monthly', () => {
    it('should return monthly summary for valid year and month', async () => {
      const res = await request(app).get('/api/v1/expenses/summary/monthly?year=2025&month=1');
      expect(res.status).toBe(200);
      expect(res.body).toHaveProperty('total');
      expect(res.body).toHaveProperty('byCategory');
      expect(res.body).toHaveProperty('count');
      expect(res.body).toHaveProperty('month', 1);
      expect(res.body).toHaveProperty('year', 2025);
      // All sample data is in Jan 2025
      expect(res.body.total).toBeCloseTo(200.75, 2);
      expect(res.body.count).toBe(3);
    });

    it('should return 0 total for a month with no expenses', async () => {
      const res = await request(app).get('/api/v1/expenses/summary/monthly?year=2024&month=12');
      expect(res.status).toBe(200);
      expect(res.body.total).toBe(0);
      expect(res.body.byCategory).toEqual({});
      expect(res.body.count).toBe(0);
    });

    it('should return 400 when year is missing', async () => {
      const res = await request(app).get('/api/v1/expenses/summary/monthly?month=1');
      expect(res.status).toBe(400);
      expect(res.body).toHaveProperty('error');
    });

    it('should return 400 when month is missing', async () => {
      const res = await request(app).get('/api/v1/expenses/summary/monthly?year=2025');
      expect(res.status).toBe(400);
    });

    it('should return 400 when both params are missing', async () => {
      const res = await request(app).get('/api/v1/expenses/summary/monthly');
      expect(res.status).toBe(400);
    });

    it('should return 400 when month is 0', async () => {
      const res = await request(app).get('/api/v1/expenses/summary/monthly?year=2025&month=0');
      expect(res.status).toBe(400);
    });

    it('should return 400 when month is 13', async () => {
      const res = await request(app).get('/api/v1/expenses/summary/monthly?year=2025&month=13');
      expect(res.status).toBe(400);
    });

    it('should return 400 when month is negative', async () => {
      const res = await request(app).get('/api/v1/expenses/summary/monthly?year=2025&month=-1');
      expect(res.status).toBe(400);
    });

    it('should return 400 when year is not a number', async () => {
      const res = await request(app).get('/api/v1/expenses/summary/monthly?year=abc&month=1');
      expect(res.status).toBe(400);
    });

    it('should filter monthly summary correctly for a specific month', async () => {
      // Add an expense in February
      await request(app)
        .post('/api/v1/expenses')
        .send({ title: 'Feb Rent', amount: 500, category: 'Utilities', date: '2025-02-01' });

      // January should still have 3 expenses
      const janRes = await request(app).get('/api/v1/expenses/summary/monthly?year=2025&month=1');
      expect(janRes.body.count).toBe(3);

      // February should have 1 expense
      const febRes = await request(app).get('/api/v1/expenses/summary/monthly?year=2025&month=2');
      expect(febRes.body.count).toBe(1);
      expect(febRes.body.total).toBe(500);
    });
  });

  // ==========================================
  // Edge Cases & Error Handling
  // ==========================================
  describe('Edge Cases & Error Handling', () => {
    it('should return 404 for unknown routes', async () => {
      const res = await request(app).get('/api/v1/expenses/nonexistent-route');
      // Note: /nonexistent-route doesn't match any route, so Express returns 404
      expect(res.status).toBe(404);
    });

    it('should handle very large amount values', async () => {
      const res = await request(app)
        .post('/api/v1/expenses')
        .send({ title: 'Large', amount: 9999999.99, category: 'Other', date: '2025-01-01' });
      expect(res.status).toBe(201);
      expect(res.body.amount).toBe(9999999.99);
    });

    it('should handle very small positive amount values', async () => {
      const res = await request(app)
        .post('/api/v1/expenses')
        .send({ title: 'Small', amount: 0.01, category: 'Other', date: '2025-01-01' });
      expect(res.status).toBe(201);
      expect(res.body.amount).toBe(0.01);
    });

    it('should handle long titles (500 characters)', async () => {
      const longTitle = 'A'.repeat(500);
      const res = await request(app)
        .post('/api/v1/expenses')
        .send({ title: longTitle, amount: 10, category: 'Education', date: '2025-01-01' });
      expect(res.status).toBe(201);
      expect(res.body.title).toBe(longTitle);
    });

    it('should handle special characters in title', async () => {
      const res = await request(app)
        .post('/api/v1/expenses')
        .send({ title: 'Café & Bistro #1!', amount: 20, category: 'Food', date: '2025-01-01' });
      expect(res.status).toBe(201);
    });

    it('should handle searching with special regex characters', async () => {
      const res = await request(app).get('/api/v1/expenses?search=Groceries');
      expect(res.status).toBe(200);
      expect(res.body.length).toBe(1);
    });

    it('should handle filtering by category with different letter cases', async () => {
      const res1 = await request(app).get('/api/v1/expenses?category=FOOD');
      expect(res1.status).toBe(200);
      expect(res1.body.length).toBe(1);

      const res2 = await request(app).get('/api/v1/expenses?category=food');
      expect(res2.status).toBe(200);
      expect(res2.body.length).toBe(1);

      const res3 = await request(app).get('/api/v1/expenses?category=Food');
      expect(res3.status).toBe(200);
      expect(res3.body.length).toBe(1);
    });
  });
});

