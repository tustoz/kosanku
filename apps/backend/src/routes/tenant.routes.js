const router = require('express').Router();
const TenantController = require('../controllers/tenant.controller');
const authenticateToken = require('../middlewares/authenticateToken');
const checkPermission = require('../middlewares/checkPermission');
const validateRequest = require('../middlewares/validateRequest');
const { upload, handleMulterError } = require('../middlewares/uploadMiddleware');
const { createTenantSchema, updateTenantSchema, checkoutSchema, blacklistSchema } = require('../validators/tenant.validator');

router.use(authenticateToken);

router.get('/', checkPermission('tenant:read_own'), TenantController.list);
router.post('/', checkPermission('tenant:create'), validateRequest(createTenantSchema), TenantController.create);
router.get('/:id', checkPermission('tenant:read_own'), TenantController.getById);
router.patch('/:id', checkPermission('tenant:update_own'), validateRequest(updateTenantSchema), TenantController.update);
router.delete('/:id', checkPermission('tenant:delete_own'), TenantController.remove);
router.post('/:id/checkout', checkPermission('tenant:checkout'), validateRequest(checkoutSchema), TenantController.checkout);
router.post('/:id/blacklist', checkPermission('tenant:blacklist:manage'), validateRequest(blacklistSchema), TenantController.addBlacklist);
router.delete('/:id/blacklist', checkPermission('tenant:blacklist:manage'), TenantController.removeBlacklist);

// Tenant documents (KTP / foto penghuni)
router.get('/:id/documents', checkPermission('tenant:read_own'), TenantController.getDocuments);
router.post('/:id/documents', checkPermission('tenant:photo:upload'), upload.single('document'), handleMulterError, TenantController.uploadDocument);
router.delete('/:id/documents/:docId', checkPermission('tenant:photo:upload'), TenantController.deleteDocument);

module.exports = router;
