const router = require('express').Router();
const PermissionController = require('../controllers/permission.controller');
const authenticateToken = require('../middlewares/authenticateToken');
const checkPermission = require('../middlewares/checkPermission');

router.use(authenticateToken, checkPermission('auth:permission:manage'));

router.get('/', PermissionController.listAll);
router.get('/users/:id', PermissionController.getUserPermissions);
router.put('/users/:id', PermissionController.setPermissions);
router.patch('/users/:id/grant', PermissionController.grantPermissions);
router.patch('/users/:id/revoke', PermissionController.revokePermissions);

module.exports = router;
