import { useQuery } from '@tanstack/react-query';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { ShoppingBag, DollarSign, BookOpen, Users, Package, TrendingUp, Loader2, Download } from 'lucide-react';
import apiClient from '../../services/apiClient';
import toast from 'react-hot-toast';

const fetchDashboardStats = async () => {
  const response = await apiClient.get('/api/stats/overview');
  return response.data?.data || response.data;
};

const fetchRevenueChart = async () => {
  const response = await apiClient.get('/api/stats/revenue');
  return response.data?.data || response.data || [];
};

const fetchRecentOrders = async () => {
  const response = await apiClient.get('/api/orders?page=1&limit=5');
  return response.data?.data || [];
};

const fetchTopBooks = async () => {
  const response = await apiClient.get('/api/stats/top-books');
  return response.data?.data || response.data || [];
};

const formatVND = (price) => new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price);

const STATUS_CONFIG = {
  pending: { label: 'Chờ xử lý', classes: 'bg-amber-100 text-amber-700 border-amber-200 dark:bg-amber-900/30 dark:text-amber-400 dark:border-amber-700' },
  shipping: { label: 'Đang giao', classes: 'bg-blue-100 text-blue-700 border-blue-200 dark:bg-blue-900/30 dark:text-blue-400 dark:border-blue-700' },
  completed: { label: 'Hoàn thành', classes: 'bg-green-100 text-green-700 border-green-200 dark:bg-green-900/30 dark:text-green-400 dark:border-green-700' },
  cancelled: { label: 'Đã huỷ', classes: 'bg-red-100 text-red-700 border-red-200 dark:bg-red-900/30 dark:text-red-400 dark:border-red-700' },
};

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-slate-900 border border-slate-700 text-white rounded-xl shadow-xl p-3 text-sm">
        <p className="font-semibold mb-1 opacity-80">{label}</p>
        <p className="font-bold text-blue-400">
          Doanh thu: {formatVND(payload[0].value)}
        </p>
      </div>
    );
  }
  return null;
};

