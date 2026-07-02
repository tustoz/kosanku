import api from './api';

export const getPlatformReport = () => api.get('/reports/platform');
export const getFinancialReport = (params) => api.get('/reports/financial', { params });
export const exportFinancialReport = (params) =>
  api.get('/reports/financial/export', { params, responseType: 'blob' });
export const getOccupancyReport = (params) => api.get('/reports/occupancy', { params });
export const getTenantReport = (params) => api.get('/reports/tenants', { params });
