import apiClient from './apiClient';

export const orderService = {
  /**
   * Tạo đơn hàng mới
   * payload: { items, shippingInfo, paymentMethod }
   */
  createOrder: async (data) => {
    const response = await apiClient.post('/api/orders', data);
    return response.data; // { success: true, data: order }
  },

  /**
   * Lấy lịch sử đơn hàng của user đang đăng nhập
   */
  getMyOrders: async () => {
    const response = await apiClient.get('/api/orders/my-orders');
    return response.data; // { success: true, data: [...] }
  },

  /**
   * Lấy chi tiết đơn hàng theo orderId
   */
  getOrderById: async (orderId) => {
    const response = await apiClient.get(`/api/orders/${orderId}`);
    return response.data; // { success: true, data: order }
  }
};

