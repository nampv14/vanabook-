import { useState } from 'react';
import { ShoppingBag, Eye, X, CheckCircle2, Truck, Clock, XCircle, FileText, Loader2, Package } from 'lucide-react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import apiClient from '../../services/apiClient';
import toast from 'react-hot-toast';

const STATUS_CONFIG = {
  pending:    { label: 'Chờ xử lý', classes: 'bg-amber-100 text-amber-700 border-amber-200 dark:bg-amber-900/30 dark:text-amber-400 dark:border-amber-700', icon: <Clock size={14} /> },
  processing: { label: 'Đang xử lý', classes: 'bg-orange-100 text-orange-700 border-orange-200 dark:bg-orange-900/30 dark:text-orange-400 dark:border-orange-700', icon: <FileText size={14} /> },
  packing:    { label: 'Đóng hàng', classes: 'bg-purple-100 text-purple-700 border-purple-200 dark:bg-purple-900/30 dark:text-purple-400 dark:border-purple-700', icon: <Package size={14} /> },
  shipping:   { label: 'Đang giao', classes: 'bg-blue-100 text-blue-700 border-blue-200 dark:bg-blue-900/30 dark:text-blue-400 dark:border-blue-700', icon: <Truck size={14} /> },
  completed:  { label: 'Hoàn thành', classes: 'bg-green-100 text-green-700 border-green-200 dark:bg-green-900/30 dark:text-green-400 dark:border-green-700', icon: <CheckCircle2 size={14} /> },
  cancelled:  { label: 'Đã huỷ', classes: 'bg-red-100 text-red-700 border-red-200 dark:bg-red-900/30 dark:text-red-400 dark:border-red-700', icon: <XCircle size={14} /> },
};

const PAYMENT_METHODS = {
  vnpay: 'VNPay',
  momo: 'Ví MoMo',
  cod: 'COD'
};

const TABS = [
  { id: 'all',        label: 'Tất cả' },
  { id: 'pending',    label: 'Chờ xử lý' },
  { id: 'processing', label: 'Đang xử lý' },
  { id: 'packing',    label: 'Đóng hàng' },
  { id: 'shipping',   label: 'Đang giao' },
  { id: 'completed',  label: 'Hoàn thành' },
  { id: 'cancelled',  label: 'Đã huỷ' }
];

