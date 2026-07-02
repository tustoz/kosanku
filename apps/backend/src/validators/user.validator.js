const Joi = require('joi');

const createOwnerSchema = Joi.object({
  full_name: Joi.string().min(2).max(100).required(),
  email: Joi.string().email().lowercase().required(),
  phone: Joi.string().pattern(/^(\+62|62|0)8\d{8,11}$/).optional().messages({
    'string.pattern.base': 'Format nomor HP tidak valid.',
  }),
});

const createSecuritySchema = Joi.object({
  full_name: Joi.string().min(2).max(100).required(),
  email: Joi.string().email().lowercase().required(),
  phone: Joi.string().optional(),
  property_ids: Joi.array().items(Joi.string()).optional(),
});

const updateUserSchema = Joi.object({
  full_name: Joi.string().min(2).max(100).optional(),
  phone: Joi.string().optional().allow(''),
}).min(1);

const changePasswordSchema = Joi.object({
  current_password: Joi.string().required(),
  new_password: Joi.string()
    .min(8)
    .pattern(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
    .required()
    .messages({
      'string.min': 'Password baru minimal 8 karakter.',
      'string.pattern.base': 'Password baru harus mengandung huruf besar, huruf kecil, dan angka.',
    }),
});

const changeLanguageSchema = Joi.object({
  language_preference: Joi.string().valid('id', 'en').required(),
});

const assignPropertySchema = Joi.object({
  property_ids: Joi.array().items(Joi.string().required()).min(1).required(),
});

module.exports = {
  createOwnerSchema,
  createSecuritySchema,
  updateUserSchema,
  changePasswordSchema,
  changeLanguageSchema,
  assignPropertySchema,
};
