const router = require('express').Router();
const SubscriptionController = require('../controllers/subscription.controller');
const authenticateToken = require('../middlewares/authenticateToken');
const checkPermission = require('../middlewares/checkPermission');

router.use(authenticateToken);

router.get('/subscription-plans', SubscriptionController.listPlans);
router.post('/subscription-plans', checkPermission('subscription:plan:manage'), SubscriptionController.createPlan);
router.patch('/subscription-plans/:id', checkPermission('subscription:plan:manage'), SubscriptionController.updatePlan);
router.delete('/subscription-plans/:id', checkPermission('subscription:plan:manage'), SubscriptionController.deletePlan);

router.get('/subscriptions', checkPermission('subscription:billing:read'), SubscriptionController.listSubscriptions);
router.get('/subscriptions/me', checkPermission('subscription:billing:read_own'), SubscriptionController.getMySubscription);
router.post('/subscriptions/me/subscribe', checkPermission('subscription:billing:pay'), SubscriptionController.subscribe);
router.post('/subscriptions/me/pay', checkPermission('subscription:billing:pay'), SubscriptionController.paySubscription);
router.get('/subscriptions/:ownerId', checkPermission('subscription:billing:read'), SubscriptionController.getOwnerSubscription);
router.post('/subscriptions/:ownerId/invoice', checkPermission('subscription:invoice:generate'), SubscriptionController.generateOwnerInvoice);
router.patch('/subscriptions/:ownerId', checkPermission('subscription:owner:manage'), SubscriptionController.updateOwnerSubscription);
router.patch('/subscriptions/:ownerId/suspend', checkPermission('subscription:owner:suspend'), SubscriptionController.suspendOwner);
router.patch('/subscriptions/:ownerId/activate', checkPermission('subscription:owner:activate'), SubscriptionController.activateOwner);

module.exports = router;
