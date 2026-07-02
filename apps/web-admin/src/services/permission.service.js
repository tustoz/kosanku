import api from './api';

export const getAllPermissions = () => api.get('/permissions');
export const getUserPermissions = (userId) => api.get(`/users/${userId}/permissions`);
export const setUserPermissions = (userId, permissions) =>
  api.put(`/users/${userId}/permissions`, { permissions });
export const grantPermissions = (userId, permissions) =>
  api.patch(`/users/${userId}/permissions/grant`, { permissions });
export const revokePermissions = (userId, permissions) =>
  api.patch(`/users/${userId}/permissions/revoke`, { permissions });