export default function AdminDashboard() {
  const { data: stats, isLoading: isStatsLoading } = useQuery({
    queryKey: ['admin', 'dashboard', 'stats'],
    queryFn: fetchDashboardStats
  });

  const { data: chartData, isLoading: isChartLoading } = useQuery({
    queryKey: ['admin', 'dashboard', 'chart'],
    queryFn: fetchRevenueChart
  });

  const { data: recentOrders, isLoading: isOrdersLoading } = useQuery({
    queryKey: ['admin', 'dashboard', 'recent-orders'],
    queryFn: fetchRecentOrders
  });

  const { data: topBooks, isLoading: isBooksLoading } = useQuery({
    queryKey: ['admin', 'dashboard', 'top-books'],
    queryFn: fetchTopBooks
  });

  const loading = isStatsLoading || isChartLoading || isOrdersLoading || isBooksLoading;

  const handleExportReport = () => {
    try {
      if (!chartData || !topBooks) {
        toast.error('Dữ liệu chưa sẵn sàng để xuất báo cáo');
        return;
      }

      // Tạo nội dung CSV
      let csvContent = '\uFEFF'; // BOM cho UTF-8 để Excel đọc tiếng Việt tốt
      
      // Phần 1: Doanh thu 7 ngày
      csvContent += 'BÁO CÁO DOANH THU 7 NGÀY QUA\n';
      csvContent += 'Ngày,Doanh Thu (VNĐ)\n';
      chartData.forEach(row => {
        csvContent += `${row.date},${row.revenue}\n`;
      });
      csvContent += '\n';

      // Phần 2: Sách bán chạy
      csvContent += 'TOP SÁCH BÁN CHẠY\n';
      csvContent += 'STT,Tên Sách,Tác Giả,Số Lượng Đã Bán,Doanh Thu (VNĐ)\n';
      topBooks.forEach((book, idx) => {
        // Escape quotes and commas
        const title = `"${book.title.replace(/"/g, '""')}"`;
        const author = `"${book.author.replace(/"/g, '""')}"`;
        csvContent += `${idx + 1},${title},${author},${book.sold},${book.revenue}\n`;
      });

      // Tạo và tải file
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.setAttribute('href', url);
      link.setAttribute('download', `bao_cao_vana_bookstore_${new Date().toISOString().split('T')[0]}.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      toast.success('Đã xuất báo cáo thành công!');
    } catch (err) {
      toast.error('Có lỗi khi xuất báo cáo');
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] text-blue-500">
        <Loader2 size={40} className="animate-spin mb-4" />
        <p className="text-slate-500 dark:text-slate-400 font-medium animate-pulse">Đang nạp dữ liệu thống kê...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between mb-2">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">Tổng quan hệ thống</h1>
        <button 
          onClick={handleExportReport}
          className="flex items-center gap-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm font-semibold text-slate-700 dark:text-slate-300 px-4 py-2 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-700 shadow-sm transition"
        >
          <Download size={16} className="text-blue-500" /> Xuất báo cáo (CSV)
        </button>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 border border-slate-100 dark:border-slate-700 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-slate-500 dark:text-slate-400 mb-1">Đơn hàng hôm nay</p>
            <h3 className="text-3xl font-bold text-slate-900 dark:text-slate-100">{stats?.todayOrders}</h3>
          </div>
          <div className="w-12 h-12 rounded-full bg-blue-50 dark:bg-blue-900/30 flex items-center justify-center text-blue-600 dark:text-blue-400">
            <ShoppingBag size={24} />
          </div>
        </div>

        <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 border border-slate-100 dark:border-slate-700 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-slate-500 dark:text-slate-400 mb-1">Doanh thu tháng này</p>
            <h3 className="text-2xl font-bold text-slate-900 dark:text-slate-100">{formatVND(stats?.monthRevenue || 0)}</h3>
          </div>
          <div className="w-12 h-12 rounded-full bg-green-50 dark:bg-green-900/30 flex items-center justify-center text-green-600 dark:text-green-400">
            <DollarSign size={24} />
          </div>
        </div>

        <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 border border-slate-100 dark:border-slate-700 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-slate-500 dark:text-slate-400 mb-1">Thống kê kho sách</p>
            <h3 className="text-3xl font-bold text-slate-900 dark:text-slate-100">{(stats?.totalBooks || 0).toLocaleString('vi-VN')}</h3>
          </div>
          <div className="w-12 h-12 rounded-full bg-amber-50 dark:bg-amber-900/30 flex items-center justify-center text-amber-600 dark:text-amber-400">
            <BookOpen size={24} />
          </div>
        </div>

        <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 border border-slate-100 dark:border-slate-700 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-slate-500 dark:text-slate-400 mb-1">Thành viên đăng ký</p>
            <h3 className="text-3xl font-bold text-slate-900 dark:text-slate-100">{(stats?.totalUsers || 0).toLocaleString('vi-VN')}</h3>
          </div>
          <div className="w-12 h-12 rounded-full bg-purple-50 dark:bg-purple-900/30 flex items-center justify-center text-purple-600 dark:text-purple-400">
            <Users size={24} />
          </div>
        </div>
      </div>

      {/* Charts & Tables */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Line Chart */}
        <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 border border-slate-100 dark:border-slate-700 shadow-sm lg:col-span-2 flex flex-col">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
              <TrendingUp size={18} className="text-blue-500" /> Doanh thu 7 ngày qua
            </h2>
          </div>
          <div className="flex-1 w-full h-[300px]">
            <ResponsiveContainer width="100%" height={300} minHeight={300}>
              <LineChart data={chartData} margin={{ top: 5, right: 20, bottom: 5, left: 0 }}>
                <Line type="monotone" dataKey="revenue" stroke="#3b82f6" strokeWidth={3} dot={{ r: 4, fill: '#3b82f6', strokeWidth: 2, stroke: '#fff' }} activeDot={{ r: 6 }} />
                <CartesianGrid stroke="#f1f5f9" strokeDasharray="5 5" vertical={false} />
                <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} tickFormatter={(value) => `${value / 1000000}tr`} width={60} />
                <Tooltip content={<CustomTooltip />} cursor={{ stroke: '#e2e8f0', strokeWidth: 1, strokeDasharray: '4 4' }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Top Books */}
        <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 border border-slate-100 dark:border-slate-700 shadow-sm flex flex-col h-full overflow-hidden">
          <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100 mb-6 flex items-center gap-2">
            <BookOpen size={18} className="text-blue-500" /> Sách bán chạy
          </h2>
          <div className="flex-1 overflow-auto pr-2">
            <div className="space-y-4">
              {topBooks?.map((book, index) => (
                <div key={book.id} className="flex items-center gap-4">
                  <div className="w-8 h-8 rounded-full border border-slate-100 dark:border-slate-700 bg-slate-50 dark:bg-slate-700 flex items-center justify-center text-sm font-bold text-slate-600 dark:text-slate-300 shrink-0">
                    {index + 1}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-slate-800 dark:text-slate-200 truncate">{book.title}</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 truncate">{book.author}</p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-xs font-bold text-blue-600 dark:text-blue-400">{book.sold} cuốn</p>
                    <p className="text-[10px] text-slate-400 dark:text-slate-500 mt-0.5">{formatVND(book.revenue)}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <button className="w-full mt-4 py-2 text-sm font-semibold text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-900/20 hover:bg-blue-100 dark:hover:bg-blue-900/30 rounded-xl transition">
            Xem toàn bộ sản phẩm
          </button>
        </div>
      </div>

      {/* Recent Orders Table */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-slate-700 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-slate-100 dark:border-slate-700 flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
            <ShoppingBag size={18} className="text-blue-500" /> Đơn hàng mới nhất
          </h2>
          <button className="text-sm font-semibold text-blue-600 dark:text-blue-400 hover:text-blue-700 transition">
            Xem tất cả đơn hàng
          </button>
        </div>
        <div className="overflow-x-auto w-full">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 dark:bg-slate-700/50 text-slate-500 dark:text-slate-400 text-xs uppercase tracking-wider">
                <th className="px-6 py-4 font-semibold w-24">Mã đơn</th>
                <th className="px-6 py-4 font-semibold">Khách hàng</th>
                <th className="px-6 py-4 font-semibold">Tổng tiền</th>
                <th className="px-6 py-4 font-semibold">Thời gian</th>
                <th className="px-6 py-4 font-semibold text-right">Trạng thái</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50 dark:divide-slate-700">
              {(recentOrders || []).map((order) => {
                const config = STATUS_CONFIG[order.status] || STATUS_CONFIG.pending;
                return (
                  <tr key={order._id || order.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-700/30 transition">
                    <td className="px-6 py-4">
                      <span className="text-sm font-bold text-slate-800 dark:text-slate-200">
                        {order._id ? `#${String(order._id).slice(-6).toUpperCase()}` : order.id}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-sm font-medium text-slate-700 dark:text-slate-300">{order.shippingInfo?.fullname || order.customer || 'Khách hàng'}</span>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-sm font-semibold text-slate-900 dark:text-slate-100">{formatVND(order.totalPrice || order.total || 0)}</span>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-sm text-slate-500 dark:text-slate-400">
                        {order.createdAt ? new Date(order.createdAt).toLocaleDateString('vi-VN') : order.date}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <span className={`inline-flex items-center px-2.5 py-1 text-xs font-bold border rounded-full ${config.classes}`}>
                        {config.label}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
