const router = require('express').Router();
const BlacklistController = require('../controllers/blacklist.controller');
const authenticateToken = require('../middlewares/authenticateToken');
const checkPermission = require('../middlewares/checkPermission');

router.use(authenticateToken, checkPermission('tenant:blacklist:manage'));

router.get('/', BlacklistController.list);
router.delete('/:id', BlacklistController.remove);

module.exports = router;
