import { useState } from 'react';

const usePagination = (initialPage = 1, initialLimit = 10) => {
  const [page, setPage] = useState(initialPage);
  const [limit] = useState(initialLimit);

  const goToPage = (p) => setPage(p);
  const reset = () => setPage(1);

  return { page, limit, goToPage, reset };
};

export default usePagination;
