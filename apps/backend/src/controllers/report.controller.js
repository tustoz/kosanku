const ReportService = require('../services/report.service');
const ExportService = require('../services/export.service');
const { success } = require('../utils/apiResponse');

const financialReport = async (req, res, next) => {
  try {
    const report = await ReportService.getFinancialReport({
      ownerId: req.user.id,
      propertyId: req.query.property_id,
      startDate: req.query.start_date,
      endDate: req.query.end_date,
    });
    return success(res, report);
  } catch (err) { next(err); }
};

const exportFinancial = async (req, res, next) => {
  try {
    const report = await ReportService.getFinancialReport({
      ownerId: req.user.id,
      propertyId: req.query.property_id,
      startDate: req.query.start_date,
      endDate: req.query.end_date,
    });

    const format = req.query.format || 'pdf';

    if (format === 'pdf') {
      const buffer = await ExportService.generateFinancialPDF(report);
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', 'attachment; filename=laporan-keuangan.pdf');
      return res.send(buffer);
    } else {
      const buffer = ExportService.generateFinancialExcel(report);
      res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
      res.setHeader('Content-Disposition', 'attachment; filename=laporan-keuangan.xlsx');
      return res.send(buffer);
    }
  } catch (err) { next(err); }
};

const occupancyReport = async (req, res, next) => {
  try {
    const report = await ReportService.getOccupancyReport({ ownerId: req.user.id, propertyId: req.query.property_id });
    return success(res, report);
  } catch (err) { next(err); }
};

const tenantReport = async (req, res, next) => {
  try {
    const report = await ReportService.getTenantReport({ ownerId: req.user.id, propertyId: req.query.property_id, status: req.query.status });
    return success(res, report);
  } catch (err) { next(err); }
};

const platformReport = async (req, res, next) => {
  try {
    const report = await ReportService.getPlatformReport();
    return success(res, report);
  } catch (err) { next(err); }
};

module.exports = { financialReport, exportFinancial, occupancyReport, tenantReport, platformReport };
