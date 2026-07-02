const router = require('express').Router();
const UserController = require('../controllers/user.controller');
const authenticateToken = require('../middlewares/authenticateToken');
const checkPermission = require('../middlewares/checkPermission');
const validateRequest = require('../middlewares/validateRequest');
const { createOwnerSchema, createSecuritySchema, updateUserSchema, changePasswordSchema, changeLanguageSchema, assignPropertySchema } = require('../validators/user.validator');

router.use(authenticateToken);

// Self
router.get('/me', checkPermission('user:self:read'), UserController.getMe);
router.patch('/me', checkPermission('user:self:update'), validateRequest(updateUserSchema), UserController.updateMe);
router.patch('/me/password', checkPermission('user:self:change_password'), validateRequest(changePasswordSchema), UserController.changePassword);
router.patch('/me/language', checkPermission('user:self:change_language'), validateRequest(changeLanguageSchema), UserController.changeLanguage);
router.patch('/me/fcm-token', UserController.updateFcmToken);

// Owners (SA only)
router.get('/owners', checkPermission('user:owner:read'), UserController.listOwners);
router.post('/owners', checkPermission('user:owner:create'), validateRequest(createOwnerSchema), UserController.createOwner);
router.get('/owners/:id', checkPermission('user:owner:read'), UserController.getUser);
router.patch('/owners/:id', checkPermission('user:owner:update'), validateRequest(updateUserSchema), UserController.updateUser);
router.delete('/owners/:id', checkPermission('user:owner:delete'), UserController.deleteUser);
router.patch('/owners/:id/suspend', checkPermission('user:owner:suspend'), UserController.suspendUser);

// Securities
router.get('/securities', checkPermission('user:security:read'), UserController.listSecurities);
router.post('/securities', checkPermission('user:security:create'), validateRequest(createSecuritySchema), UserController.createSecurity);
router.get('/securities/:id', checkPermission('user:security:read'), UserController.getUser);
router.patch('/securities/:id', checkPermission('user:security:update'), validateRequest(updateUserSchema), UserController.updateUser);
router.delete('/securities/:id', checkPermission('user:security:delete'), UserController.deleteUser);
router.patch('/securities/:id/assign', checkPermission('user:security:assign_property'), validateRequest(assignPropertySchema), UserController.assignProperty);

module.exports = router;
