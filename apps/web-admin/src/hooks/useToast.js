import toast from 'react-hot-toast';

const useToast = () => {
  const success = (msg) => toast.success(msg);
  const error = (msg) => toast.error(msg);
  const info = (msg) => toast(msg);
  return { success, error, info };
};

export default useToast;
