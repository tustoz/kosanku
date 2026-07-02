const Visitor = require('../models/Visitor');

const create = async ({ propertyId, data, recordedBy }) =>
  Visitor.create({ property_id: propertyId, ...data, recorded_by: recordedBy, check_in_time: new Date() });

const list = async ({ propertyId, page, limit, skip, sort, date }) => {
  const query = { is_deleted: false };
  if (propertyId) query.property_id = propertyId;
  if (date) {
    const start = new Date(date); start.setHours(0, 0, 0, 0);
    const end = new Date(date); end.setHours(23, 59, 59, 999);
    query.check_in_time = { $gte: start, $lte: end };
  }

  const [data2, total] = await Promise.all([
    Visitor.find(query).sort(sort).skip(skip).limit(limit).populate('tenant_id', 'full_name room_id'),
    Visitor.countDocuments(query),
  ]);
  return { data: data2, total };
};

const findById = async (id) => Visitor.findOne({ _id: id, is_deleted: false });

const checkout = async (id) =>
  Visitor.findByIdAndUpdate(id, { check_out_time: new Date() }, { new: true });

const softDelete = async (id, ownerId) => {
  return Visitor.findOneAndUpdate(
    { _id: id },
    { is_deleted: true, deleted_at: new Date() }
  );
};

module.exports = { create, list, findById, checkout, softDelete };
