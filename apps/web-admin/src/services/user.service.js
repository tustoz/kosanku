import api from './api';

export const getOwners = (params) => api.get('/users/owners', { params });
export const createOwner = (data) => api.post('/users/owners', data);
export const getOwner = (id) => api.get(`/users/owners/${id}`);
export const updateOwner = (id, data) => api.patch(`/users/owners/${id}`, data);
export const deleteOwner = (id) => api.delete(`/users/owners/${id}`);
export const suspendOwner = (id, suspend, reason) => api.patch(`/users/owners/${id}/suspend`, { suspend, reason });

export const getUserPermissions = (id) => api.get(`/permissions/users/${id}`);
export const setUserPermissions = (id, permissions) => api.put(`/permissions/users/${id}`, { permissions });
export const getAllPermissions = () => api.get('/permissions');
