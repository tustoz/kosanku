const Joi = require('joi');

const loginSchema = Joi.object({
  email: Joi.string().email().lowercase().required().messages({
    'string.email': 'Format email tidak valid.',
    'any.required': 'Email wajib diisi.',
  }),
  password: Joi.string().min(6).required().messages({
    'any.required': 'Password wajib diisi.',
  }),
  device_info: Joi.string().allow('').optional(),
});

const refreshTokenSchema = Joi.object({
  refresh_token: Joi.string().required().messages({
    'any.required': 'Refresh token wajib diisi.',
  }),
});

const forgotPasswordSchema = Joi.object({
  email: Joi.string().email().lowercase().required(),
});

const resetPasswordSchema = Joi.object({
  token: Joi.string().required(),
  password: Joi.string()
    .min(8)
    .pattern(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
    .required()
    .messages({
      'string.min': 'Password minimal 8 karakter.',
      'string.pattern.base': 'Password harus mengandung huruf besar, huruf kecil, dan angka.',
    }),
});

module.exports = { loginSchema, refreshTokenSchema, forgotPasswordSchema, resetPasswordSchema };