export default function AdminOrders() {
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState('all');
  const [page, setPage] = useState(1);
  
  // Modal State
  const [activeOrder, setActiveOrder] = useState(null);
  const [editStatus, setEditStatus] = useState('');

  // API Fetcher
  const fetchOrders = async ({ queryKey }) => {
    const [_key, _subKey, statusFilter, currentPage] = queryKey;
    const params = { page: currentPage, limit: 20 };
    if (statusFilter && statusFilter !== 'all') {
      params.status = statusFilter;
    }
    const res = await apiClient.get('/api/orders', { params });
    return res.data;
  };

  const { data: ordersResponse, isLoading } = useQuery({
    queryKey: ['admin', 'orders', activeTab, page],
    queryFn: fetchOrders
  });

  const updateStatusMutation = useMutation({
    mutationFn: ({ id, status }) => apiClient.put(`/api/orders/${id}/status`, { status }),
    onSuccess: () => {
      toast.success('Cập nhật trạng thái thành công');
      queryClient.invalidateQueries({ queryKey: ['admin', 'orders'] });
      handleCloseDetail();
    },
    onError: (error) => {
      toast.error(error?.response?.data?.message || 'Lỗi cập nhật trạng thái');
    }
  });

  const filteredOrders = ordersResponse?.data || [];
  const totalResults = ordersResponse?.total || 0;

  const formatVND = (price) => new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price);

  const getProductSummary = (items) => {
    if (!items || items.length === 0) return 'Không có sản phẩm';
    if (items.length === 1) return items[0].title;
    return `${items[0].title} + ${items.length - 1} sản phẩm khác`;
  };

  const handleOpenDetail = (order) => {
    setActiveOrder(order);
    setEditStatus(order.status);
  };

  const handleCloseDetail = () => {
    setActiveOrder(null);
  };

  const handleSaveStatus = () => {
    if (activeOrder && activeOrder.status !== editStatus) {
      updateStatusMutation.mutate({ id: activeOrder._id || activeOrder.id, status: editStatus });
    } else {
      handleCloseDetail();
    }
  };

  return (
    <div className="space-y-6 relative">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
          <ShoppingBag size={24} className="text-blue-500" /> Quản lý đơn hàng
        </h1>
      </div>

      {/* 1. Tabs Overlay */}
      <div className="bg-white dark:bg-slate-800 p-2 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 flex overflow-x-auto hide-scrollbar">
        {TABS.map(tab => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => {
                setActiveTab(tab.id);
                setPage(1);
              }}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-medium transition whitespace-nowrap ${
                isActive 
                  ? 'bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400' 
                  : 'text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-700 hover:text-slate-800 dark:hover:text-slate-200'
              }`}
            >
              {tab.label}
              {isActive && (
                <span className="text-xs px-2 py-0.5 rounded-full font-bold bg-blue-200 text-blue-700">
                  {totalResults}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* 2. Orders Table */}
      <div className="bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-2xl shadow-sm overflow-hidden min-h-[400px] flex flex-col">
        {isLoading ? (
           <div className="flex-1 flex flex-col items-center justify-center text-blue-500 py-12">
             <Loader2 size={40} className="animate-spin mb-4" />
             <p className="text-slate-500 dark:text-slate-400 font-medium animate-pulse">Đang nạp danh sách đơn hàng...</p>
           </div>
        ) : (
          <div className="overflow-x-auto flex-1">
            <table className="w-full text-left border-collapse min-w-[1000px]">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-700/50 text-slate-500 dark:text-slate-400 text-xs uppercase tracking-wider">
                  <th className="px-6 py-4 font-semibold w-24">Mã đơn</th>
                  <th className="px-6 py-4 font-semibold">Khách hàng</th>
                  <th className="px-6 py-4 font-semibold w-64">Sản phẩm</th>
                  <th className="px-6 py-4 font-semibold">Tổng tiền</th>
                  <th className="px-6 py-4 font-semibold">Thời gian</th>
                  <th className="px-6 py-4 font-semibold text-center">Trạng thái</th>
                  <th className="px-6 py-4 font-semibold text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
                {filteredOrders.length > 0 ? (
                  filteredOrders.map((order) => {
                    const sConf = STATUS_CONFIG[order.status] || STATUS_CONFIG.pending;
                    const orderId = order._id || order.id;
                    const customerName = order.shippingInfo?.fullname || order.customer;
                    const customerPhone = order.shippingInfo?.phone || order.phone;
                    const amount = order.totalPrice || order.total || 0;
                    const dateStr = order.createdAt ? new Date(order.createdAt).toLocaleDateString('vi-VN') : order.date;
                    
                    return (
                      <tr key={orderId} className="hover:bg-slate-50/70 dark:hover:bg-slate-700/30 transition">
                        <td className="px-6 py-4">
                          <span className="text-sm font-bold text-slate-800 dark:text-slate-200">
                            {order._id ? `#${String(order._id).slice(-6).toUpperCase()}` : order.id}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">{customerName}</p>
                          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{customerPhone}</p>
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-2">
                            <FileText size={14} className="text-slate-400 shrink-0" />
                            <p className="text-xs text-slate-600 line-clamp-1">{getProductSummary(order.items)}</p>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <p className="text-sm font-bold text-blue-600">{formatVND(amount)}</p>
                          <p className="text-[10px] uppercase font-semibold text-slate-500 mt-0.5">{PAYMENT_METHODS[order.paymentMethod]}</p>
                        </td>
                        <td className="px-6 py-4">
                          <span className="text-sm text-slate-500 whitespace-nowrap">{dateStr}</span>
                        </td>
                        <td className="px-6 py-4 text-center">
                          <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-bold border rounded-full whitespace-nowrap ${sConf.classes}`}>
                            {sConf.icon} {sConf.label}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-right">
                          <button 
                            onClick={() => handleOpenDetail(order)}
                            className="px-3 py-1.5 text-xs font-semibold text-blue-600 bg-blue-50 hover:bg-blue-100 rounded-lg transition whitespace-nowrap"
                          >
                            Xem chi tiết
                          </button>
                        </td>
                      </tr>
                    )
                  })
                ) : (
                  <tr>
                    <td colSpan={7} className="px-6 py-12 text-center text-slate-500">
                      Không có đơn hàng nào trong phân loại này.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* 3. Order Detail Modal */}
      {activeOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={handleCloseDetail}></div>
          <div className="bg-white dark:bg-slate-800 rounded-3xl shadow-xl w-full max-w-2xl relative z-10 max-h-[90vh] flex flex-col animate-in zoom-in-95 duration-200">
            
            <div className="flex items-center justify-between p-6 border-b border-slate-100 dark:border-slate-700 shrink-0">
              <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                Chi tiết đơn hàng 
                <span className="text-blue-600">
                  {activeOrder._id ? `#${String(activeOrder._id).slice(-6).toUpperCase()}` : activeOrder.id}
                </span>
              </h2>
              <button 
                onClick={handleCloseDetail} 
                disabled={updateStatusMutation.isPending}
                className="text-slate-400 hover:text-slate-600 hover:bg-slate-100 p-2 rounded-full transition disabled:opacity-50"
              >
                <X size={20} />
              </button>
            </div>
            
            <div className="p-6 overflow-y-auto space-y-6 flex-1">
              
              {/* Shipping Info Block */}
              <div>
                <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider mb-3">Thông tin giao hàng</h3>
                <div className="bg-slate-50 dark:bg-slate-700/50 p-4 rounded-xl border border-slate-100 dark:border-slate-700 text-sm grid gap-2">
                  <div className="flex font-medium">
                    <span className="w-24 text-slate-500 dark:text-slate-400 shrink-0">Họ và tên:</span>
                    <span className="text-slate-900 dark:text-slate-100">{activeOrder.shippingInfo?.fullname || activeOrder.customer}</span>
                  </div>
                  <div className="flex font-medium">
                    <span className="w-24 text-slate-500 shrink-0">Điện thoại:</span>
                    <span className="text-slate-900">{activeOrder.shippingInfo?.phone || activeOrder.phone}</span>
                  </div>
                  <div className="flex font-medium">
                    <span className="w-24 text-slate-500 shrink-0">Địa chỉ:</span>
                    <span className="text-slate-900">
                      {activeOrder.shippingInfo 
                        ? `${activeOrder.shippingInfo.address}, ${activeOrder.shippingInfo.district}, ${activeOrder.shippingInfo.city}`
                        : activeOrder.shippingAddress}
                    </span>
                  </div>
                  <div className="flex font-medium mt-1">
                    <span className="w-24 text-slate-500 shrink-0">Thanh toán:</span>
                    <span className="text-slate-900 capitalize uppercase">{PAYMENT_METHODS[activeOrder.paymentMethod]}</span>
                  </div>
                </div>
              </div>

              {/* Items Block */}
              <div>
                <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider mb-3">Danh sách sản phẩm ({(activeOrder.items || []).length})</h3>
                <div className="border border-slate-100 rounded-xl overflow-hidden divide-y divide-slate-100">
                  {activeOrder.items?.map(item => (
                    <div key={item.book || item.id} className="flex px-4 py-3 bg-white gap-4">
                      <div className="w-12 h-16 bg-slate-100 rounded overflow-hidden shrink-0">
                        <img src={item.coverImage} alt={item.title} className="w-full h-full object-cover" />
                      </div>
                      <div className="flex-1 min-w-0 flex flex-col justify-center">
                        <p className="text-sm font-bold text-slate-900 line-clamp-1">{item.title}</p>
                        <p className="text-xs text-slate-500 mt-1">SL: {item.qty} x {formatVND(item.price)}</p>
                      </div>
                      <div className="flex items-center justify-end font-bold text-blue-600 text-sm">
                        {formatVND(item.price * item.qty)}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Financial Summary */}
              <div>
                <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 space-y-2">
                  <div className="flex justify-between text-sm text-slate-600">
                    <span>Tổng tiền hàng:</span>
                    <span className="font-semibold text-slate-800">
                      {formatVND((activeOrder.totalPrice || activeOrder.total || 0) - (activeOrder.shippingFee || 0))}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm text-slate-600">
                    <span>Phí vận chuyển:</span>
                    <span className="font-semibold text-slate-800">
                      {activeOrder.shippingFee === 0 ? 'Miễn phí' : formatVND(activeOrder.shippingFee || 0)}
                    </span>
                  </div>
                  <div className="border-t border-slate-200 pt-2 flex justify-between font-bold text-lg">
                    <span className="text-slate-900">Tổng thanh toán:</span>
                    <span className="text-blue-600">{formatVND(activeOrder.totalPrice || activeOrder.total || 0)}</span>
                  </div>
                </div>
              </div>

              {/* Update Status */}
              <div>
                <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider mb-3">Trạng thái đơn hàng</h3>
                <select 
                  value={editStatus}
                  onChange={e => setEditStatus(e.target.value)}
                  className="w-full p-3 border border-slate-200 dark:border-slate-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm font-medium bg-white dark:bg-slate-700 dark:text-slate-200"
                >
                  <option value="pending">Chờ xử lý</option>
                  <option value="processing">Đang xử lý</option>
                  <option value="packing">Đóng hàng</option>
                  <option value="shipping">Đang giao</option>
                  <option value="completed">Hoàn thành</option>
                  <option value="cancelled">Đã huỷ</option>
                </select>
              </div>

            </div>

            <div className="p-6 border-t border-slate-100 dark:border-slate-700 shrink-0 flex justify-end gap-3 bg-white dark:bg-slate-800 rounded-b-3xl">
              <button 
                onClick={handleCloseDetail}
                disabled={updateStatusMutation.isPending}
                className="px-6 py-2.5 text-slate-600 dark:text-slate-400 font-medium hover:bg-slate-100 dark:hover:bg-slate-700 rounded-xl transition disabled:opacity-50"
              >
                Đóng
              </button>
              <button 
                onClick={handleSaveStatus}
                disabled={updateStatusMutation.isPending}
                className="flex items-center gap-2 px-6 py-2.5 bg-blue-500 text-white font-semibold rounded-xl hover:bg-blue-600 shadow-lg shadow-blue-200 transition disabled:opacity-70 disabled:cursor-not-allowed"
              >
                {updateStatusMutation.isPending && <Loader2 size={16} className="animate-spin" />}
                Lưu thay đổi
              </button>
            </div>
            
          </div>
        </div>
      )}
    </div>
  );
}
