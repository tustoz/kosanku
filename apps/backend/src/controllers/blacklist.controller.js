const Blacklist = require('../models/Blacklist');
const { success, paginated } = require('../utils/apiResponse');
const getPagination = require('../utils/paginationHelper');

const list = async (req, res, next) => {
  try {
    const pagination = getPagination(req.query);
    const [data, total] = await Promise.all([
      Blacklist.find({ owner_id: req.user.id, is_active: true }).sort(pagination.sort).skip(pagination.skip).limit(pagination.limit).populate('tenant_id', 'full_name nik phone'),
      Blacklist.countDocuments({ owner_id: req.user.id, is_active: true }),
    ]);
    return paginated(res, data, pagination.page, pagination.limit, total);
  } catch (err) { next(err); }
};

const remove = async (req, res, next) => {
  try {
    await Blacklist.findByIdAndUpdate(req.params.id, { is_active: false });
    return success(res, null, 204);
  } catch (err) { next(err); }
};

module.exports = { list, remove };
