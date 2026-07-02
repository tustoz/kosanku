const router = require('express').Router();
const PaymentController = require('../controllers/payment.controller');
const authenticateToken = require('../middlewares/authenticateToken');
const checkPermission = require('../middlewares/checkPermission');

// Public webhook routes
router.post('/payments/qris/webhook', PaymentController.qrisWebhook);
router.post('/subscriptions/webhook', require('../controllers/subscription.controller').webhookSubscription);

// Protected routes
router.use(authenticateToken);

// Invoices
router.get('/invoices', checkPermission('payment:invoice:read_own'), PaymentController.listInvoices);
router.post('/invoices', checkPermission('payment:invoice:generate'), PaymentController.generateInvoice);
router.get('/invoices/:id', checkPermission('payment:invoice:read_own'), PaymentController.getInvoice);
router.patch('/invoices/:id/cancel', checkPermission('payment:invoice:generate'), PaymentController.cancelInvoice);
router.post('/invoices/:id/send-whatsapp', checkPermission('payment:invoice:read_own'), PaymentController.sendInvoiceWhatsApp);

// Payments
router.post('/payments/qris/initiate', checkPermission('payment:qris:pay'), PaymentController.initiateQris);
router.post('/payments/manual-confirm', checkPermission('payment:manual:confirm'), PaymentController.manualConfirm);

// Deposits
router.post('/tenants/:tenantId/deposit', checkPermission('payment:deposit:manage'), PaymentController.recordDeposit);
router.get('/tenants/:tenantId/deposit', checkPermission('payment:deposit:manage'), PaymentController.getDeposit);
router.patch('/tenants/:tenantId/deposit/return', checkPermission('payment:deposit:manage'), PaymentController.returnDeposit);

module.exports = router;
