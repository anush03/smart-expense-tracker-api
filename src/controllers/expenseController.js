const ExpenseService = require('../services/expenseService');
const { HTTP_STATUS } = require('../config/constants');

class ExpenseController {
  static getAll(req, res, next) {
    try {
      const { category, search } = req.query;
      const expenses = ExpenseService.getAll({ category, search });
      res.status(HTTP_STATUS.OK).json(expenses);
    } catch (err) {
      next(err);
    }
  }

  static create(req, res, next) {
    try {
      const expense = ExpenseService.create(req.body);
      res.status(HTTP_STATUS.CREATED).json(expense);
    } catch (err) {
      next(err);
    }
  }

  static delete(req, res, next) {
    try {
      const result = ExpenseService.delete(req.params.id);
      res.status(HTTP_STATUS.OK).json(result);
    } catch (err) {
      next(err);
    }
  }

  static getSummary(req, res, next) {
    try {
      const summary = ExpenseService.getSummary();
      res.status(HTTP_STATUS.OK).json(summary);
    } catch (err) {
      next(err);
    }
  }

  static getMonthlySummary(req, res, next) {
    try {
      const year = parseInt(req.query.year, 10);
      const month = parseInt(req.query.month, 10);

      if (!year || !month || month < 1 || month > 12) {
        return res.status(HTTP_STATUS.BAD_REQUEST).json({
          error: 'Year and month query parameters are required. Month must be between 1-12.',
        });
      }

      const summary = ExpenseService.getMonthlySummary(year, month);
      res.status(HTTP_STATUS.OK).json(summary);
    } catch (err) {
      next(err);
    }
  }
}

module.exports = ExpenseController;
