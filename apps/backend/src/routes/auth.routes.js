const router = require('express').Router();
const AuthController = require('../controllers/auth.controller');
const authenticateToken = require('../middlewares/authenticateToken');
const validateRequest = require('../middlewares/validateRequest');
const { loginLimiter, forgotPasswordLimiter } = require('../middlewares/rateLimiter');
const { loginSchema, refreshTokenSchema, forgotPasswordSchema, resetPasswordSchema } = require('../validators/auth.validator');

router.post('/login', loginLimiter, validateRequest(loginSchema), AuthController.login);
router.post('/logout', authenticateToken, AuthController.logout);
router.post('/refresh', validateRequest(refreshTokenSchema), AuthController.refresh);
router.post('/forgot-password', forgotPasswordLimiter, validateRequest(forgotPasswordSchema), AuthController.forgotPassword);
router.post('/reset-password', validateRequest(resetPasswordSchema), AuthController.resetPassword);
router.get('/me', authenticateToken, AuthController.me);

module.exports = router;
