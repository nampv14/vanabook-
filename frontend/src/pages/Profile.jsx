import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { LogOut, User, Mail, ShieldCheck, Key, ShoppingBag, Star, Package, Clock, CheckCircle, Loader2, Trash2, MessageSquare, MessageSquareReply } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { orderService } from '../services/orderService';
import apiClient from '../services/apiClient';

const TABS = [
  { id: 'info', label: 'Thông tin', icon: <User size={16} /> },
  { id: 'orders', label: 'Đơn hàng', icon: <ShoppingBag size={16} /> },
  { id: 'reviews', label: 'Đánh giá của tôi', icon: <Star size={16} /> },
  { id: 'messages', label: 'Tin nhắn', icon: <MessageSquare size={16} /> },
];

export default function Profile() {
  const { user: authUser, setUser, logout } = useAuth();
  const [user, setUserLocal] = useState(authUser);
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('info');
  const [passwordForm, setPasswordForm] = useState({ oldPass: '', newPass: '', confirmPass: '' });
  const [passUpdateStatus, setPassUpdateStatus] = useState('');
  const [orders, setOrders] = useState([]);
  const [isLoadingOrders, setIsLoadingOrders] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [myReviews, setMyReviews] = useState([]);
  const [isLoadingReviews, setIsLoadingReviews] = useState(false);
  const [avatarPreview, setAvatarPreview] = useState(null);
  const [avatarFile, setAvatarFile] = useState(null);
  const [isUploadingAvatar, setIsUploadingAvatar] = useState(false);
  const [avatarMessage, setAvatarMessage] = useState('');
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [isDeletingAccount, setIsDeletingAccount] = useState(false);
  const [myContacts, setMyContacts] = useState([]);
  const [isLoadingContacts, setIsLoadingContacts] = useState(false);

  useEffect(() => {
    setUserLocal(authUser);
  }, [authUser]);

  useEffect(() => {
    if (activeTab === 'orders') {
      const fetchOrders = async () => {
        setIsLoadingOrders(true);
        try {
          const res = await orderService.getMyOrders();
          if (res.success) {
            setOrders(res.data);
          }
        } catch (error) {
          console.error("Failed to fetch orders", error);
        } finally {
          setIsLoadingOrders(false);
        }
      };
      fetchOrders();
    }
  }, [activeTab]);

  // Fetch reviews của user khi vào tab reviews
  useEffect(() => {
    if (activeTab !== 'reviews') return;
    const fetchMyReviews = async () => {
      setIsLoadingReviews(true);
      try {
        const res = await apiClient.get('/api/reviews/me');
        if (res.data.success) setMyReviews(res.data.data);
      } catch (err) {
        console.error('Fetch my reviews error:', err);
      } finally {
        setIsLoadingReviews(false);
      }
    };
    fetchMyReviews();
  }, [activeTab]);

  // Fetch tin nhắn của user khi vào tab messages
  useEffect(() => {
    if (activeTab !== 'messages') return;
    const fetchMyContacts = async () => {
      setIsLoadingContacts(true);
      try {
        const res = await apiClient.get('/api/contacts/my');
        if (res.data.success) setMyContacts(res.data.data);
      } catch (err) {
        console.error('Fetch my contacts error:', err);
      } finally {
        setIsLoadingContacts(false);
      }
    };
    fetchMyContacts();
  }, [activeTab]);

  const mapStatus = (status) => {
    switch (status) {
      case 'pending':    return 'Chờ xử lý';
      case 'processing': return 'Đang xử lý';
      case 'delivered':  return 'Đã giao hàng';
      case 'completed':  return 'Hoàn thành';
      case 'cancelled':  return 'Đã huỷ';
      default: return status;
    }
  };

  const formatDate = (isoString) => {
    if (!isoString) return '';
    const date = new Date(isoString);
    const d = String(date.getDate()).padStart(2, '0');
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const y = date.getFullYear();
    const hh = String(date.getHours()).padStart(2, '0');
    const mm = String(date.getMinutes()).padStart(2, '0');
    return `${d}/${m}/${y} ${hh}:${mm}`;
  };

  const mapPaymentMethod = (method) => {
    switch (method) {
      case 'cod':
        return <span className="text-sm font-medium text-slate-800">💵 Tiền mặt (COD)</span>;
      case 'momo':
        return (
          <span className="inline-flex items-center gap-1.5">
            <img src="https://cdn.haitrieu.com/wp-content/uploads/2022/10/Logo-MoMo-Square.png" alt="MoMo" className="w-5 h-5 rounded object-contain" />
            <span className="text-sm font-medium text-slate-800">Ví MoMo</span>
          </span>
        );
      case 'vnpay':
        return (
          <span className="inline-flex items-center gap-1.5">
            <img src="https://cdn.haitrieu.com/wp-content/uploads/2022/10/Icon-VNPAY-QR.png" alt="VNPay" className="w-5 h-5 rounded object-contain" />
            <span className="text-sm font-medium text-slate-800">VNPay</span>
          </span>
        );
      default:
        return <span className="text-sm font-medium text-slate-800">{method || 'N/A'}</span>;
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/auth');
  };

  const handlePasswordUpdate = async (e) => {
    e.preventDefault();
    if (passwordForm.newPass !== passwordForm.confirmPass) {
      setPassUpdateStatus('Mật khẩu xác nhận không khớp.');
      return;
    }
    try {
      const res = await apiClient.put('/api/users/me/password', passwordForm);
      if (res.data.success) {
        setPassUpdateStatus('success');
        setTimeout(() => {
          setPassUpdateStatus('');
          setPasswordForm({ oldPass: '', newPass: '', confirmPass: '' });
        }, 3000);
      }
    } catch (err) {
      setPassUpdateStatus(err.message || 'Có lỗi xảy ra, vui lòng thử lại.');
    }
  };

  const handleAvatarChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setAvatarMessage('Chỉ hỗ trợ JPG, PNG, WebP');
      return;
    }

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      setAvatarMessage('Ảnh không được quá 5MB');
      return;
    }

    setAvatarFile(file);
    const reader = new FileReader();
    reader.onload = (ev) => {
      setAvatarPreview(ev.target?.result);
    };
    reader.readAsDataURL(file);
    setAvatarMessage('');
  };

  const handleAvatarUpload = async () => {
    if (!avatarFile) return;

    setIsUploadingAvatar(true);
    const formData = new FormData();
    formData.append('avatar', avatarFile);

    try {
      const res = await apiClient.post('/api/users/me/avatar', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      if (res.data.success) {
        const updatedUser = { ...user, avatar: res.data.data.avatar };
        setUserLocal(updatedUser);
        setUser(updatedUser);
        localStorage.setItem('vana_user', JSON.stringify(updatedUser));
        setAvatarMessage('success');
        setTimeout(() => {
          setAvatarPreview(null);
          setAvatarFile(null);
          setAvatarMessage('');
        }, 2000);
      }
    } catch (err) {
      setAvatarMessage(err.message || 'Lỗi upload ảnh. Vui lòng thử lại.');
    } finally {
      setIsUploadingAvatar(false);
    }
  };

  const handleAvatarCancel = () => {
    setAvatarPreview(null);
    setAvatarFile(null);
    setAvatarMessage('');
  };

  const handleDeleteAccount = async () => {
    setIsDeletingAccount(true);
    try {
      await apiClient.delete('/api/users/me');
      logout();
      navigate('/auth');
    } catch (err) {
      console.error('Delete account error:', err);
      setIsDeletingAccount(false);
      setShowDeleteConfirm(false);
    }
  };

  const renderStatusBadge = (status) => {
    switch (status) {
      case 'Đang xử lý':
        return <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-amber-50 text-amber-700 text-xs font-semibold rounded-full"><Clock size={12} /> {status}</span>;
      case 'Đang giao':
        return <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-blue-50 text-blue-700 text-xs font-semibold rounded-full"><Package size={12} /> {status}</span>;
      case 'Hoàn thành':
        return <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-green-50 text-green-700 text-xs font-semibold rounded-full"><CheckCircle size={12} /> {status}</span>;
      default:
        return <span className="inline-flex px-3 py-1 bg-slate-100 text-slate-700 text-xs font-semibold rounded-full">{status}</span>;
    }
  };

  if (!user) return null;

  return (
    <div className="max-w-5xl mx-auto px-4 py-8 md:py-12">
      <Helmet>
        <title>Hồ sơ cá nhân | Vana Bookstore</title>
      </Helmet>
      <div className="mb-8">
        <h1 className="text-2xl md:text-3xl font-bold text-slate-900">Hồ sơ của bạn</h1>
        <p className="text-slate-500 mt-2 text-sm">Quản lý tài khoản, đơn hàng và hoạt động của bạn tại Vana.</p>
      </div>
      
      <div className="flex flex-col md:flex-row gap-8">
        {/* Sidebar */}
        <div className="w-full md:w-72 shrink-0">
          <div className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden sticky top-24">
            <div className="p-6 text-center border-b border-slate-100 bg-slate-50 relative">
              <input 
                type="file" 
                id="avatarInput" 
                accept="image/*" 
                className="hidden"
                onChange={handleAvatarChange}
              />
              
              <div className="inline-block relative mb-4 group">
                {(avatarPreview || user.avatar) ? (
                  <img 
                    src={avatarPreview || user.avatar} 
                    alt={user.name} 
                    className="w-24 h-24 rounded-full border-4 border-white shadow-md bg-white object-cover"
                    onError={(e) => { e.target.style.display = 'none'; e.target.nextSibling && (e.target.nextSibling.style.display = 'flex'); }}
                  />
                ) : null}
                {(!avatarPreview && !user.avatar) && (
                  <div className="w-24 h-24 rounded-full border-4 border-white shadow-md bg-slate-100 flex items-center justify-center">
                    <User size={40} className="text-slate-400" />
                  </div>
                )}
                <label 
                  htmlFor="avatarInput"
                  className="absolute inset-0 bg-transparent group-hover:bg-black/40 rounded-full flex items-center justify-center cursor-pointer transition-all"
                >
                  <span className="text-white text-xs font-semibold opacity-0 group-hover:opacity-100 transition-opacity">Thay đổi</span>
                </label>
                {user.role === 'admin' && (
                  <div className="absolute bottom-0 right-0 w-7 h-7 bg-amber-500 text-white rounded-full flex items-center justify-center border-2 border-white shadow-sm" title="Quản trị viên">
                    <ShieldCheck size={14} />
                  </div>
                )}
              </div>

              {avatarPreview && (
                <div className="flex gap-2 justify-center mt-3 mb-3">
                  <button
                    onClick={handleAvatarUpload}
                    disabled={isUploadingAvatar}
                    className="px-3 py-1.5 bg-green-500 text-white text-xs font-medium rounded-lg hover:bg-green-600 disabled:opacity-50"
                  >
                    {isUploadingAvatar ? 'Đang lưu...' : 'Lưu'}
                  </button>
                  <button
                    onClick={handleAvatarCancel}
                    className="px-3 py-1.5 bg-slate-300 text-slate-700 text-xs font-medium rounded-lg hover:bg-slate-400"
                  >
                    Hủy
                  </button>
                </div>
              )}

              {avatarMessage === 'success' && (
                <p className="text-xs text-green-600 font-medium mb-2">✓ Lưu ảnh thành công!</p>
              )}
              {avatarMessage && avatarMessage !== 'success' && (
                <p className="text-xs text-red-600 font-medium mb-2">{avatarMessage}</p>
              )}

              <h2 className="text-lg font-bold text-slate-800">{user.name}</h2>
              <p className="text-sm text-slate-500 mt-1 truncate">{user.email}</p>
            </div>
            
            <nav className="p-3 space-y-1">
              {TABS.map(tab => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`w-full flex items-center gap-3 px-4 py-3 text-sm font-medium rounded-2xl transition-all ${
                    activeTab === tab.id 
                      ? 'bg-blue-50 text-blue-700 shadow-sm' 
                      : 'text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  {tab.icon} {tab.label}
                </button>
              ))}
              <div className="pt-3 pb-1 mt-3 border-t border-slate-100">
                <button 
                  onClick={handleLogout}
                  className="w-full flex items-center gap-3 px-4 py-3 text-sm font-medium text-red-600 hover:bg-red-50 hover:text-red-700 rounded-2xl transition-all"
                >
                  <LogOut size={16} /> Đăng xuất
                </button>
              </div>
            </nav>
          </div>
        </div>

        {/* Content Area */}
        <div className="flex-1 min-w-0">
          {activeTab === 'info' && (
            <div className="space-y-6">
              {/* User Info Card */}
              <div className="bg-white border border-slate-100 rounded-3xl p-6 sm:p-8 shadow-sm">
                <h3 className="text-lg font-bold text-slate-900 mb-6 flex items-center gap-2">
                  <User size={20} className="text-blue-500" /> Thông tin cá nhân
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-xs font-semibold text-slate-500 mb-2 uppercase tracking-wider">Họ và tên</label>
                    <div className="px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 text-sm font-medium">
                      {user.name}
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-500 mb-2 uppercase tracking-wider">Email liên hệ</label>
                    <div className="px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 text-sm font-medium flex items-center gap-2">
                      <Mail size={16} className="text-slate-400" /> {user.email}
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-500 mb-2 uppercase tracking-wider">Vai trò tài khoản</label>
                    <div className="px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 text-sm font-medium">
                      {user.role === 'admin' ? 'Quản trị viên hệ thống' : 'Thành viên'}
                    </div>
                  </div>
                </div>
              </div>

              {/* Password update form */}
              <div className="bg-white border border-slate-100 rounded-3xl p-6 sm:p-8 shadow-sm">
                <h3 className="text-lg font-bold text-slate-900 mb-6 flex items-center gap-2">
                  <Key size={20} className="text-blue-500" /> Đổi mật khẩu
                </h3>
                
                {passUpdateStatus === 'success' && (
                  <div className="mb-6 p-4 bg-green-50 border border-green-200 text-green-700 rounded-xl text-sm flex items-start gap-2">
                    <CheckCircle size={18} className="shrink-0 mt-0.5" />
                    <span>Mật khẩu đã được cập nhật thành công!</span>
                  </div>
                )}

                {passUpdateStatus && passUpdateStatus !== 'success' && (
                  <div className="mb-6 p-4 bg-red-50 border border-red-200 text-red-700 rounded-xl text-sm flex items-start gap-2">
                    <span className="shrink-0 mt-0.5">⚠️</span>
                    <span>{passUpdateStatus}</span>
                  </div>
                )}

                <form onSubmit={handlePasswordUpdate} className="max-w-md space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1.5">Mật khẩu hiện tại</label>
                    <input 
                      type="password" 
                      required
                      value={passwordForm.oldPass}
                      onChange={e => setPasswordForm({...passwordForm, oldPass: e.target.value})}
                      className="w-full px-4 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500" 
                      placeholder="••••••••"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1.5">Mật khẩu mới</label>
                    <input 
                      type="password" 
                      required
                      minLength={8}
                      value={passwordForm.newPass}
                      onChange={e => setPasswordForm({...passwordForm, newPass: e.target.value})}
                      className="w-full px-4 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500" 
                      placeholder="Tối thiểu 8 ký tự"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1.5">Xác nhận mật khẩu mới</label>
                    <input 
                      type="password" 
                      required
                      value={passwordForm.confirmPass}
                      onChange={e => setPasswordForm({...passwordForm, confirmPass: e.target.value})}
                      className="w-full px-4 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500" 
                      placeholder="Nhập lại mật khẩu mới"
                    />
                  </div>
                  <button type="submit" className="mt-4 px-6 py-2.5 bg-slate-900 text-white font-medium text-sm rounded-xl hover:bg-slate-800 transition shadow-sm">
                    Lưu thay đổi
                  </button>
                </form>
              </div>

              {/* Danger Zone - Delete Account */}
              <div className="bg-white border border-red-100 rounded-3xl p-6 sm:p-8 shadow-sm">
                <h3 className="text-lg font-bold text-red-600 mb-2 flex items-center gap-2">
                  <Trash2 size={20} /> Xóa tài khoản
                </h3>
                <p className="text-sm text-slate-500 mb-5 leading-relaxed">
                  Khi xóa tài khoản, toàn bộ dữ liệu của bạn sẽ bị xóa vĩnh viễn và không thể khôi phục. Vui lòng suy nghĩ kỹ trước khi thực hiện.
                </p>
                <button
                  id="delete-account-btn"
                  onClick={() => setShowDeleteConfirm(true)}
                  className="px-6 py-2.5 bg-red-500 text-white font-semibold text-sm rounded-xl hover:bg-red-600 transition shadow-sm shadow-red-200 flex items-center gap-2"
                >
                  <Trash2 size={16} /> Xóa tài khoản của tôi
                </button>
              </div>
            </div>
          )}

          {activeTab === 'orders' && (
            <div className="bg-white border border-slate-100 rounded-3xl p-6 sm:p-8 shadow-sm">
              <h3 className="text-lg font-bold text-slate-900 mb-6 border-b border-slate-100 pb-4">Lịch sử đơn hàng</h3>
              
              {isLoadingOrders ? (
                <div className="flex flex-col items-center justify-center py-12">
                  <Loader2 className="w-8 h-8 text-blue-500 animate-spin mb-4" />
                  <p className="text-slate-500 text-sm">Đang tải lịch sử đơn hàng...</p>
                </div>
              ) : orders.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 text-center">
                  <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mb-4">
                    <ShoppingBag className="w-8 h-8 text-slate-300" />
                  </div>
                  <p className="text-slate-500 text-sm">Chưa có đơn hàng nào</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {orders.map(order => (
                    <div key={order._id} className="border border-slate-200 rounded-2xl p-5 hover:border-blue-300 transition-colors">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
                        <div>
                          <div className="flex items-center gap-3 mb-1">
                            <span className="font-bold text-slate-800">#{order._id.substring(order._id.length - 8).toUpperCase()}</span>
                            <span className="text-xs text-slate-400">•</span>
                            <span className="text-sm text-slate-500">{formatDate(order.createdAt)}</span>
                          </div>
                          <p className="text-sm text-slate-600">
                            {order.items.length} sản phẩm
                          </p>
                        </div>
                        <div className="flex flex-row-reverse sm:flex-col items-center sm:items-end justify-between sm:justify-center gap-2">
                          <span className="font-bold text-blue-600">{order.totalPrice.toLocaleString('vi-VN')}đ</span>
                          {renderStatusBadge(mapStatus(order.status))}
                        </div>
                      </div>
                      <div className="pt-4 border-t border-slate-100 flex justify-end">
                        <button 
                          onClick={() => setSelectedOrder(order)}
                          className="text-sm font-medium text-blue-600 hover:text-blue-800 hover:underline"
                        >
                          Xem chi tiết »
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'reviews' && (
            <div className="bg-white border border-slate-100 rounded-3xl p-6 sm:p-8 shadow-sm">
              <h3 className="text-lg font-bold text-slate-900 mb-6 border-b border-slate-100 pb-4">Đánh giá của tôi</h3>
              <div className="space-y-6">
                {isLoadingReviews ? (
                  <div className="flex justify-center py-10">
                    <Loader2 className="w-7 h-7 text-blue-500 animate-spin" />
                  </div>
                ) : myReviews.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-10 text-center">
                    <Star className="w-10 h-10 text-slate-300 mb-3" />
                    <p className="text-slate-500 text-sm">Bạn chưa có đánh giá nào</p>
                    <p className="text-slate-400 text-xs mt-1">Mua sách và để lại đánh giá của bạn nhé!</p>
                  </div>
                ) : (
                  myReviews.map(review => (
                    <div key={review._id} className="border-b border-slate-100 pb-6 last:border-0 last:pb-0">
                      <div className="flex justify-between items-start mb-2">
                        <div className="flex items-center gap-3">
                          {review.book?.coverImage && (
                            <img src={review.book.coverImage} alt={review.book.title} className="w-10 h-14 object-cover rounded-lg border border-slate-100" />
                          )}
                          <div>
                            <h4 className="font-bold text-slate-800 text-sm">{review.book?.title || 'Sách không tồn tại'}</h4>
                            <p className="text-xs text-slate-500 mt-0.5">{review.book?.author}</p>
                          </div>
                        </div>
                        <span className="text-xs text-slate-400">{new Date(review.createdAt).toLocaleDateString('vi-VN')}</span>
                      </div>
                      <div className="flex items-center gap-1 mb-2 ml-13">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <Star
                            key={i}
                            size={14}
                            className={i < review.rating ? 'text-amber-400 fill-amber-400' : 'text-slate-200 fill-slate-200'}
                          />
                        ))}
                      </div>
                      <p className="text-sm text-slate-600 leading-relaxed bg-slate-50 p-4 rounded-xl border border-slate-100">
                        "{review.content}"
                      </p>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {activeTab === 'messages' && (
            <div className="bg-white border border-slate-100 rounded-3xl p-6 sm:p-8 shadow-sm">
              <h3 className="text-lg font-bold text-slate-900 mb-2 border-b border-slate-100 pb-4 flex items-center gap-2">
                <MessageSquare size={20} className="text-blue-500" /> Tin nhắn của tôi
              </h3>
              <p className="text-sm text-slate-500 mb-6">Các tin nhắn bạn đã gửi cho chúng tôi và phản hồi từ admin.</p>
              {isLoadingContacts ? (
                <div className="flex justify-center py-10">
                  <Loader2 className="w-7 h-7 text-blue-500 animate-spin" />
                </div>
              ) : myContacts.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-10 text-center">
                  <MessageSquare className="w-10 h-10 text-slate-300 mb-3" />
                  <p className="text-slate-500 text-sm">Bạn chưa gửi tin nhắn nào</p>
                  <p className="text-slate-400 text-xs mt-1">Hãy liên hệ chúng tôi nếu bạn cần hỗ trợ!</p>
                </div>
              ) : (
                <div className="space-y-5">
                  {myContacts.map(contact => (
                    <div key={contact._id} className="border border-slate-200 rounded-2xl overflow-hidden">
                      {/* Header tin nhắn */}
                      <div className="flex items-center justify-between px-5 py-3 bg-slate-50 border-b border-slate-100">
                        <div className="flex items-center gap-2">
                          <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-blue-100 text-blue-800">
                            {contact.topic}
                          </span>
                          <span className="text-xs text-slate-400">{new Date(contact.createdAt).toLocaleString('vi-VN')}</span>
                        </div>
                        {contact.status === 'resolved' ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-700">
                            <CheckCircle size={11} /> Đã xử lý
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-amber-100 text-amber-700">
                            <Clock size={11} /> Chưa xử lý
                          </span>
                        )}
                      </div>

                      {/* Nội dung tin nhắn của user */}
                      <div className="px-5 py-4">
                        <div className="flex items-start gap-2 mb-1">
                          <MessageSquare size={14} className="text-slate-400 mt-0.5 shrink-0" />
                          <p className="text-xs font-semibold text-slate-500 uppercase">Tin nhắn của bạn</p>
                        </div>
                        <p className="text-sm text-slate-700 leading-relaxed bg-slate-50 rounded-xl p-3 ml-5 whitespace-pre-wrap">
                          {contact.message}
                        </p>
                      </div>

                      {/* Phản hồi của admin */}
                      {contact.adminReply ? (
                        <div className="px-5 pb-4">
                          <div className="flex items-start gap-2 mb-1">
                            <MessageSquareReply size={14} className="text-green-500 mt-0.5 shrink-0" />
                            <div className="flex items-center gap-2">
                              <p className="text-xs font-semibold text-green-600 uppercase">Phản hồi của Admin</p>
                              {contact.repliedAt && (
                                <span className="text-xs text-slate-400">
                                  {new Date(contact.repliedAt).toLocaleString('vi-VN')}
                                </span>
                              )}
                            </div>
                          </div>
                          <div className="bg-green-50 border border-green-100 rounded-xl p-3 ml-5">
                            <p className="text-sm text-green-800 leading-relaxed whitespace-pre-wrap">{contact.adminReply}</p>
                          </div>
                        </div>
                      ) : (
                        <div className="px-5 pb-4">
                          <div className="bg-slate-50 border border-dashed border-slate-200 rounded-xl p-3 text-center">
                            <p className="text-xs text-slate-400">Admin chưa phản hồi tin nhắn này.</p>
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Order Detail Modal */}
      {selectedOrder && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl shadow-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white border-b border-slate-100 p-6 flex justify-between items-center">
              <h3 className="text-lg font-bold text-slate-900">Chi tiết đơn hàng #{selectedOrder._id.substring(selectedOrder._id.length - 8).toUpperCase()}</h3>
              <button 
                onClick={() => setSelectedOrder(null)}
                className="text-slate-400 hover:text-slate-600 text-xl"
              >
                ✕
              </button>
            </div>

            <div className="p-6 space-y-6">
              {/* Order Status */}
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <p className="text-xs font-semibold text-slate-500 uppercase">Ngày đặt hàng</p>
                  <p className="text-sm font-medium text-slate-800 mt-1">{formatDate(selectedOrder.createdAt)}</p>
                </div>
                <div>
                  <p className="text-xs font-semibold text-slate-500 uppercase">Trạng thái</p>
                  <div className="mt-1">{renderStatusBadge(mapStatus(selectedOrder.status))}</div>
                </div>
                <div>
                  <p className="text-xs font-semibold text-slate-500 uppercase">Hình thức TT</p>
                  <p className="text-sm font-medium text-slate-800 mt-1">{mapPaymentMethod(selectedOrder.paymentMethod)}</p>
                </div>
              </div>

              {/* Items */}
              <div>
                <h4 className="font-bold text-slate-900 mb-4">Sản phẩm</h4>
                <div className="space-y-3">
                  {selectedOrder.items.map((item, idx) => (
                    <div key={idx} className="flex gap-4 p-4 bg-slate-50 rounded-xl">
                      <div className="flex-1">
                        <p className="font-medium text-slate-800">{item.title}</p>
                        <p className="text-sm text-slate-500 mt-1">Số lượng: {item.qty}</p>
                      </div>
                      <div className="text-right">
                        <p className="font-medium text-slate-800">{(item.price * item.qty).toLocaleString('vi-VN')}đ</p>
                        <p className="text-xs text-slate-500 mt-1">{item.price.toLocaleString('vi-VN')}đ x {item.qty}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Shipping Info */}
              <div>
                <h4 className="font-bold text-slate-900 mb-4">Thông tin giao hàng</h4>
                <div className="p-4 bg-slate-50 rounded-xl space-y-2">
                  <p className="text-sm"><span className="font-medium text-slate-700">Người nhận:</span> {selectedOrder.shippingInfo?.fullname || 'N/A'}</p>
                  <p className="text-sm"><span className="font-medium text-slate-700">Điện thoại:</span> {selectedOrder.shippingInfo?.phone || 'N/A'}</p>
                  <p className="text-sm"><span className="font-medium text-slate-700">Địa chỉ:</span> {selectedOrder.shippingInfo?.address || 'N/A'}</p>
                </div>
              </div>

              {/* Summary */}
              <div className="border-t border-slate-100 pt-4 space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-slate-600">Tạm tính</span>
                  <span className="font-medium text-slate-800">{selectedOrder.totalPrice.toLocaleString('vi-VN')}đ</span>
                </div>
                <div className="flex justify-between text-lg font-bold pt-2 border-t border-slate-100">
                  <span>Tổng cộng</span>
                  <span className="text-blue-600">{selectedOrder.totalPrice.toLocaleString('vi-VN')}đ</span>
                </div>
              </div>
            </div>

            <div className="border-t border-slate-100 p-6 flex justify-end gap-3">
              <button 
                onClick={() => setSelectedOrder(null)}
                className="px-6 py-2.5 bg-slate-100 text-slate-700 font-medium text-sm rounded-xl hover:bg-slate-200 transition"
              >
                Đóng
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Account Confirm Modal */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-sm p-6 text-center">
            <div className="w-16 h-16 bg-red-50 text-red-500 rounded-full flex items-center justify-center mx-auto mb-4">
              <Trash2 size={32} />
            </div>
            <h3 className="text-lg font-bold text-slate-900 mb-2">Xóa tài khoản?</h3>
            <p className="text-sm text-slate-500 mb-6 leading-relaxed">
              Bạn có chắc muốn xóa tài khoản? Hành động này <span className="font-semibold text-red-600">không thể hoàn tác</span> và toàn bộ dữ liệu của bạn sẽ bị xóa vĩnh viễn.
            </p>
            <div className="flex gap-3">
              <button
                disabled={isDeletingAccount}
                onClick={() => setShowDeleteConfirm(false)}
                className="flex-1 py-2.5 border border-slate-200 text-slate-600 font-medium rounded-xl hover:bg-slate-50 transition disabled:opacity-50"
              >
                Hủy bỏ
              </button>
              <button
                id="confirm-delete-account-btn"
                disabled={isDeletingAccount}
                onClick={handleDeleteAccount}
                className="flex-1 flex items-center justify-center gap-2 py-2.5 bg-red-500 text-white font-semibold rounded-xl hover:bg-red-600 transition disabled:opacity-70"
              >
                {isDeletingAccount && <Loader2 size={16} className="animate-spin" />}
                Xóa tài khoản
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
