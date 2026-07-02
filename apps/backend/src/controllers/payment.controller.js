const InvoiceService = require('../services/invoice.service');
const PaymentService = require('../services/payment.service');
const DepositService = require('../models/Deposit');
const { success, error, paginated } = require('../utils/apiResponse');
const getPagination = require('../utils/paginationHelper');

const listInvoices = async (req, res, next) => {
  try {
    const pagination = getPagination(req.query);
    const ownerId = req.user.role === 'owner' ? req.user.id : undefined;
    const tenantId = req.user.role === 'tenant' ? req.user.id : req.query.tenant_id;
    const { data, total } = await InvoiceService.list({ ownerId, propertyId: req.query.property_id, tenantId, status: req.query.status, ...pagination });
    return paginated(res, data, pagination.page, pagination.limit, total);
  } catch (err) { next(err); }
};

const generateInvoice = async (req, res, next) => {
  try {
    const { generateInvoiceNumber } = require('../utils/generateInvoiceNumber');
    const Invoice = require('../models/Invoice');
    const invoiceNumber = await generateInvoiceNumber();
    const invoice = await Invoice.create({ invoice_number: invoiceNumber, owner_id: req.user.id, ...req.body, status: 'sent' });
    return success(res, invoice, 201);
  } catch (err) { next(err); }
};

const getInvoice = async (req, res, next) => {
  try {
    const invoice = await InvoiceService.findById(req.params.id);
    if (!invoice) return error(res, 'Invoice tidak ditemukan.', 404, 'NOT_FOUND');
    return success(res, invoice);
  } catch (err) { next(err); }
};

const cancelInvoice = async (req, res, next) => {
  try {
    const invoice = await InvoiceService.cancel(req.params.id);
    return success(res, invoice);
  } catch (err) { next(err); }
};

const initiateQris = async (req, res, next) => {
  try {
    const result = await PaymentService.initiateQris({ invoiceId: req.body.invoice_id, requestingUserId: req.user.id });
    return success(res, result);
  } catch (err) {
    if (err.statusCode) return error(res, err.message, err.statusCode, err.code);
    next(err);
  }
};

const qrisWebhook = async (req, res, next) => {
  try {
    await PaymentService.handleWebhook(req.body);
    return res.status(200).json({ success: true });
  } catch (err) { next(err); }
};

const manualConfirm = async (req, res, next) => {
  try {
    const payment = await PaymentService.manualConfirm({
      invoiceId: req.body.invoice_id,
      method: req.body.method,
      notes: req.body.notes,
      confirmedBy: req.user.id,
      req,
    });
    return success(res, payment);
  } catch (err) {
    if (err.statusCode) return error(res, err.message, err.statusCode, err.code);
    next(err);
  }
};

const recordDeposit = async (req, res, next) => {
  try {
    const Deposit = require('../models/Deposit');
    const Tenant = require('../models/Tenant');
    const tenant = await Tenant.findById(req.params.tenantId);
    if (!tenant) return error(res, 'Penghuni tidak ditemukan.', 404, 'NOT_FOUND');
    const deposit = await Deposit.create({
      tenant_id: req.params.tenantId,
      property_id: tenant.property_id,
      room_id: tenant.room_id,
      ...req.body,
      processed_by: req.user.id,
    });
    return success(res, deposit, 201);
  } catch (err) { next(err); }
};

const getDeposit = async (req, res, next) => {
  try {
    const Deposit = require('../models/Deposit');
    const deposit = await Deposit.findOne({ tenant_id: req.params.tenantId });
    return success(res, deposit);
  } catch (err) { next(err); }
};

const returnDeposit = async (req, res, next) => {
  try {
    const Deposit = require('../models/Deposit');
    const deposit = await Deposit.findOneAndUpdate(
      { tenant_id: req.params.tenantId, status: 'held' },
      { status: 'returned', returned_amount: req.body.returned_amount, return_notes: req.body.return_notes, returned_at: new Date(), processed_by: req.user.id },
      { new: true }
    );
    return success(res, deposit);
  } catch (err) { next(err); }
};

const sendInvoiceWhatsApp = async (req, res, next) => {
  try {
    const result = await PaymentService.sendInvoiceWhatsApp(req.params.id);
    if (!result.success) return error(res, `Gagal mengirim WhatsApp: ${result.error}`, 500, 'WA_ERROR');
    return success(res, { sid: result.sid });
  } catch (err) { next(err); }
};

module.exports = { listInvoices, generateInvoice, getInvoice, cancelInvoice, initiateQris, qrisWebhook, manualConfirm, sendInvoiceWhatsApp, recordDeposit, getDeposit, returnDeposit };
