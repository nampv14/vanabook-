import { useState } from 'react';
import { Users, Search, Lock, Unlock, ShieldCheck, Mail, Calendar, AlertTriangle, Loader2, Trash2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useDebounce } from '../../hooks/useDebounce';
import apiClient from '../../services/apiClient';
import toast from 'react-hot-toast';

export default function AdminUsers() {
  const { user: currentUser } = useAuth();
  const queryClient = useQueryClient();
  const [searchTerm, setSearchTerm] = useState('');
  const debouncedSearch = useDebounce(searchTerm, 400);
  const [filterRole, setFilterRole] = useState('all');

  // Confirmation state for setting admin
  const [adminConfirmId, setAdminConfirmId] = useState(null);
  // Confirmation state for deleting user
  const [deleteConfirmId, setDeleteConfirmId] = useState(null);
  const [deleteConfirmName, setDeleteConfirmName] = useState('');

  // Queries
  const { data: usersResponse, isLoading } = useQuery({
    queryKey: ['admin', 'users', debouncedSearch, filterRole],
    queryFn: async () => {
      const params = {};
      if (debouncedSearch) params.q = debouncedSearch;
      if (filterRole !== 'all') params.role = filterRole;
      const res = await apiClient.get('/api/users', { params });
      return res.data;
    }
  });

  const users = usersResponse?.data || [];

  // Mutations
  const lockMutation = useMutation({
    mutationFn: ({ id, isLocked }) => apiClient.put(`/api/users/${id}/lock`, { isLocked }),
    onSuccess: () => {
      toast.success('Đã thay đổi trạng thái khoá');
      queryClient.invalidateQueries({ queryKey: ['admin', 'users'] });
    },
    onError: (error) => toast.error(error?.response?.data?.message || 'Có lỗi khi khoá/mở khoá')
  });

  const roleMutation = useMutation({
    mutationFn: ({ id, role }) => apiClient.put(`/api/users/${id}/role`, { role }),
    onSuccess: () => {
      toast.success('Đã cập nhật role thành công');
      queryClient.invalidateQueries({ queryKey: ['admin', 'users'] });
      setAdminConfirmId(null);
    },
    onError: (error) => {
      toast.error(error?.response?.data?.message || 'Có lỗi xảy ra');
      setAdminConfirmId(null);
    }
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => apiClient.delete(`/api/users/${id}`),
    onSuccess: (_, id) => {
      toast.success('Đã xóa người dùng thành công');
      queryClient.invalidateQueries({ queryKey: ['admin', 'users'] });
      setDeleteConfirmId(null);
    },
    onError: (error) => {
      toast.error(error?.response?.data?.message || 'Có lỗi khi xóa người dùng');
      setDeleteConfirmId(null);
    }
  });

  // Generators
  const getAvatar = (name) => `https://ui-avatars.com/api/?name=${encodeURIComponent(name || 'User')}&background=eff6ff&color=3b82f6`;

  // Handlers
  const handleToggleLock = (targetUser) => {
    // Không cho phép chỉnh sửa chính mình
    if (currentUser?.email === targetUser.email) return; 
    lockMutation.mutate({ id: targetUser._id || targetUser.id, isLocked: !targetUser.isLocked });
  };

  const executeMakeAdmin = () => {
    if (adminConfirmId !== null) {
      roleMutation.mutate({ id: adminConfirmId, role: 'admin' });
    }
  };

  return (
    <div className="space-y-6 relative">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
          <Users size={24} className="text-blue-500" /> Quản lý Người dùng
        </h1>
      </div>

      {/* 1. Toolbar */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl p-4 border border-slate-100 dark:border-slate-700 shadow-sm flex flex-col sm:flex-row items-center gap-4 justify-between">
        <div className="flex flex-col sm:flex-row items-center gap-4 w-full md:w-auto">
          <div className="relative w-full sm:w-80">
            <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input 
              type="text" 
              placeholder="Tìm kiếm theo Tên hoặc Email..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-slate-200 dark:border-slate-600 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white dark:bg-slate-700 dark:text-slate-200 placeholder:text-slate-400"
            />
          </div>
          <select 
            value={filterRole} 
            onChange={(e) => setFilterRole(e.target.value)}
            className="w-full sm:w-48 px-4 py-2 border border-slate-200 dark:border-slate-600 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white dark:bg-slate-700 dark:text-slate-200"
          >
            <option value="all">Tất cả Vị trí</option>
            <option value="user">User mặc định</option>
            <option value="admin">Quản trị viên (Admin)</option>
          </select>
        </div>
        <div className="text-sm font-medium text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-slate-700 px-4 py-2 rounded-lg border border-slate-100 dark:border-slate-600 whitespace-nowrap">
          Tìm thấy <span className="font-bold text-blue-600 dark:text-blue-400">{users.length}</span> người dùng
        </div>
      </div>

      {/* 2. Table */}
      <div className="bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-2xl shadow-sm overflow-hidden min-h-[400px] flex flex-col">
        {isLoading ? (
          <div className="flex-1 flex flex-col items-center justify-center text-blue-500 py-12">
            <Loader2 size={40} className="animate-spin mb-4" />
            <p className="text-slate-500 dark:text-slate-400 font-medium animate-pulse">Đang tải danh sách người dùng...</p>
          </div>
        ) : (
          <div className="overflow-x-auto flex-1">
            <table className="w-full text-left border-collapse min-w-[900px]">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-700/50 text-slate-500 dark:text-slate-400 text-xs uppercase tracking-wider">
                  <th className="px-6 py-4 font-semibold w-72">Người dùng</th>
                  <th className="px-6 py-4 font-semibold">Vị trí (Role)</th>
                  <th className="px-6 py-4 font-semibold">Ngày tham gia</th>
                  <th className="px-6 py-4 font-semibold text-center">Trạng thái</th>
                  <th className="px-6 py-4 font-semibold text-right">Phân quyền / Khoá hệ thống</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
                {users.length > 0 ? (
                  users.map((u) => {
                    const uId = u._id || u.id;
                    const isMe = currentUser?.email === u.email;
                    const dateStr = u.createdAt ? new Date(u.createdAt).toLocaleDateString('vi-VN') : u.joinDate;

                    return (
                      <tr key={uId} className="hover:bg-slate-50/70 dark:hover:bg-slate-700/30 transition">
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <img src={u.avatar || getAvatar(u.name)} alt={u.name} className="w-10 h-10 rounded-full shadow-sm shrink-0 object-cover" />
                            <div className="min-w-0">
                              <p className="text-sm font-bold text-slate-900 dark:text-slate-100 line-clamp-1 flex items-center gap-1">
                                {u.name} {isMe && <span className="text-[10px] bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400 font-bold px-1.5 py-0.5 rounded uppercase ml-1">Là bạn</span>}
                              </p>
                              <p className="text-xs text-slate-500 line-clamp-1 flex items-center gap-1 mt-0.5">
                                <Mail size={12}/> {u.email}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <span className={`inline-flex items-center px-2.5 py-1 text-xs font-bold border rounded-full uppercase tracking-wider ${
                            u.role === 'admin' ? 'bg-blue-50 text-blue-700 border-blue-200' : 'bg-slate-100 text-slate-600 border-slate-200'
                          }`}>
                            {u.role === 'admin' ? 'Admin' : 'User'}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <span className="text-sm text-slate-600 flex items-center gap-1.5 whitespace-nowrap">
                            <Calendar size={14} className="text-slate-400"/> {dateStr}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-center">
                          <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-bold rounded-full ${
                            !u.isLocked ? 'text-green-600 bg-green-50' : 'text-red-600 bg-red-50'
                          }`}>
                            <span className={`w-1.5 h-1.5 rounded-full ${!u.isLocked ? 'bg-green-600' : 'bg-red-600'}`}></span>
                            {!u.isLocked ? 'Hoạt động' : 'Bị khoá'}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-right">
                          <div className="flex items-center justify-end gap-2">
                            {u.role === 'user' && !isMe && (
                              <button
                                onClick={() => setAdminConfirmId(uId)}
                                className="px-3 py-1.5 text-xs font-semibold text-blue-600 hover:bg-blue-50 rounded-lg transition border border-transparent hover:border-blue-200 flex items-center gap-1 whitespace-nowrap"
                                title="Thăng cấp thành Admin"
                              >
                                  <ShieldCheck size={14} /> Ban đặc quyền
                              </button>
                            )}
                            {!isMe && (
                              <button
                                disabled={lockMutation.isPending}
                                onClick={() => handleToggleLock(u)}
                                className={`w-8 h-8 rounded-full flex items-center justify-center transition-colors disabled:opacity-50 ${
                                  !u.isLocked ? 'text-slate-400 hover:bg-red-50 hover:text-red-600' : 'text-red-500 hover:bg-green-50 hover:text-green-600'
                                }`}
                                title={!u.isLocked ? 'Khoá tài khoản' : 'Mở khoá'}
                              >
                                {lockMutation.isPending ? <Loader2 size={14} className="animate-spin" /> : (!u.isLocked ? <Lock size={16} /> : <Unlock size={16} />)}
                              </button>
                            )}
                            {!isMe && (
                              <button
                                onClick={() => { setDeleteConfirmId(uId); setDeleteConfirmName(u.name); }}
                                className="w-8 h-8 rounded-full flex items-center justify-center text-slate-400 hover:bg-red-50 hover:text-red-600 transition-colors"
                                title="Xóa tài khoản"
                              >
                                <Trash2 size={16} />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    )
                  })
                ) : (
                  <tr>
                    <td colSpan={5} className="px-6 py-12 text-center text-slate-500">
                      Không tìm thấy người dùng nào khớp với bộ lọc.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* 3. Confirm target admin Modal */}
      {adminConfirmId !== null && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={() => setAdminConfirmId(null)}></div>
          <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-xl w-full max-w-sm relative z-10 p-6 text-center animate-in zoom-in-95 duration-200">
            <div className="w-16 h-16 bg-blue-50 dark:bg-blue-900/30 text-blue-500 rounded-full flex items-center justify-center mx-auto mb-4">
              <AlertTriangle size={32} />
            </div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100 mb-2">Thăng cấp quản trị</h3>
            <p className="text-sm text-slate-500 dark:text-slate-400 mb-6">Trao quyền `Admin` cho phép người dùng này truy cập vào hệ thống bảng điều khiển của Vana. Bạn muốn tiếp tục?</p>
            <div className="flex items-center justify-center gap-3">
              <button 
                disabled={roleMutation.isPending}
                onClick={() => setAdminConfirmId(null)}
                className="flex-1 py-2.5 text-slate-600 font-medium hover:bg-slate-100 border border-slate-200 rounded-xl transition disabled:opacity-50"
              >
                Hủy bỏ
              </button>
              <button 
                disabled={roleMutation.isPending}
                onClick={executeMakeAdmin}
                className="flex-1 flex items-center justify-center gap-2 py-2.5 bg-blue-500 text-white font-semibold rounded-xl hover:bg-blue-600 shadow-lg shadow-blue-200 transition disabled:opacity-70"
              >
                {roleMutation.isPending && <Loader2 size={16} className="animate-spin" />}
                Xác nhận
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 4. Confirm delete user Modal */}
      {deleteConfirmId !== null && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={() => setDeleteConfirmId(null)}></div>
          <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-xl w-full max-w-sm relative z-10 p-6 text-center animate-in zoom-in-95 duration-200">
            <div className="w-16 h-16 bg-red-50 dark:bg-red-900/30 text-red-500 rounded-full flex items-center justify-center mx-auto mb-4">
              <Trash2 size={32} />
            </div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100 mb-2">Xóa người dùng</h3>
            <p className="text-sm text-slate-500 dark:text-slate-400 mb-6">
              Bạn có chắc muốn xóa tài khoản <span className="font-semibold text-slate-700 dark:text-slate-200">"{deleteConfirmName}"</span> không? Hành động này không thể hoàn tác.
            </p>
            <div className="flex items-center justify-center gap-3">
              <button
                disabled={deleteMutation.isPending}
                onClick={() => setDeleteConfirmId(null)}
                className="flex-1 py-2.5 text-slate-600 font-medium hover:bg-slate-100 border border-slate-200 rounded-xl transition disabled:opacity-50"
              >
                Hủy bỏ
              </button>
              <button
                disabled={deleteMutation.isPending}
                onClick={() => deleteMutation.mutate(deleteConfirmId)}
                className="flex-1 flex items-center justify-center gap-2 py-2.5 bg-red-500 text-white font-semibold rounded-xl hover:bg-red-600 shadow-lg shadow-red-200 transition disabled:opacity-70"
              >
                {deleteMutation.isPending && <Loader2 size={16} className="animate-spin" />}
                Xóa tài khoản
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
