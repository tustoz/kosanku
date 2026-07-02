import api from './api';

export const login = (email, password, device_info) =>
  api.post('/auth/login', { email, password, device_info });

export const logout = (refresh_token) =>
  api.post('/auth/logout', { refresh_token });

export const forgotPassword = (email) =>
  api.post('/auth/forgot-password', { email });

export const resetPassword = (token, password) =>
  api.post('/auth/reset-password', { token, password });

export const getMe = () => api.get('/auth/me');
