const { EXPENSE_CATEGORIES, HTTP_STATUS } = require('../config/constants');

function validateExpense(req, res, next) {
  const { title, amount, category, date } = req.body;

  const errors = [];

  if (!title || typeof title !== 'string') {
    errors.push('Title is required and must be a string');
  }

  if (amount === undefined || typeof amount !== 'number' || amount <= 0) {
    errors.push('Amount is required and must be a positive number');
  }

  if (!category || !EXPENSE_CATEGORIES.includes(category)) {
    errors.push(`Category is required and must be one of: ${EXPENSE_CATEGORIES.join(', ')}`);
  }

  if (!date) {
    errors.push('Date is required and must be a valid date string (YYYY-MM-DD)');
  } else {
    const parsed = new Date(date);
    if (isNaN(parsed.getTime())) {
      errors.push('Date must be a valid date string (YYYY-MM-DD)');
    }
  }

  if (errors.length > 0) {
    return res.status(HTTP_STATUS.BAD_REQUEST).json({ errors });
  }

  next();
}

module.exports = validateExpense;
