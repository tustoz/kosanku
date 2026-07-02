const router = require('express').Router();
const ReportController = require('../controllers/report.controller');
const authenticateToken = require('../middlewares/authenticateToken');
const checkPermission = require('../middlewares/checkPermission');

router.use(authenticateToken);

router.get('/financial', checkPermission('report:financial:read'), ReportController.financialReport);
router.get('/financial/export', checkPermission('report:financial:export'), ReportController.exportFinancial);
router.get('/occupancy', checkPermission('report:occupancy:read'), ReportController.occupancyReport);
router.get('/tenants', checkPermission('report:tenant:read'), ReportController.tenantReport);
router.get('/platform', checkPermission('report:platform:read'), ReportController.platformReport);

module.exports = router;
