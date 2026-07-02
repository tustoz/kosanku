const Joi = require('joi');

const createRoomSchema = Joi.object({
  room_number: Joi.string().required(),
  floor: Joi.string().allow('', null).optional(),
  capacity: Joi.number().integer().min(1).required(),
  price: Joi.number().min(0).required(),
  price_sharing: Joi.number().min(0).allow(null).optional(),
  payment_scheme: Joi.string().valid('daily', 'weekly', 'monthly', 'yearly').required(),
  facilities: Joi.array().items(Joi.string()).optional(),
  description: Joi.string().allow('', null).optional(),
  is_sharing: Joi.boolean().optional(),
});

const updateRoomSchema = Joi.object({
  room_number: Joi.string().optional(),
  floor: Joi.string().allow('', null).optional(),
  capacity: Joi.number().integer().min(1).optional(),
  price: Joi.number().min(0).optional(),
  price_sharing: Joi.number().min(0).allow(null).optional(),
  payment_scheme: Joi.string().valid('daily', 'weekly', 'monthly', 'yearly').optional(),
  facilities: Joi.array().items(Joi.string()).optional(),
  description: Joi.string().allow('', null).optional(),
  is_active: Joi.boolean().optional(),
  status: Joi.string().valid('available', 'occupied', 'full', 'maintenance').optional(),
}).min(1);

module.exports = { createRoomSchema, updateRoomSchema };
