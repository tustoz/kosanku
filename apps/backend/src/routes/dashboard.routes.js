const router = require('express').Router();
const DashboardController = require('../controllers/dashboard.controller');
const authenticateToken = require('../middlewares/authenticateToken');
const checkPermission = require('../middlewares/checkPermission');

router.use(authenticateToken);

router.get('/owner', checkPermission('property:read_own'), DashboardController.ownerDashboard);
router.get('/platform', checkPermission('report:platform:read'), DashboardController.platformDashboard);

module.exports = router;
