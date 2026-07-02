const ReportService = require('../services/report.service');
const { success } = require('../utils/apiResponse');

const ownerDashboard = async (req, res, next) => {
  try {
    const data = await ReportService.getOwnerDashboard(req.user.id);
    return success(res, data);
  } catch (err) { next(err); }
};

const platformDashboard = async (req, res, next) => {
  try {
    const data = await ReportService.getPlatformReport();
    return success(res, data);
  } catch (err) { next(err); }
};

module.exports = { ownerDashboard, platformDashboard };
