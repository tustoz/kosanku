const router = require('express').Router();
const NotificationController = require('../controllers/notification.controller');
const authenticateToken = require('../middlewares/authenticateToken');
const checkPermission = require('../middlewares/checkPermission');

router.use(authenticateToken);

router.get('/', checkPermission('notification:read_own'), NotificationController.list);
router.patch('/:id/read', checkPermission('notification:mark_read'), NotificationController.markRead);
router.patch('/read-all', checkPermission('notification:mark_read'), NotificationController.markAllRead);
router.post('/broadcast', checkPermission('notification:broadcast:send'), NotificationController.sendBroadcast);
router.get('/broadcasts', checkPermission('notification:broadcast:send'), NotificationController.listBroadcasts);

module.exports = router;
