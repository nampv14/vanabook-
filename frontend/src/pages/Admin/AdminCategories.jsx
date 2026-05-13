import { useState } from 'react';
import { Tags, Plus, Edit2, Trash2, AlertTriangle, Book, FolderTree, AlertCircle, Loader2 } from 'lucide-react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import apiClient from '../../services/apiClient';
import toast from 'react-hot-toast';

export default function AdminCategories() {
  const queryClient = useQueryClient();
  const [formMode, setFormMode] = useState('add'); // 'add' or ID of category being edited
  const [catName, setCatName] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  // Delete modal state
  const [deleteTarget, setDeleteTarget] = useState(null);

  // Queries
  const { data: categoriesResponse, isLoading } = useQuery({
    queryKey: ['admin', 'categories'],
    queryFn: async () => {
      const res = await apiClient.get('/api/categories');
      return res.data;
    }
  });

  // Backend should return [{ _id, name, bookCount }]
  // Support both direct array or { data: [...] }
  const rawData = categoriesResponse?.data || categoriesResponse || [];
  const catList = Array.isArray(rawData) ? rawData.map(c => typeof c === 'string' ? { _id: c, name: c, bookCount: 0 } : c) : [];

  // Mutations
  const createMutation = useMutation({
    mutationFn: (name) => apiClient.post('/api/categories', { name }),
    onSuccess: () => {
      toast.success('Thêm danh mục thành công');
      queryClient.invalidateQueries({ queryKey: ['admin', 'categories'] });
      cancelEdit();
    },
    onError: (error) => setErrorMsg(error?.response?.data?.message || 'Có lỗi khi thêm danh mục')
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, name }) => apiClient.put(`/api/categories/${id}`, { name }),
    onSuccess: () => {
      toast.success('Cập nhật danh mục thành công');
      queryClient.invalidateQueries({ queryKey: ['admin', 'categories'] });
      cancelEdit();
    },
    onError: (error) => setErrorMsg(error?.response?.data?.message || 'Có lỗi khi cập nhật danh mục')
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => apiClient.delete(`/api/categories/${id}`),
    onSuccess: () => {
      toast.success('Đã xoá danh mục');
      queryClient.invalidateQueries({ queryKey: ['admin', 'categories'] });
      if (formMode === deleteTarget?._id) {
        cancelEdit();
      }
      setDeleteTarget(null);
    },
    onError: (error) => {
      toast.error(error?.response?.data?.message || 'Có lỗi khi xoá');
      setDeleteTarget(null);
    }
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmed = catName.trim();
    if (!trimmed) {
      setErrorMsg('Tên danh mục không được để trống');
      return;
    }
    
    // Check duplicates (case-insensitive)
    const isDuplicate = catList.some(c => c.name.toLowerCase() === trimmed.toLowerCase() && (formMode === 'add' ? true : (c._id || c.id) !== formMode));
    
    if (isDuplicate) {
      setErrorMsg('Tên danh mục này đã tồn tại');
      return;
    }
    
    if (formMode === 'add') {
      createMutation.mutate(trimmed);
    } else {
      updateMutation.mutate({ id: formMode, name: trimmed });
    }
  };

  const handleEdit = (cat) => {
    setFormMode(cat._id || cat.id);
    setCatName(cat.name);
    setErrorMsg('');
  };

  const cancelEdit = () => {
    setFormMode('add');
    setCatName('');
    setErrorMsg('');
  };

  const handleDeleteClick = (cat) => {
    setDeleteTarget(cat);
  };

  const confirmDelete = () => {
    if (deleteTarget) {
      deleteMutation.mutate(deleteTarget._id || deleteTarget.id || deleteTarget.name);
    }
  };

  return (
    <div className="space-y-6 relative">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
          <FolderTree size={24} className="text-blue-500" /> Quản lý danh mục
        </h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Column: Categories List */}
        <div className="lg:col-span-2 bg-white border border-slate-100 rounded-2xl shadow-sm overflow-hidden flex flex-col h-[70vh]">
          <div className="p-5 border-b border-slate-100 bg-slate-50 flex items-center justify-between">
            <h2 className="font-bold text-slate-800 flex items-center gap-2">
              <Tags size={18} className="text-blue-500" /> Danh sách hệ thống
            </h2>
            <span className="text-xs font-bold bg-blue-100 text-blue-700 px-3 py-1 rounded-full">
              {catList.length} danh mục
            </span>
          </div>
          
          <div className="flex-1 overflow-y-auto p-2">
            {isLoading ? (
              <div className="h-full flex flex-col items-center justify-center text-blue-500">
                <Loader2 size={40} className="animate-spin mb-4" />
                <p className="text-slate-500 font-medium animate-pulse">Đang tải dữ liệu...</p>
              </div>
            ) : catList.length > 0 ? (
              <div className="space-y-2">
                {catList.map(cat => {
                  const catId = cat._id || cat.id || cat.name;
                  const numBooks = cat.bookCount || 0;
                  const isEditing = formMode === catId;
                  return (
                    <div 
                      key={catId} 
                      className={`flex items-center justify-between p-4 rounded-xl border transition ${isEditing ? 'bg-blue-50/50 border-blue-200' : 'bg-white border-slate-100 hover:border-slate-300'}`}
                    >
                      <div className="flex items-center gap-3">
                        <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${isEditing ? 'bg-blue-100 text-blue-600' : 'bg-slate-50 text-slate-500'}`}>
                          <FolderTree size={18} />
                        </div>
                        <div>
                          <p className={`font-semibold ${isEditing ? 'text-blue-700' : 'text-slate-800'}`}>{cat.name}</p>
                          <p className="text-xs text-slate-500 flex items-center gap-1 mt-0.5">
                            <Book size={12} /> {numBooks} cuốn sách
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <button 
                          onClick={() => handleEdit(cat)}
                          className={`w-8 h-8 rounded-full flex items-center justify-center transition-colors ${isEditing ? 'bg-blue-500 text-white shadow-md' : 'text-slate-400 hover:bg-blue-50 hover:text-blue-600'}`}
                          title="Sửa danh mục"
                        >
                          <Edit2 size={16} />
                        </button>
                        <button 
                          onClick={() => handleDeleteClick(cat)}
                          className="w-8 h-8 rounded-full flex items-center justify-center text-slate-400 hover:bg-red-50 hover:text-red-600 transition-colors"
                          title="Xoá danh mục"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-slate-400">
                <Tags size={48} className="mb-4 opacity-50" />
                <p>Chưa có danh mục nào trên hệ thống</p>
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Add/Edit Form */}
        <div className="lg:col-span-1">
          <div className="bg-white border border-slate-100 rounded-2xl shadow-sm p-6 sticky top-6">
            <h2 className="text-lg font-bold text-slate-900 mb-6 flex items-center gap-2">
              {formMode === 'add' ? (
                 <><Plus size={20} className="text-blue-500" /> Thêm danh mục mới</>
              ) : (
                 <><Edit2 size={20} className="text-blue-500" /> Cập nhật danh mục</>
              )}
            </h2>
            
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">Tên danh mục <span className="text-red-500">*</span></label>
                <div className="relative">
                  <Tags size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input 
                    type="text" 
                    value={catName}
                    onChange={(e) => {
                      setCatName(e.target.value);
                      setErrorMsg('');
                    }}
                    placeholder="Ví dụ: Tiểu thuyết"
                    className={`w-full pl-10 pr-4 py-2.5 border rounded-xl focus:outline-none focus:ring-2 text-sm transition ${errorMsg ? 'border-red-500 focus:ring-red-200' : 'border-slate-200 focus:ring-blue-500'}`}
                  />
                </div>
                {errorMsg && <p className="text-red-500 text-xs mt-1.5 flex items-center gap-1"><AlertCircle size={12} /> {errorMsg}</p>}
              </div>

              <div className="pt-2">
                <button 
                  type="submit" 
                  disabled={createMutation.isPending || updateMutation.isPending}
                  className={`w-full flex items-center justify-center gap-2 py-2.5 text-white font-semibold rounded-xl shadow-lg transition active:scale-[0.98] disabled:opacity-70 ${formMode === 'add' ? 'bg-blue-500 hover:bg-blue-600 shadow-blue-200' : 'bg-green-500 hover:bg-green-600 shadow-green-200'}`}
                >
                  {(createMutation.isPending || updateMutation.isPending) && <Loader2 size={16} className="animate-spin" />}
                  {formMode === 'add' ? 'Lưu danh mục' : 'Cập nhật danh mục'}
                </button>
                {formMode !== 'add' && (
                  <button 
                    type="button"
                    disabled={createMutation.isPending || updateMutation.isPending}
                    onClick={cancelEdit}
                    className="w-full mt-2 py-2.5 bg-slate-50 text-slate-600 font-semibold rounded-xl border border-slate-200 hover:bg-slate-100 transition active:scale-[0.98] disabled:opacity-50"
                  >
                    Huỷ chỉnh sửa
                  </button>
                )}
              </div>
            </form>
          </div>
        </div>

      </div>

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={() => setDeleteTarget(null)}></div>
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-sm relative z-10 p-6 text-center animate-in zoom-in-95 duration-200">
            <div className="w-16 h-16 bg-red-50 text-red-500 rounded-full flex items-center justify-center mx-auto mb-4">
              <AlertTriangle size={32} />
            </div>
            <h3 className="text-lg font-bold text-slate-900 mb-2">Xác nhận xoá danh mục</h3>
            <p className="text-sm text-slate-500 mb-6">
              {(deleteTarget.bookCount || 0) > 0 ? (
                 <>Danh mục này hiện chứa <strong className="text-slate-800">{deleteTarget.bookCount} cuốn sách</strong>. Xoá sẽ ảnh hưởng trực tiếp đến các sách phân loại bên trong. Bạn có chắn chắn về điều này?</>
              ) : (
                 <>Bạn có chắc chắn muốn xoá danh mục "{deleteTarget.name}" không?</>
              )}
            </p>
            <div className="flex items-center justify-center gap-3">
              <button 
                disabled={deleteMutation.isPending}
                onClick={() => setDeleteTarget(null)}
                className="flex-1 py-2.5 text-slate-600 font-medium hover:bg-slate-100 border border-slate-200 rounded-xl transition disabled:opacity-50"
              >
                Huỷ
              </button>
              <button 
                disabled={deleteMutation.isPending}
                onClick={confirmDelete}
                className="flex-1 flex items-center justify-center gap-2 py-2.5 bg-red-500 text-white font-semibold rounded-xl hover:bg-red-600 shadow-lg shadow-red-200 transition disabled:opacity-70"
              >
                {deleteMutation.isPending && <Loader2 size={16} className="animate-spin" />}
                Xác nhận xoá
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
