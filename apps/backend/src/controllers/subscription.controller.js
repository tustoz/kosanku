const SubscriptionService = require('../services/subscription.service');
const { success, paginated, error } = require('../utils/apiResponse');
const getPagination = require('../utils/paginationHelper');

const listPlans = async (req, res, next) => {
  try {
    const plans = await SubscriptionService.listPlans(req.query.all === 'true');
    return success(res, plans);
  } catch (err) { next(err); }
};

const createPlan = async (req, res, next) => {
  try {
    const plan = await SubscriptionService.createPlan(req.body);
    return success(res, plan, 201);
  } catch (err) { next(err); }
};

const updatePlan = async (req, res, next) => {
  try {
    const plan = await SubscriptionService.updatePlan(req.params.id, req.body);
    return success(res, plan);
  } catch (err) { next(err); }
};

const deletePlan = async (req, res, next) => {
  try {
    await SubscriptionService.deletePlan(req.params.id);
    return success(res, null, 200);
  } catch (err) {
    if (err.statusCode) return error(res, err.message, err.statusCode, err.code);
    next(err);
  }
};

const listSubscriptions = async (req, res, next) => {
  try {
    const pagination = getPagination(req.query);
    const { data, total } = await SubscriptionService.listSubscriptions(pagination);
    return paginated(res, data, pagination.page, pagination.limit, total);
  } catch (err) { next(err); }
};

const getMySubscription = async (req, res, next) => {
  try {
    const sub = await SubscriptionService.getOwnerSubscription(req.user.id);
    return success(res, sub);
  } catch (err) { next(err); }
};

const paySubscription = async (req, res, next) => {
  try {
    const result = await SubscriptionService.initiatePayment({ subscriptionInvoiceId: req.body.subscription_invoice_id, ownerId: req.user.id });
    return success(res, result);
  } catch (err) {
    if (err.statusCode) return error(res, err.message, err.statusCode, err.code);
    next(err);
  }
};

const subscribe = async (req, res, next) => {
  try {
    const result = await SubscriptionService.subscribeOwner({
      ownerId: req.user.id,
      planId: req.body.plan_id,
      billingCycle: req.body.billing_cycle,
    });
    return success(res, result, 201);
  } catch (err) {
    if (err.statusCode) return error(res, err.message, err.statusCode, err.code);
    next(err);
  }
};

const generateOwnerInvoice = async (req, res, next) => {
  try {
    const result = await SubscriptionService.generateInvoiceForOwner({
      ownerId: req.params.ownerId,
      planId: req.body.plan_id,
      billingCycle: req.body.billing_cycle,
    });
    return success(res, result, 201);
  } catch (err) {
    if (err.statusCode) return error(res, err.message, err.statusCode, err.code);
    next(err);
  }
};

const updateOwnerSubscription = async (req, res, next) => {
  try {
    const sub = await SubscriptionService.setOwnerSubscription({
      ownerId: req.params.ownerId,
      planId: req.body.plan_id,
      billingCycle: req.body.billing_cycle,
      status: req.body.status,
      currentPeriodEnd: req.body.current_period_end,
    });
    return success(res, sub, 200);
  } catch (err) {
    if (err.statusCode) return error(res, err.message, err.statusCode, err.code);
    next(err);
  }
};

const webhookSubscription = async (req, res, next) => {
  try {
    await SubscriptionService.handleWebhook(req.body);
    return res.status(200).json({ success: true });
  } catch (err) { next(err); }
};

const getOwnerSubscription = async (req, res, next) => {
  try {
    const sub = await SubscriptionService.getOwnerSubscription(req.params.ownerId);
    return success(res, sub);
  } catch (err) { next(err); }
};

const suspendOwner = async (req, res, next) => {
  try {
    await SubscriptionService.suspendOwner(req.params.ownerId, req.user.id);
    return success(res, null, 200);
  } catch (err) { next(err); }
};

const activateOwner = async (req, res, next) => {
  try {
    await SubscriptionService.activateOwner(req.params.ownerId);
    return success(res, null, 200);
  } catch (err) { next(err); }
};

module.exports = { listPlans, createPlan, updatePlan, deletePlan, listSubscriptions, getMySubscription, paySubscription, subscribe, generateOwnerInvoice, updateOwnerSubscription, webhookSubscription, getOwnerSubscription, suspendOwner, activateOwner };
