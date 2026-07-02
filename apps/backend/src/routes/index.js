const router = require('express').Router();

router.use('/auth', require('./auth.routes'));
router.use('/users', require('./user.routes'));
router.use('/permissions', require('./permission.routes'));
router.use('/properties', require('./property.routes'));
router.use('/properties/:propertyId/rooms', require('./room.routes'));
router.use('/tenants', require('./tenant.routes'));
router.use('/', require('./payment.routes'));
router.use('/', require('./expense.routes'));
router.use('/', require('./subscription.routes'));
router.use('/notifications', require('./notification.routes'));
router.use('/packages', require('./package.routes'));
router.use('/visitors', require('./visitor.routes'));
router.use('/reports', require('./report.routes'));
router.use('/reviews', require('./review.routes'));
router.use('/blacklists', require('./blacklist.routes'));
router.use('/dashboard', require('./dashboard.routes'));
router.use('/audit-logs', require('./auditLog.routes'));

module.exports = router;
