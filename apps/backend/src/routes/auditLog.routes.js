const router = require('express').Router();
const AuditLogController = require('../controllers/auditLog.controller');
const authenticateToken = require('../middlewares/authenticateToken');
const checkPermission = require('../middlewares/checkPermission');

router.use(authenticateToken, checkPermission('auth:permission:manage'));

router.get('/', AuditLogController.list);
router.get('/:id', AuditLogController.getById);

module.exports = router;
