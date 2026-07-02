const router = require('express').Router();
const ExpenseController = require('../controllers/expense.controller');
const authenticateToken = require('../middlewares/authenticateToken');
const checkPermission = require('../middlewares/checkPermission');
const validateRequest = require('../middlewares/validateRequest');
const { createExpenseCategorySchema, createExpenseSchema, updateExpenseSchema } = require('../validators/expense.validator');

router.use(authenticateToken);

router.get('/expense-categories', checkPermission('expense:read_own'), ExpenseController.listCategories);
router.post('/expense-categories', checkPermission('expense:category:manage'), validateRequest(createExpenseCategorySchema), ExpenseController.createCategory);
router.patch('/expense-categories/:id', checkPermission('expense:category:manage'), ExpenseController.updateCategory);
router.delete('/expense-categories/:id', checkPermission('expense:category:manage'), ExpenseController.deleteCategory);

router.get('/expenses', checkPermission('expense:read_own'), ExpenseController.listExpenses);
router.post('/expenses', checkPermission('expense:create'), validateRequest(createExpenseSchema), ExpenseController.createExpense);
router.get('/expenses/:id', checkPermission('expense:read_own'), ExpenseController.getExpense);
router.patch('/expenses/:id', checkPermission('expense:update_own'), validateRequest(updateExpenseSchema), ExpenseController.updateExpense);
router.delete('/expenses/:id', checkPermission('expense:delete_own'), ExpenseController.deleteExpense);

module.exports = router;
