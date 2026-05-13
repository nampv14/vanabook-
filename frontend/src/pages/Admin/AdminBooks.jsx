import { useState, useRef, useEffect } from 'react';
import { Search, Plus, Edit2, Trash2, X, AlertTriangle, BookOpen, Image as ImageIcon, Loader2 } from 'lucide-react';
import { useDebounce } from '../../hooks/useDebounce';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import apiClient from '../../services/apiClient';
import toast from 'react-hot-toast';

export default function AdminBooks() {
  const queryClient = useQueryClient();
  const fileInputRef = useRef(null);
  const [searchTerm, setSearchTerm] = useState('');
  
  useEffect(() => {
    const script = document.createElement('script');
    script.src = 'https://upload-widget.cloudinary.com/global/all.js';
    script.async = true;
    script.onload = () => {
      console.log('✅ Cloudinary widget script loaded');
      console.log('Cloud Name:', import.meta.env.VITE_CLOUDINARY_CLOUD_NAME);
      console.log('Upload Preset:', import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET);
    };
    document.body.appendChild(script);
  }, []);
  const debouncedSearch = useDebounce(searchTerm, 400);
  const [filterCategory, setFilterCategory] = useState('');
  const [filterOutOfStock, setFilterOutOfStock] = useState(false);
  const [page, setPage] = useState(1);

  // Modal States
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentBookId, setCurrentBookId] = useState(null);
  
  // Delete Confirm State
  const [deleteConfirmId, setDeleteConfirmId] = useState(null);

  // Form State
  const [isUploadingImage, setIsUploadingImage] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    author: '',
    price: '',
    originalPrice: '',
    category: '',
    description: '',
    coverImage: '',
    isBestSeller: false,
    stock: '',
    isFlashSale: false
  });
  const [formErrors, setFormErrors] = useState({});

  // API Queries
  const { data: booksResponse, isLoading: isLoadingBooks } = useQuery({
    queryKey: ['admin', 'books', debouncedSearch, filterCategory, page],
    queryFn: async () => {
      const res = await apiClient.get('/api/books', {
        params: { limit: 20, page, q: debouncedSearch, category: filterCategory }
      });
      return res.data;
    }
  });

  const { data: categoriesResponse } = useQuery({
    queryKey: ['admin', 'categories'],
    queryFn: async () => {
      const res = await apiClient.get('/api/categories');
      return res.data;
    }
  });

  // API Mutations
  const createMutation = useMutation({
    mutationFn: (newBook) => apiClient.post('/api/books', newBook),
    onSuccess: () => {
      toast.success('Thêm sách thành công');
      queryClient.invalidateQueries({ queryKey: ['admin', 'books'] });
      handleCloseModal();
    },
    onError: (error) => toast.error(error?.response?.data?.message || 'Có lỗi xảy ra khi thêm mới')
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => apiClient.put(`/api/books/${id}`, data),
    onSuccess: () => {
      toast.success('Cập nhật sách thành công');
      queryClient.invalidateQueries({ queryKey: ['admin', 'books'] });
      handleCloseModal();
    },
    onError: (error) => toast.error(error?.response?.data?.message || 'Có lỗi xảy ra khi cập nhật')
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => apiClient.delete(`/api/books/${id}`),
    onSuccess: () => {
      toast.success('Đã xoá sách');
      queryClient.invalidateQueries({ queryKey: ['admin', 'books'] });
      setDeleteConfirmId(null);
    },
    onError: (error) => toast.error(error?.response?.data?.message || 'Có lỗi xảy ra khi xoá')
  });

  const allBooks = booksResponse?.data || [];
  const books = filterOutOfStock ? allBooks.filter(b => (b.stock ?? 0) === 0) : allBooks;
  const totalResults = filterOutOfStock ? books.length : (booksResponse?.total || 0);
  // Make sure categories is an array of strings or objects. The backend might return [{_id, name}] 
  const rawCategories = categoriesResponse?.data || categoriesResponse || [];
  const categoriesList = Array.isArray(rawCategories) ? rawCategories.map(c => c.name || c) : [];

  const formatVND = (price) => new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price);

  const openCloudinaryWidget = () => {
    const cloudName = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME;
    const uploadPreset = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET;
    
    console.log('🔍 Attempting to open widget with:', { cloudName, uploadPreset });
    
    if (!window.cloudinary) {
      console.error('❌ window.cloudinary chưa sẵn sàng');
      toast.error('Cloudinary widget chưa sẵn sàng');
      return;
    }

    if (!cloudName || !uploadPreset) {
      console.error('❌ Missing env vars:', { cloudName, uploadPreset });
      toast.error('Thiếu cấu hình Cloudinary');
      return;
    }

    try {
      const widget = window.cloudinary.createUploadWidget(
        {
          cloudName: cloudName,
          uploadPreset: uploadPreset,
          multiple: false,
          maxFileSize: 5242880,
          resourceType: 'image'
        },
        (error, result) => {
          if (error) {
            console.error('❌ Upload error:', error);
            toast.error('Lỗi upload: ' + error.message);
          } else if (result.event === 'success') {
            console.log('✅ Upload success:', result.info.secure_url);
            setFormData(prev => ({ ...prev, coverImage: result.info.secure_url }));
            toast.success('Tải ảnh lên thành công');
          }
        }
      );
      console.log('✅ Widget created, opening...');
      widget.open();
    } catch (err) {
      console.error('❌ Widget error:', err);
      toast.error('Lỗi mở widget: ' + err.message);
    }
  };

  // Handlers
  const handleOpenModal = (book = null) => {
    setFormErrors({});
    if (book) {
      setCurrentBookId(book._id || book.id);
      setFormData({
        ...book,
        price: book.price?.toString() || '',
        category: book.category?.name || book.category || (categoriesList[0] || ''),
        originalPrice: book.originalPrice ? book.originalPrice.toString() : '',
        stock: book.stock?.toString() || '',
        isFlashSale: book.isFlashSale || false
      });
    } else {
      setCurrentBookId(null);
      setFormData({
        title: '',
        author: '',
        price: '',
        originalPrice: '',
        category: categoriesList[0] || '',
        description: '',
        coverImage: '',
        isBestSeller: false,
        stock: '',
        isFlashSale: false
      });
    }
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setCurrentBookId(null);
  };

  const validateForm = () => {
    const errors = {};
    if (!formData.title?.trim()) errors.title = 'Tên sách không được rỗng';
    if (!formData.author?.trim()) errors.author = 'Tên tác giả không được rỗng';
    
    const priceNum = Number(formData.price);
    if (!formData.price || isNaN(priceNum) || priceNum <= 0) {
      errors.price = 'Giá bán phải là số dương';
    }
    
    if (formData.originalPrice) {
      const origNum = Number(formData.originalPrice);
      if (isNaN(origNum) || origNum <= 0) {
        errors.originalPrice = 'Giá gốc phải là số dương';
      }
    }
    
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    const payload = {
      ...formData,
      price: Number(formData.price),
      originalPrice: formData.originalPrice ? Number(formData.originalPrice) : undefined,
      stock: formData.stock === '' ? 0 : Number(formData.stock),
    };

    if (currentBookId) {
      updateMutation.mutate({ id: currentBookId, data: payload });
    } else {
      createMutation.mutate(payload);
    }
  };

  const handleDelete = () => {
    if (deleteConfirmId !== null) {
      deleteMutation.mutate(deleteConfirmId);
    }
  };

  return (
    <div className="space-y-6 relative">
      {/* 1. Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
          <BookOpen size={24} className="text-blue-500" /> Quản lý sách
        </h1>
        <button 
          onClick={() => handleOpenModal()} 
          className="flex items-center justify-center gap-2 px-5 py-2.5 bg-blue-500 text-white font-semibold rounded-xl hover:bg-blue-600 transition shadow-lg shadow-blue-200 active:scale-95"
        >
          <Plus size={18} /> Thêm sách
        </button>
      </div>

      {/* 2. Toolbar */}
      <div className="bg-white rounded-2xl p-4 border border-slate-100 shadow-sm flex flex-col sm:flex-row items-center gap-4 justify-between">
        <div className="flex flex-col sm:flex-row items-center gap-4 w-full sm:w-auto">
          <div className="relative w-full sm:w-72">
            <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input 
              type="text" 
              placeholder="Tìm kiếm sách, tác giả..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <select 
            value={filterCategory} 
            onChange={(e) => {
              setFilterCategory(e.target.value);
              setPage(1);
            }}
            className="w-full sm:w-48 px-4 py-2 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
          >
            <option value="">Tất cả danh mục</option>
            {categoriesList.map(cat => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>
          <button
            onClick={() => setFilterOutOfStock(prev => !prev)}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold border transition whitespace-nowrap ${
              filterOutOfStock
                ? 'bg-red-500 text-white border-red-500 shadow-md shadow-red-100'
                : 'bg-white text-slate-600 border-slate-200 hover:border-red-300 hover:text-red-500'
            }`}
          >
            ⚠️ Lọc sách hết hàng
          </button>
        </div>
        <div className="text-sm font-medium text-slate-500 bg-slate-50 px-4 py-2 rounded-lg border border-slate-100">
          Tổng số: <span className="font-bold text-blue-600">{totalResults}</span> kết quả
        </div>
      </div>

      {/* 3. Table */}
      <div className="bg-white border border-slate-100 rounded-2xl shadow-sm overflow-hidden min-h-[400px] flex flex-col">
        {isLoadingBooks ? (
          <div className="flex-1 flex flex-col items-center justify-center text-blue-500 py-12">
            <Loader2 size={40} className="animate-spin mb-4" />
            <p className="text-slate-500 font-medium animate-pulse">Đang nạp danh sách tựa sách...</p>
          </div>
        ) : (
          <div className="overflow-x-auto flex-1">
            <table className="w-full text-left border-collapse min-w-[800px]">
              <thead>
                <tr className="bg-slate-50 text-slate-500 text-xs uppercase tracking-wider">
                  <th className="px-6 py-4 font-semibold w-24">Ảnh bìa</th>
                  <th className="px-6 py-4 font-semibold">Tên sách & Tác giả</th>
                  <th className="px-6 py-4 font-semibold">Danh mục</th>
                  <th className="px-6 py-4 font-semibold">Giá bán</th>
                  <th className="px-6 py-4 font-semibold text-center">Trạng thái</th>
                  <th className="px-6 py-4 font-semibold text-right w-28">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {books.length > 0 ? (
                  books.map((book) => {
                    const bId = book._id || book.id;
                    return (
                    <tr key={bId} className="hover:bg-slate-50/70 transition">
                      <td className="px-6 py-3">
                        <div className="w-10 h-14 bg-slate-100 rounded overflow-hidden shadow-sm shrink-0">
                          {book.coverImage ? (
                            <img src={book.coverImage} alt={book.title} className="w-full h-full object-cover" />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-slate-300"><ImageIcon size={16} /></div>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-3">
                        <p className="text-sm font-bold text-slate-900 line-clamp-1">{book.title}</p>
                        <p className="text-xs text-slate-500 mt-0.5 line-clamp-1">{book.author}</p>
                      </td>
                      <td className="px-6 py-3">
                        <span className="inline-flex px-2 py-1 text-xs font-medium bg-slate-100 text-slate-700 rounded-lg whitespace-nowrap">
                          {book.category?.name || book.category}
                        </span>
                      </td>
                      <td className="px-6 py-3">
                        <div className="flex flex-col">
                          <span className="text-sm font-bold text-blue-600">{formatVND(book.price)}</span>
                          {book.originalPrice && book.originalPrice > book.price && (
                            <span className="text-xs text-slate-400 line-through">{formatVND(book.originalPrice)}</span>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-3 text-center">
                        {book.isBestSeller ? (
                          <span className="inline-flex items-center px-2 py-1 bg-red-50 text-red-600 border border-red-100 text-[10px] font-bold uppercase rounded-full tracking-wider">
                            Bán chạy
                          </span>
                        ) : (
                          <span className="text-slate-300">-</span>
                        )}
                      </td>
                      <td className="px-6 py-3 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button 
                            onClick={() => handleOpenModal(book)}
                            className="w-8 h-8 rounded-full flex items-center justify-center text-blue-500 hover:bg-blue-50 transition" 
                            title="Sửa"
                          >
                            <Edit2 size={16} />
                          </button>
                          <button 
                            onClick={() => setDeleteConfirmId(bId)}
                            className="w-8 h-8 rounded-full flex items-center justify-center text-red-500 hover:bg-red-50 transition" 
                            title="Xoá"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  )})
                ) : (
                  <tr>
                    <td colSpan={6} className="px-6 py-12 text-center text-slate-500">
                      Không tìm thấy sách nào phù hợp.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* 4. Add/Edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={handleCloseModal}></div>
          <div className="bg-white rounded-3xl shadow-xl w-full max-w-2xl relative z-10 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-6 border-b border-slate-100 sticky top-0 bg-white z-10 px-8">
              <h2 className="text-xl font-bold text-slate-900">
                {currentBookId ? 'Chỉnh sửa sách' : 'Thêm sách mới'}
              </h2>
              <button 
                disabled={createMutation.isPending || updateMutation.isPending}
                onClick={handleCloseModal} 
                className="text-slate-400 hover:text-slate-600 hover:bg-slate-100 p-2 rounded-full transition"
              >
                <X size={20} />
              </button>
            </div>
            
            <form onSubmit={handleSubmit} className="p-8 space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div className="sm:col-span-2">
                  <label className="block text-sm font-medium text-slate-700 mb-1">Tên sách <span className="text-red-500">*</span></label>
                  <input 
                    type="text" 
                    value={formData.title}
                    onChange={e => setFormData({...formData, title: e.target.value})}
                    placeholder="Ví dụ: Đắc Nhân Tâm"
                    className={`w-full px-4 py-2.5 border rounded-xl focus:outline-none focus:ring-2 text-sm ${formErrors.title ? 'border-red-500 focus:ring-red-200' : 'border-slate-200 focus:ring-blue-500'}`}
                  />
                  {formErrors.title && <p className="text-red-500 text-xs mt-1">{formErrors.title}</p>}
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-sm font-medium text-slate-700 mb-1">Tác giả <span className="text-red-500">*</span></label>
                  <input 
                    type="text" 
                    value={formData.author}
                    onChange={e => setFormData({...formData, author: e.target.value})}
                    placeholder="Tên tác giả"
                    className={`w-full px-4 py-2.5 border rounded-xl focus:outline-none focus:ring-2 text-sm ${formErrors.author ? 'border-red-500 focus:ring-red-200' : 'border-slate-200 focus:ring-blue-500'}`}
                  />
                  {formErrors.author && <p className="text-red-500 text-xs mt-1">{formErrors.author}</p>}
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Giá bán (VND) <span className="text-red-500">*</span></label>
                  <input 
                    type="number" 
                    value={formData.price}
                    onChange={e => setFormData({...formData, price: e.target.value})}
                    placeholder="Ví dụ: 125000"
                    className={`w-full px-4 py-2.5 border rounded-xl focus:outline-none focus:ring-2 text-sm ${formErrors.price ? 'border-red-500 focus:ring-red-200' : 'border-slate-200 focus:ring-blue-500'}`}
                  />
                  {formErrors.price && <p className="text-red-500 text-xs mt-1">{formErrors.price}</p>}
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Giá gốc (VND)</label>
                  <input 
                    type="number" 
                    value={formData.originalPrice}
                    onChange={e => setFormData({...formData, originalPrice: e.target.value})}
                    placeholder="Không bắt buộc"
                    className={`w-full px-4 py-2.5 border rounded-xl focus:outline-none focus:ring-2 text-sm ${formErrors.originalPrice ? 'border-red-500 focus:ring-red-200' : 'border-slate-200 focus:ring-blue-500'}`}
                  />
                  {formErrors.originalPrice && <p className="text-red-500 text-xs mt-1">{formErrors.originalPrice}</p>}
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Danh mục</label>
                  <select 
                    value={formData.category}
                    onChange={e => setFormData({...formData, category: e.target.value})}
                    className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm bg-white"
                  >
                    <option value="" disabled>--- Chọn danh mục ---</option>
                    {categoriesList.map(cat => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Ảnh bìa sách</label>
                  <div className="flex items-center gap-4">
                    {formData.coverImage ? (
                      <div className="relative w-20 h-28 rounded-lg overflow-hidden border border-slate-200 shrink-0 shadow-sm">
                        <img src={formData.coverImage} alt="Cover preview" className="w-full h-full object-cover" />
                        <button 
                          type="button"
                          onClick={() => setFormData({...formData, coverImage: ''})}
                          className="absolute top-1 right-1 bg-white/90 p-1 rounded-full text-red-500 hover:bg-red-100 transition shadow-sm"
                          title="Xóa ảnh"
                        >
                          <X size={14} />
                        </button>
                      </div>
                    ) : (
                      <div className="w-20 h-28 rounded-lg border-2 border-dashed border-slate-200 flex flex-col items-center justify-center text-slate-400 bg-slate-50 shrink-0">
                        <ImageIcon size={24} className="mb-2 opacity-50" />
                        <span className="text-[10px] font-medium">Trống</span>
                      </div>
                    )}
                    <div className="flex-1">
                      <button
                        type="button"
                        onClick={openCloudinaryWidget}
                        className="inline-flex items-center gap-2 px-4 py-2 border border-slate-200 rounded-xl text-sm font-medium transition bg-white text-slate-700 hover:bg-slate-50 hover:border-slate-300 cursor-pointer"
                      >
                        <ImageIcon size={16} />
                        Chọn ảnh từ máy tính
                      </button>
                      <p className="text-xs text-slate-400 mt-2">Dung lượng tối đa 5MB.<br/>Định dạng: JPG, PNG, WEBP.</p>
                    </div>
                  </div>
                </div>
                
                <div className="sm:col-span-2">
                  <label className="block text-sm font-medium text-slate-700 mb-1">Mô tả sách</label>
                  <textarea 
                    rows={3}
                    value={formData.description}
                    onChange={e => setFormData({...formData, description: e.target.value})}
                    placeholder="Nhập mô tả hoặc giới thiệu ngắn..."
                    className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm resize-none"
                  ></textarea>
                </div>

                <div className="sm:col-span-2">
                  <label className="flex items-center gap-2 cursor-pointer bg-slate-50 p-3 rounded-xl border border-slate-100 w-max">
                    <input 
                      type="checkbox" 
                      checked={formData.isBestSeller}
                      onChange={e => setFormData({...formData, isBestSeller: e.target.checked})}
                      className="w-4 h-4 text-blue-600 rounded border-slate-300 focus:ring-blue-500 accent-blue-600"
                    />
                    <span className="text-sm font-medium text-slate-700">Đánh dấu sách Bán chạy (Best Seller)</span>
                  </label>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Số lượng tồn kho</label>
                  <input
                    type="number"
                    min="0"
                    value={formData.stock}
                    onChange={e => setFormData({...formData, stock: e.target.value})}
                    placeholder="Ví dụ: 50"
                    className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="flex items-center gap-2 cursor-pointer bg-slate-50 p-3 rounded-xl border border-slate-100 w-max">
                    <input
                      type="checkbox"
                      checked={formData.isFlashSale}
                      onChange={e => setFormData({...formData, isFlashSale: e.target.checked})}
                      className="w-4 h-4 text-blue-600 rounded border-slate-300 focus:ring-blue-500 accent-blue-600"
                    />
                    <span className="text-sm font-medium text-slate-700">Đánh dấu Flash Sale</span>
                  </label>
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-6 border-t border-slate-100 mt-6">
                <button 
                  type="button" 
                  disabled={createMutation.isPending || updateMutation.isPending}
                  onClick={handleCloseModal}
                  className="px-6 py-2.5 text-slate-600 font-medium hover:bg-slate-100 rounded-xl transition disabled:opacity-50"
                >
                  Huỷ bỏ
                </button>
                <button 
                  type="submit" 
                  disabled={createMutation.isPending || updateMutation.isPending || isUploadingImage}
                  className="flex items-center gap-2 px-6 py-2.5 bg-blue-500 text-white font-semibold rounded-xl hover:bg-blue-600 shadow-lg shadow-blue-200 transition disabled:opacity-70 disabled:cursor-not-allowed"
                >
                  {(createMutation.isPending || updateMutation.isPending || isUploadingImage) && <Loader2 size={16} className="animate-spin" />}
                  {isUploadingImage ? 'Đang tải lên...' : (currentBookId ? 'Lưu thay đổi' : 'Thêm mới')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 5. Delete Confirm Dialog */}
      {deleteConfirmId !== null && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={() => setDeleteConfirmId(null)}></div>
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-sm relative z-10 p-6 text-center animate-in zoom-in-95 duration-200">
            <div className="w-16 h-16 bg-red-50 text-red-500 rounded-full flex items-center justify-center mx-auto mb-4">
              <AlertTriangle size={32} />
            </div>
            <h3 className="text-lg font-bold text-slate-900 mb-2">Xác nhận xoá sách</h3>
            <p className="text-sm text-slate-500 mb-6">Hành động này không thể hoàn tác. Bạn có chắc chắn muốn xoá cuốn sách này khỏi hệ thống?</p>
            <div className="flex items-center justify-center gap-3">
              <button 
                disabled={deleteMutation.isPending}
                onClick={() => setDeleteConfirmId(null)}
                className="flex-1 py-2.5 text-slate-600 font-medium hover:bg-slate-100 border border-slate-200 rounded-xl transition disabled:opacity-50"
              >
                Huỷ
              </button>
              <button 
                disabled={deleteMutation.isPending}
                onClick={handleDelete}
                className="flex-1 flex items-center justify-center gap-2 py-2.5 bg-red-500 text-white font-semibold rounded-xl hover:bg-red-600 shadow-lg shadow-red-200 transition disabled:opacity-70 disabled:cursor-not-allowed"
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
