const router = require('express').Router();
const ReviewController = require('../controllers/review.controller');
const authenticateToken = require('../middlewares/authenticateToken');
const checkPermission = require('../middlewares/checkPermission');

router.use(authenticateToken);

router.get('/', checkPermission('review:read'), ReviewController.list);
router.post('/', checkPermission('review:create'), ReviewController.create);
router.delete('/:id', checkPermission('review:delete'), ReviewController.remove);
router.patch('/:id/visibility', checkPermission('review:delete'), ReviewController.toggleVisibility);

module.exports = router;
