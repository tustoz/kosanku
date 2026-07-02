const Expense = require('../models/Expense');
const ExpenseCategory = require('../models/ExpenseCategory');
const ImageKitService = require('./imagekit.service');

const createCategory = async ({ ownerId, name, propertyId, description }) =>
  ExpenseCategory.create({ owner_id: ownerId, name, property_id: propertyId || null, description });

const listCategories = async (ownerId) =>
  ExpenseCategory.find({ owner_id: ownerId, is_deleted: false }).sort({ name: 1 });

const updateCategory = async (id, ownerId, updates) =>
  ExpenseCategory.findOneAndUpdate({ _id: id, owner_id: ownerId }, updates, { new: true });

const deleteCategory = async (id, ownerId) =>
  ExpenseCategory.findOneAndUpdate({ _id: id, owner_id: ownerId }, { is_deleted: true, deleted_at: new Date() });

const create = async ({ ownerId, propertyId, categoryId, amount, description, expenseDate, createdBy }) =>
  Expense.create({
    owner_id: ownerId,
    property_id: propertyId,
    category_id: categoryId,
    amount,
    description,
    expense_date: expenseDate,
    created_by: createdBy,
  });

const list = async ({ ownerId, propertyId, categoryId, page, limit, skip, sort, startDate, endDate }) => {
  const query = { is_deleted: false };
  if (ownerId) query.owner_id = ownerId;
  if (propertyId) query.property_id = propertyId;
  if (categoryId) query.category_id = categoryId;
  if (startDate || endDate) {
    query.expense_date = {};
    if (startDate) query.expense_date.$gte = new Date(startDate);
    if (endDate) query.expense_date.$lte = new Date(endDate);
  }

  const [data, total] = await Promise.all([
    Expense.find(query).sort(sort).skip(skip).limit(limit).populate('category_id', 'name'),
    Expense.countDocuments(query),
  ]);
  return { data, total };
};

const findById = async (id) => Expense.findOne({ _id: id, is_deleted: false }).populate('category_id', 'name');

const update = async (id, ownerId, updates) =>
  Expense.findOneAndUpdate({ _id: id, owner_id: ownerId }, updates, { new: true });

const softDelete = async (id, ownerId) =>
  Expense.findOneAndUpdate({ _id: id, owner_id: ownerId }, { is_deleted: true, deleted_at: new Date() });

module.exports = { createCategory, listCategories, updateCategory, deleteCategory, create, list, findById, update, softDelete };
