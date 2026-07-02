const router = require('express').Router();
const PackageController = require('../controllers/package.controller');
const authenticateToken = require('../middlewares/authenticateToken');
const checkPermission = require('../middlewares/checkPermission');
const { upload, handleMulterError } = require('../middlewares/uploadMiddleware');

router.use(authenticateToken);

router.get('/', checkPermission('package:read_own'), PackageController.list);
router.post('/', checkPermission('package:create'), upload.single('photo'), handleMulterError, PackageController.create);
router.get('/:id', checkPermission('package:read_own'), PackageController.getById);
router.patch('/:id', checkPermission('package:update'), PackageController.update);
router.patch('/:id/pickup', checkPermission('package:update'), PackageController.markPickedUp);

module.exports = router;
