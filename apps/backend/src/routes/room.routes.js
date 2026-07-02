const router = require('express').Router({ mergeParams: true });
const RoomController = require('../controllers/room.controller');
const authenticateToken = require('../middlewares/authenticateToken');
const checkPermission = require('../middlewares/checkPermission');
const { upload, handleMulterError } = require('../middlewares/uploadMiddleware');
const validateRequest = require('../middlewares/validateRequest');
const { createRoomSchema, updateRoomSchema } = require('../validators/room.validator');

router.use(authenticateToken);

router.get('/', checkPermission('room:read_own'), RoomController.list);
router.post('/', checkPermission('room:create'), validateRequest(createRoomSchema), RoomController.create);
router.get('/:id', checkPermission('room:read_own'), RoomController.getById);
router.patch('/:id', checkPermission('room:update_own'), validateRequest(updateRoomSchema), RoomController.update);
router.delete('/:id', checkPermission('room:delete_own'), RoomController.remove);

router.get('/:id/photos', checkPermission('room:read_own'), RoomController.getPhotos);
router.post('/:id/photos', checkPermission('room:photo:upload'), upload.single('photo'), handleMulterError, RoomController.uploadPhoto);
router.delete('/:id/photos/:photoId', checkPermission('room:photo:delete'), RoomController.deletePhoto);

module.exports = router;
