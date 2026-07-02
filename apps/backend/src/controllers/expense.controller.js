const ExpenseService = require('../services/expense.service');
const { success, paginated } = require('../utils/apiResponse');
const getPagination = require('../utils/paginationHelper');

const listCategories = async (req, res, next) => {
  try {
    const categories = await ExpenseService.listCategories(req.user.id);
    return success(res, categories);
  } catch (err) { next(err); }
};

const createCategory = async (req, res, next) => {
  try {
    const category = await ExpenseService.createCategory({ ownerId: req.user.id, ...req.body });
    return success(res, category, 201);
  } catch (err) { next(err); }
};

const updateCategory = async (req, res, next) => {
  try {
    const category = await ExpenseService.updateCategory(req.params.id, req.user.id, req.body);
    return success(res, category);
  } catch (err) { next(err); }
};

const deleteCategory = async (req, res, next) => {
  try {
    await ExpenseService.deleteCategory(req.params.id, req.user.id);
    return success(res, null, 204);
  } catch (err) { next(err); }
};

const listExpenses = async (req, res, next) => {
  try {
    const pagination = getPagination(req.query);
    const ownerId = req.user.role === 'owner' ? req.user.id : undefined;
    const { data, total } = await ExpenseService.list({ ownerId, propertyId: req.query.property_id, categoryId: req.query.category_id, ...pagination, startDate: req.query.start_date, endDate: req.query.end_date });
    return paginated(res, data, pagination.page, pagination.limit, total);
  } catch (err) { next(err); }
};

const createExpense = async (req, res, next) => {
  try {
    const expense = await ExpenseService.create({ ownerId: req.user.id, ...req.body, expenseDate: req.body.expense_date, categoryId: req.body.category_id, propertyId: req.body.property_id, createdBy: req.user.id });
    return success(res, expense, 201);
  } catch (err) { next(err); }
};

const getExpense = async (req, res, next) => {
  try {
    const expense = await ExpenseService.findById(req.params.id);
    return success(res, expense);
  } catch (err) { next(err); }
};

const updateExpense = async (req, res, next) => {
  try {
    const expense = await ExpenseService.update(req.params.id, req.user.id, req.body);
    return success(res, expense);
  } catch (err) { next(err); }
};

const deleteExpense = async (req, res, next) => {
  try {
    await ExpenseService.softDelete(req.params.id, req.user.id);
    return success(res, null, 204);
  } catch (err) { next(err); }
};

module.exports = { listCategories, createCategory, updateCategory, deleteCategory, listExpenses, createExpense, getExpense, updateExpense, deleteExpense };
