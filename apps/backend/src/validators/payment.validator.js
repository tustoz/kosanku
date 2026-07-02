const Joi = require('joi');

const generateInvoiceSchema = Joi.object({
  tenant_id: Joi.string().required(),
  room_id: Joi.string().required(),
  property_id: Joi.string().required(),
  period_start: Joi.date().required(),
  period_end: Joi.date().required(),
  due_date: Joi.date().required(),
  amount: Joi.number().min(0).required(),
  notes: Joi.string().allow('', null).optional(),
});

const initiateQrisSchema = Joi.object({
  invoice_id: Joi.string().required(),
});

const manualConfirmSchema = Joi.object({
  invoice_id: Joi.string().required(),
  method: Joi.string().valid('cash', 'transfer').required(),
  notes: Joi.string().allow('', null).optional(),
});

const depositSchema = Joi.object({
  amount: Joi.number().min(0).required(),
  payment_method: Joi.string().valid('qris', 'cash', 'transfer').required(),
  paid_at: Joi.date().optional().default(Date.now),
});

const returnDepositSchema = Joi.object({
  returned_amount: Joi.number().min(0).required(),
  return_notes: Joi.string().allow('', null).optional(),
});

module.exports = {
  generateInvoiceSchema,
  initiateQrisSchema,
  manualConfirmSchema,
  depositSchema,
  returnDepositSchema,
};
