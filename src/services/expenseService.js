const ExpenseModel = require('../models/expenseModel');
const { calculateTotal, calculateByCategory } = require('../utils/calculateTotals');

class ExpenseService {
  static getAll(filters = {}) {
    let expenses = ExpenseModel.findAll();

    // Filter by category
    if (filters.category) {
      expenses = ExpenseModel.findByCategory(filters.category);
    }

    // Search by keyword
    if (filters.search) {
      expenses = ExpenseModel.search(filters.search);
    }

    return expenses;
  }

  static create(data) {
    return ExpenseModel.create(data);
  }

  static delete(id) {
    const deleted = ExpenseModel.delete(id);
    if (!deleted) {
      const error = new Error('Expense not found');
      error.statusCode = 404;
      throw error;
    }
    return { message: 'Expense deleted successfully' };
  }

  static getSummary() {
    const expenses = ExpenseModel.findAll();
    return {
      total: calculateTotal(expenses),
      byCategory: calculateByCategory(expenses),
      count: expenses.length,
    };
  }

  static getMonthlySummary(year, month) {
    const expenses = ExpenseModel.getMonthlySummary(year, month);
    return {
      total: calculateTotal(expenses),
      byCategory: calculateByCategory(expenses),
      count: expenses.length,
      month,
      year,
    };
  }
}

module.exports = ExpenseService;
