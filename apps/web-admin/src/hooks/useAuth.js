import useAuthStore from '../store/authStore';

export const useAuth = () => {
  const { user, accessToken, permissions, logout, hasPermission, isAuthenticated } = useAuthStore();
  return { user, accessToken, permissions, logout, hasPermission, isAuthenticated: isAuthenticated() };
};
