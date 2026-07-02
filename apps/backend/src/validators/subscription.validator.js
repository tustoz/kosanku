const Joi = require('joi');

const createPlanSchema = Joi.object({
  name: Joi.string().required(),
  description: Joi.string().allow('', null).optional(),
  base_price_monthly: Joi.number().min(0).required(),
  price_per_property: Joi.number().min(0).required(),
  price_per_room: Joi.number().min(0).required(),
  price_per_tenant: Joi.number().min(0).required(),
  base_property_quota: Joi.number().integer().min(1).optional(),
  base_room_quota: Joi.number().integer().min(1).optional(),
  base_tenant_quota: Joi.number().integer().min(1).optional(),
  yearly_discount_percent: Joi.number().min(0).max(100).optional(),
});

const updatePlanSchema = createPlanSchema.fork(
  ['name', 'base_price_monthly', 'price_per_property', 'price_per_room', 'price_per_tenant'],
  (field) => field.optional()
).min(1);

const paySubscriptionSchema = Joi.object({
  subscription_invoice_id: Joi.string().required(),
  billing_cycle: Joi.string().valid('monthly', 'yearly').optional(),
});

module.exports = { createPlanSchema, updatePlanSchema, paySubscriptionSchema };
