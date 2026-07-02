const rateLimit = require('express-rate-limit');
const { error } = require('../utils/apiResponse');

const rateLimitResponse = (req, res) => {
  return error(res, 'Terlalu banyak permintaan. Coba lagi nanti.', 429, 'RATE_LIMIT');
};

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  handler: rateLimitResponse,
  standardHeaders: true,
  legacyHeaders: false,
});

const forgotPasswordLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 3,
  keyGenerator: (req) => req.body.email || req.ip,
  handler: rateLimitResponse,
  standardHeaders: true,
  legacyHeaders: false,
});

const generalLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 100,
  handler: rateLimitResponse,
  standardHeaders: true,
  legacyHeaders: false,
});

module.exports = { loginLimiter, forgotPasswordLimiter, generalLimiter };
