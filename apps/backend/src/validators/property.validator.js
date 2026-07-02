const Joi = require('joi');

const createPropertySchema = Joi.object({
  owner_id: Joi.string().optional(), // controller uses req.user.id as fallback for owners
  name: Joi.string().min(2).max(200).required(),
  address: Joi.object({
    street: Joi.string().allow('').optional(),
    city: Joi.string().allow('').optional(),
    province: Joi.string().allow('').optional(),
    postal_code: Joi.string().allow('').optional(),
    latitude: Joi.number().optional().allow(null),
    longitude: Joi.number().optional().allow(null),
  }).optional(),
  description: Joi.string().allow('', null).optional(),
  timezone: Joi.string().optional().default('Asia/Jakarta'),
  facilities: Joi.array().items(Joi.string()).optional(),
});

const updatePropertySchema = Joi.object({
  name: Joi.string().min(2).max(200).optional(),
  address: Joi.object({
    street: Joi.string().allow('').optional(),
    city: Joi.string().allow('').optional(),
    province: Joi.string().allow('').optional(),
    postal_code: Joi.string().allow('').optional(),
    latitude: Joi.number().optional().allow(null),
    longitude: Joi.number().optional().allow(null),
  }).optional(),
  description: Joi.string().allow('', null).optional(),
  facilities: Joi.array().items(Joi.string()).optional(),
  is_active: Joi.boolean().optional(),
}).min(1);

const updateSettingsSchema = Joi.object({
  feature_blacklist_enabled: Joi.boolean().optional(),
  feature_deposit_enabled: Joi.boolean().optional(),
  feature_review_enabled: Joi.boolean().optional(),
  feature_package_enabled: Joi.boolean().optional(),
  feature_visitor_log_enabled: Joi.boolean().optional(),
  photo_id_required: Joi.boolean().optional(),
  tenant_photo_required: Joi.boolean().optional(),
  invoice_reminder_days_before: Joi.number().min(1).max(30).optional(),
  whatsapp_notification_enabled: Joi.boolean().optional(),
  fcm_notification_enabled: Joi.boolean().optional(),
}).min(1);

module.exports = { createPropertySchema, updatePropertySchema, updateSettingsSchema };
