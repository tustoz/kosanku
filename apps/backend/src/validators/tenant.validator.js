const Joi = require('joi');

const createTenantSchema = Joi.object({
  property_id: Joi.string().required(),
  room_id: Joi.string().required(),
  full_name: Joi.string().min(2).max(100).required(),
  nik: Joi.string().length(16).required().messages({
    'string.length': 'NIK harus terdiri dari 16 digit.',
  }),
  address_ktp: Joi.string().required(),
  phone: Joi.string().required(),
  email: Joi.string().email().allow('', null).optional(),
  emergency_contact_name: Joi.string().required(),
  emergency_contact_relation: Joi.string().required(),
  emergency_contact_phone: Joi.string().required(),
  checkin_date: Joi.date().required(),
  deposit_amount: Joi.number().min(0).optional(),
  deposit_payment_method: Joi.string().valid('qris', 'cash', 'transfer').optional(),
});

const updateTenantSchema = Joi.object({
  full_name: Joi.string().min(2).max(100).optional(),
  phone: Joi.string().optional(),
  email: Joi.string().email().allow('', null).optional(),
  emergency_contact_name: Joi.string().optional(),
  emergency_contact_relation: Joi.string().optional(),
  emergency_contact_phone: Joi.string().optional(),
  address_ktp: Joi.string().optional(),
}).min(1);

const checkoutSchema = Joi.object({
  checkout_date: Joi.date().required(),
  settlement_status: Joi.string().valid('clear', 'pending', 'waived').required(),
  unsettled_invoice_ids: Joi.array().items(Joi.string()).optional(),
  deposit_returned: Joi.number().min(0).optional(),
  deposit_return_notes: Joi.string().allow('', null).optional(),
  notes: Joi.string().allow('', null).optional(),
});

const blacklistSchema = Joi.object({
  reason: Joi.string().min(5).required(),
  notes: Joi.string().allow('', null).optional(),
});

module.exports = { createTenantSchema, updateTenantSchema, checkoutSchema, blacklistSchema };
