import { useQuery } from '@tanstack/react-query';
import { bookService } from '../services/bookService';

/**
 * Hook lấy danh sách sách.
 * @param {Object} params - { q, category, sort, page, limit }
 */
export function useBooks(params = {}) {
  const {
    data: response,
    isLoading: loading,
    isError,
    error
  } = useQuery({
    queryKey: ['books', params],
    queryFn: () => bookService.getBooks(params),
  });

  // API trả về { success, data: [...], total, page, totalPages }
  return {
    data:       response?.data       ?? [],
    total:      response?.total      ?? 0,
    page:       response?.page       ?? 1,
    totalPages: response?.totalPages ?? 1,
    loading,
    isError,
    error
  };
}

