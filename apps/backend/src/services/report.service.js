const Invoice = require('../models/Invoice');
const Payment = require('../models/Payment');
const Expense = require('../models/Expense');
const Tenant = require('../models/Tenant');
const Room = require('../models/Room');
const Property = require('../models/Property');
const User = require('../models/User');
const OwnerSubscription = require('../models/OwnerSubscription');

const getFinancialReport = async ({ ownerId, propertyId, startDate, endDate }) => {
  const paymentQuery = { owner_id: ownerId, status: 'success' };
  const expenseQuery = { owner_id: ownerId, is_deleted: false };
  if (propertyId) { paymentQuery.property_id = propertyId; expenseQuery.property_id = propertyId; }
  if (startDate || endDate) {
    const dateRange = {};
    if (startDate) dateRange.$gte = new Date(startDate);
    if (endDate) dateRange.$lte = new Date(endDate);
    paymentQuery.created_at = dateRange;
    expenseQuery.expense_date = dateRange;
  }

  const [payments, expenses] = await Promise.all([
    Payment.find(paymentQuery).populate('invoice_id', 'invoice_number period_start period_end'),
    Expense.find(expenseQuery).populate('category_id', 'name'),
  ]);

  const totalIncome = payments.reduce((sum, p) => sum + p.amount, 0);
  const totalExpense = expenses.reduce((sum, e) => sum + e.amount, 0);

  return { payments, expenses, totalIncome, totalExpense, netIncome: totalIncome - totalExpense };
};

const getOccupancyReport = async ({ ownerId, propertyId }) => {
  const query = { owner_id: ownerId, is_deleted: false };
  if (propertyId) query.property_id = propertyId;

  const rooms = await Room.find(query);
  const total = rooms.length;
  const occupied = rooms.filter((r) => ['occupied', 'full'].includes(r.status)).length;
  const available = rooms.filter((r) => r.status === 'available').length;
  const maintenance = rooms.filter((r) => r.status === 'maintenance').length;

  return { total, occupied, available, maintenance, occupancy_rate: total > 0 ? Math.round((occupied / total) * 100) : 0 };
};

const getTenantReport = async ({ ownerId, propertyId, status }) => {
  const query = { owner_id: ownerId, is_deleted: false };
  if (propertyId) query.property_id = propertyId;
  if (status) query.status = status;

  return Tenant.find(query).populate('room_id', 'room_number').populate('property_id', 'name').sort({ created_at: -1 });
};

const getPlatformReport = async () => {
  const [totalOwners, activeOwners, suspendedOwners, totalProperties, totalActiveTenants, totalRooms, subscriptions] = await Promise.all([
    User.countDocuments({ role: 'owner', is_deleted: false }),
    User.countDocuments({ role: 'owner', is_deleted: false, is_active: true, is_suspended: false }),
    User.countDocuments({ role: 'owner', is_suspended: true }),
    Property.countDocuments({ is_deleted: false }),
    Tenant.countDocuments({ status: 'active', is_deleted: false }),
    Room.countDocuments({ is_deleted: false }),
    OwnerSubscription.find({ status: 'active' }).populate('plan_id'),
  ]);

  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

  const revenueThisMonth = await Payment.aggregate([
    { $match: { created_at: { $gte: startOfMonth }, status: 'success' } },
    { $group: { _id: null, total: { $sum: '$amount' } } },
  ]);

  return {
    total_owners: totalOwners,
    active_owners: activeOwners,
    suspended_owners: suspendedOwners,
    total_properties: totalProperties,
    total_active_tenants: totalActiveTenants,
    total_rooms: totalRooms,
    revenue_this_month: revenueThisMonth[0]?.total || 0,
    new_owners_this_month: await User.countDocuments({ role: 'owner', created_at: { $gte: startOfMonth } }),
  };
};

const getOwnerDashboard = async (ownerId) => {
  const ownerObjectId = new (require('mongoose').Types.ObjectId)(ownerId);

  const [properties, rooms, tenants, pendingInvoices, overdueInvoices] = await Promise.all([
    Property.countDocuments({ owner_id: ownerId, is_deleted: false }),
    Room.find({ owner_id: ownerId, is_deleted: false }),
    Tenant.countDocuments({ owner_id: ownerId, status: 'active', is_deleted: false }),
    Invoice.countDocuments({ owner_id: ownerId, status: 'sent' }),
    Invoice.countDocuments({ owner_id: ownerId, status: 'overdue' }),
  ]);

  const totalRooms = rooms.length;
  const occupiedRooms = rooms.filter((r) => ['occupied', 'full'].includes(r.status)).length;

  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

  const [income, expense] = await Promise.all([
    Payment.aggregate([
      { $match: { owner_id: ownerObjectId, status: 'success', created_at: { $gte: startOfMonth } } },
      { $group: { _id: null, total: { $sum: '$amount' } } },
    ]),
    Expense.aggregate([
      { $match: { owner_id: ownerObjectId, is_deleted: false, expense_date: { $gte: startOfMonth } } },
      { $group: { _id: null, total: { $sum: '$amount' } } },
    ]),
  ]);

  const monthlyIncome = income[0]?.total || 0;
  const monthlyExpense = expense[0]?.total || 0;

  return {
    total_properties: properties,
    total_rooms: totalRooms,
    occupied_rooms: occupiedRooms,
    available_rooms: totalRooms - occupiedRooms,
    total_active_tenants: tenants,
    monthly_income: monthlyIncome,
    monthly_expense: monthlyExpense,
    net_income: monthlyIncome - monthlyExpense,
    pending_invoices: pendingInvoices,
    overdue_invoices: overdueInvoices,
  };
};

module.exports = { getFinancialReport, getOccupancyReport, getTenantReport, getPlatformReport, getOwnerDashboard };
