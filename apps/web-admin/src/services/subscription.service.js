import api from './api';

export const getPlans = (params) => api.get('/subscription-plans', { params });
export const createPlan = (data) => api.post('/subscription-plans', data);
export const updatePlan = (id, data) => api.patch(`/subscription-plans/${id}`, data);
export const deletePlan = (id) => api.delete(`/subscription-plans/${id}`);

export const getSubscriptions = (params) => api.get('/subscriptions', { params });
export const getOwnerSubscription = (ownerId) => api.get(`/subscriptions/${ownerId}`);
export const suspendOwner = (ownerId) => api.patch(`/subscriptions/${ownerId}/suspend`);
export const activateOwner = (ownerId) => api.patch(`/subscriptions/${ownerId}/activate`);
export const generateOwnerInvoice = (ownerId, data) => api.post(`/subscriptions/${ownerId}/invoice`, data);
export const updateOwnerSubscription = (ownerId, data) => api.patch(`/subscriptions/${ownerId}`, data);
