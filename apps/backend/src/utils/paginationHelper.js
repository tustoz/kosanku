const getPagination = (query) => {
  const page = Math.max(1, parseInt(query.page, 10) || 1);
  const limit = Math.min(100, Math.max(1, parseInt(query.limit, 10) || 10));
  const skip = (page - 1) * limit;
  const sort = query.sort || 'created_at';
  const order = query.order === 'asc' ? 1 : -1;
  return { page, limit, skip, sort: { [sort]: order } };
};

module.exports = getPagination;
