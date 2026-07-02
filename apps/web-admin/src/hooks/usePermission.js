import useAuthStore from '../store/authStore';

const usePermission = () => {
  const hasPermission = useAuthStore((s) => s.hasPermission);
  return { hasPermission };
};

export default usePermission;
