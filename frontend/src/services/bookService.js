import apiClient from './apiClient';

export { API_URL } from './apiClient';

/**
 * bookService — gọi API thật tại VITE_API_URL/api
 * Error handling được xử lý tập trung tại apiClient interceptor:
 *   - 401 → tự logout + redirect
 *   - Còn lại → throw Error với message từ response
 */
export const bookService = {
  /**
   * Lấy danh sách sách, hỗ trợ đầy đủ query params
   * @param {Object} params - { q, category, sort, page, limit }
   */
  getBooks: async (params = {}) => {
    // Loại bỏ các key undefined/null/rỗng để URL gọn
    const cleanParams = Object.fromEntries(
      Object.entries(params).filter(([, v]) => v !== undefined && v !== null && v !== '')
    );
    const response = await apiClient.get('/api/books', { params: cleanParams });
    return response.data; // { success, data, total, page, totalPages }
  },

  /**
   * Lấy chi tiết sách theo id
   * @param {string} id - MongoDB ObjectId
   */
  getBookById: async (id) => {
    const response = await apiClient.get(`/api/books/${id}`);
    return response.data; // { success, data }
  },

  /**
   * Tìm kiếm sách theo từ khoá
   * @param {string} q - từ khoá tìm kiếm
   */
  searchBooks: async (q) => {
    const response = await apiClient.get('/api/books', { params: { q } });
    return response.data; // { success, data, total, page, totalPages }
  }
};
