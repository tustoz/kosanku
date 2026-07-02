const router = require('express').Router();
const VisitorController = require('../controllers/visitor.controller');
const authenticateToken = require('../middlewares/authenticateToken');
const checkPermission = require('../middlewares/checkPermission');

router.use(authenticateToken);

router.get('/', checkPermission('visitor:read_own'), VisitorController.list);
router.post('/', checkPermission('visitor:create'), VisitorController.create);
router.get('/:id', checkPermission('visitor:read_own'), VisitorController.getById);
router.patch('/:id/checkout', checkPermission('visitor:update'), VisitorController.checkout);
router.delete('/:id', checkPermission('visitor:delete'), VisitorController.remove);

module.exports = router;
