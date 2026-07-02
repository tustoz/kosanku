const Joi = require('joi');

const createExpenseCategorySchema = Joi.object({
  name: Joi.string().min(2).max(100).required(),
  property_id: Joi.string().allow(null, '').optional(),
  description: Joi.string().allow('', null).optional(),
});

const createExpenseSchema = Joi.object({
  property_id: Joi.string().required(),
  category_id: Joi.string().required(),
  amount: Joi.number().min(0).required(),
  description: Joi.string().required(),
  expense_date: Joi.date().required(),
});

const updateExpenseSchema = Joi.object({
  category_id: Joi.string().optional(),
  amount: Joi.number().min(0).optional(),
  description: Joi.string().optional(),
  expense_date: Joi.date().optional(),
}).min(1);

module.exports = { createExpenseCategorySchema, createExpenseSchema, updateExpenseSchema };
