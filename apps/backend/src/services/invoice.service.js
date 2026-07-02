const Invoice = require('../models/Invoice');
const { generateInvoiceNumber } = require('../utils/generateInvoiceNumber');
const { addDays, addMonths, addWeeks, addYears } = require('../utils/dateHelper');

const calculateNextPeriod = (checkinDate, scheme) => {
  const start = new Date(checkinDate);
  let end;
  switch (scheme) {
    case 'daily': end = addDays(start, 1); break;
    case 'weekly': end = addWeeks(start, 1); break;
    case 'yearly': end = addYears(start, 1); break;
    default: end = addMonths(start, 1);
  }
  return { period_start: start, period_end: end, due_date: end };
};

const calcSharingAmount = (room, totalOccupants) => {
  if (!room.is_sharing || room.capacity <= 1 || totalOccupants <= 1) return room.price;
  const totalPrice = room.price_sharing != null ? room.price_sharing : room.price;
  return Math.round(totalPrice / totalOccupants);
};

const generateForTenant = async (tenant, room, totalOccupants) => {
  const invoiceNumber = await generateInvoiceNumber();
  const { period_start, period_end, due_date } = calculateNextPeriod(
    tenant.checkin_date,
    room.payment_scheme
  );
  const occupants = totalOccupants ?? 1;

  return Invoice.create({
    invoice_number: invoiceNumber,
    tenant_id: tenant._id,
    room_id: room._id,
    property_id: tenant.property_id,
    owner_id: tenant.owner_id,
    period_start,
    period_end,
    due_date,
    amount: calcSharingAmount(room, occupants),
    status: 'sent',
  });
};

const recalcSharingInvoices = async (room, totalOccupants) => {
  if (!room.is_sharing || room.capacity <= 1) return;
  const newAmount = calcSharingAmount(room, totalOccupants);
  await Invoice.updateMany(
    { room_id: room._id, status: { $in: ['sent', 'overdue'] }, is_deleted: false },
    { amount: newAmount }
  );
};

const list = async ({ ownerId, propertyId, tenantId, status, page, limit, skip, sort }) => {
  const query = { is_deleted: false };
  if (ownerId) query.owner_id = ownerId;
  if (propertyId) query.property_id = propertyId;
  if (tenantId) query.tenant_id = tenantId;
  if (status) query.status = status;

  const [data, total] = await Promise.all([
    Invoice.find(query).sort(sort).skip(skip).limit(limit)
      .populate('tenant_id', 'full_name phone')
      .populate('room_id', 'room_number'),
    Invoice.countDocuments(query),
  ]);
  return { data, total };
};

const findById = async (id) => Invoice.findOne({ _id: id, is_deleted: false })
  .populate('tenant_id', 'full_name phone email')
  .populate('room_id', 'room_number payment_scheme price')
  .populate('property_id', 'name address');

const cancel = async (id) => Invoice.findByIdAndUpdate(id, { status: 'cancelled' }, { new: true });

const markPaid = async (invoiceId, method, confirmedBy = null) => {
  return Invoice.findByIdAndUpdate(
    invoiceId,
    {
      status: 'paid',
      payment_method: method,
      paid_at: new Date(),
      confirmed_by: confirmedBy,
    },
    { new: true }
  );
};

module.exports = { generateForTenant, recalcSharingInvoices, list, findById, cancel, markPaid, calculateNextPeriod };
