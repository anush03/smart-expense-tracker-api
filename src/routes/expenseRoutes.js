const { Router } = require('express');
const ExpenseController = require('../controllers/expenseController');
const validateExpense = require('../middleware/validateExpense');

const router = Router();

router.get('/', ExpenseController.getAll);
router.get('/summary', ExpenseController.getSummary);
router.get('/summary/monthly', ExpenseController.getMonthlySummary);
router.post('/', validateExpense, ExpenseController.create);
router.delete('/:id', ExpenseController.delete);

module.exports = router;
