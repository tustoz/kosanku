const router = require('express').Router();
const PropertyController = require('../controllers/property.controller');
const authenticateToken = require('../middlewares/authenticateToken');
const checkPermission = require('../middlewares/checkPermission');
const { upload, handleMulterError } = require('../middlewares/uploadMiddleware');
const validateRequest = require('../middlewares/validateRequest');
const { createPropertySchema, updatePropertySchema, updateSettingsSchema } = require('../validators/property.validator');

router.use(authenticateToken);

router.get('/', checkPermission('property:read_own'), PropertyController.list);
router.post('/', checkPermission('property:create'), validateRequest(createPropertySchema), PropertyController.create);
router.get('/:id', checkPermission('property:read_own'), PropertyController.getById);
router.patch('/:id', checkPermission('property:update_own'), validateRequest(updatePropertySchema), PropertyController.update);
router.delete('/:id', checkPermission('property:delete_own'), PropertyController.remove);

router.get('/:id/settings', checkPermission('property:read_own'), PropertyController.getSettings);
router.patch('/:id/settings', checkPermission('property:update_own'), validateRequest(updateSettingsSchema), PropertyController.updateSettings);

router.get('/:id/photos', checkPermission('property:read_own'), PropertyController.getPhotos);
router.post('/:id/photos', checkPermission('property:photo:upload'), upload.single('photo'), handleMulterError, PropertyController.uploadPhoto);
router.delete('/:id/photos/:photoId', checkPermission('property:photo:delete'), PropertyController.deletePhoto);
router.patch('/:id/facilities', checkPermission('property:facility:manage'), PropertyController.updateFacilities);

module.exports = router;
