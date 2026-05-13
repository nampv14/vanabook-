import { useState, useMemo, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { SlidersHorizontal, X, ChevronDown, ChevronUp } from 'lucide-react';
import { Helmet } from 'react-helmet-async';
import { useQuery } from '@tanstack/react-query';
import apiClient from '../services/apiClient';
import BookCard from '../components/BookCard';
import BookCardSkeleton from '../components/BookCardSkeleton';
import { useBooks } from '../hooks/useBooks';

const PRICE_RANGES = [
  { label: 'Tất cả', min: 0, max: Infinity },
  { label: 'Dưới 100.000đ', min: 0, max: 100000 },
  { label: '100.000đ – 200.000đ', min: 100000, max: 200000 },
  { label: '200.000đ – 300.000đ', min: 200000, max: 300000 },
  { label: 'Trên 300.000đ', min: 300000, max: Infinity },
];

const SORT_OPTIONS = [
  { label: 'Mặc định', value: 'default' },
  { label: 'Mới nhất', value: 'newest' },
  { label: 'Giá: Tăng dần', value: 'price-asc' },
  { label: 'Giá: Giảm dần', value: 'price-desc' },
  { label: 'Đánh giá cao nhất', value: 'rating' },
];

function Sidebar({ categories, selectedCat, setSelectedCat, priceRange, setPriceRange, hasFilters, clearFilters, catOpen, setCatOpen, priceOpen, setPriceOpen }) {
  return (
    <aside className="w-full space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="font-bold text-slate-900 dark:text-slate-100 text-lg">Bộ lọc</h2>
        {hasFilters && (
          <button onClick={clearFilters} className="text-xs text-blue-500 flex items-center gap-1 hover:text-blue-700">
            <X size={12} /> Xóa lọc
          </button>
        )}
      </div>

      {/* Category filter */}
      <div className="border border-slate-100 dark:border-slate-700 rounded-2xl overflow-hidden">
        <button
          className="w-full flex items-center justify-between p-4 text-sm font-semibold text-slate-700 dark:text-slate-300 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
          onClick={() => setCatOpen((v) => !v)}
        >
          Thể loại {catOpen ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
        </button>
        {catOpen && (
          <div className="p-3 space-y-1 bg-white dark:bg-slate-900">
            <button
              onClick={() => setSelectedCat('')}
              className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors ${!selectedCat ? 'bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 font-medium' : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800'}`}
            >
              Tất cả
            </button>
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCat(cat)}
                className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors ${selectedCat === cat ? 'bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 font-medium' : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800'}`}
              >
                {cat}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Price filter */}
      <div className="border border-slate-100 dark:border-slate-700 rounded-2xl overflow-hidden">
        <button
          className="w-full flex items-center justify-between p-4 text-sm font-semibold text-slate-700 dark:text-slate-300 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
          onClick={() => setPriceOpen((v) => !v)}
        >
          Khoảng giá {priceOpen ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
        </button>
        {priceOpen && (
          <div className="p-3 space-y-1 bg-white dark:bg-slate-900">
            {PRICE_RANGES.map((range) => (
              <button
                key={range.label}
                onClick={() => setPriceRange(range)}
                className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors ${priceRange.label === range.label ? 'bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 font-medium' : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800'}`}
              >
                {range.label}
              </button>
            ))}
          </div>
        )}
      </div>
    </aside>
  );
}

export default function Shop() {
  const [sort, setSort] = useState('default');
  const [searchParams] = useSearchParams();
  const search = (searchParams.get('q') || '').toLowerCase();
  const [selectedCat, setSelectedCat] = useState('');
  const [priceRange, setPriceRange] = useState(PRICE_RANGES[0]);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [catOpen, setCatOpen] = useState(true);
  const [priceOpen, setPriceOpen] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 12;

  useEffect(() => {
    const q = searchParams.get('cat') || '';
    setSelectedCat(q);
  }, [searchParams]);

  // Reset page to 1 when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [search, selectedCat, priceRange, sort]);

  const { data: books, loading, isError, error, totalPages } = useBooks({
    q: search || undefined,
    category: selectedCat || undefined,
    sort: sort !== 'default' ? sort : undefined,
    minPrice: priceRange.min > 0 ? priceRange.min : undefined,
    maxPrice: priceRange.max < Infinity ? priceRange.max : undefined,
    page: currentPage,
    limit: itemsPerPage
  });

  const { data: categoriesData } = useQuery({
    queryKey: ['categories'],
    queryFn: async () => {
      const res = await apiClient.get('/api/categories');
      return res.data;
    },
    staleTime: 5 * 60 * 1000,
  });
  const categories = (categoriesData?.data || []).map(c => c.name);

  const clearFilters = () => { setSelectedCat(''); setPriceRange(PRICE_RANGES[0]); setSort('default'); };
  const hasFilters = selectedCat || priceRange.min > 0 || priceRange.max < Infinity;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <Helmet>
        <title>Cửa Hàng Sách | Vana Bookstore</title>
        <meta name="description" content="Khám phá hàng ngàn cuốn sách đa dạng thể loại: Lịch sử, Kinh tế, Tiểu thuyết, Kỹ năng, Khoa học..." />
      </Helmet>

      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">Cửa hàng</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          {search ? `Kết quả tìm kiếm cho "${search}"` : 'Khám phá tất cả đầu sách'}
        </p>
      </div>

      <div className="flex gap-8">
        {/* Desktop sidebar */}
        <div className="hidden lg:block shrink-0 w-56 sticky top-24 self-start">
          <Sidebar
            categories={categories} selectedCat={selectedCat} setSelectedCat={setSelectedCat}
            priceRange={priceRange} setPriceRange={setPriceRange} hasFilters={hasFilters}
            clearFilters={clearFilters} catOpen={catOpen} setCatOpen={setCatOpen}
            priceOpen={priceOpen} setPriceOpen={setPriceOpen}
          />
        </div>

        {/* Main content */}
        <div className="flex-1 min-w-0">
          {/* Toolbar */}
          <div className="flex items-center justify-between mb-5 gap-3">
            <button
              className="lg:hidden flex items-center gap-2 px-4 py-2 border border-slate-200 dark:border-slate-700 rounded-full text-sm font-medium text-slate-700 dark:text-slate-300 hover:border-blue-300 dark:hover:border-blue-600 dark:bg-slate-800"
              onClick={() => setSidebarOpen(true)}
            >
              <SlidersHorizontal size={14} /> Bộ lọc
            </button>
            <div className="flex items-center gap-2 ml-auto">
              <label className="text-xs text-slate-500 dark:text-slate-400 hidden sm:block">Sắp xếp:</label>
              <select
                value={sort}
                onChange={(e) => setSort(e.target.value)}
                className="text-sm border border-slate-200 dark:border-slate-700 rounded-full px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white dark:bg-slate-800 dark:text-slate-300"
              >
                {SORT_OPTIONS.map((o) => (<option key={o.value} value={o.value}>{o.label}</option>))}
              </select>
            </div>
          </div>

          {loading ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-4">
              {Array.from({ length: 8 }).map((_, i) => (<BookCardSkeleton key={i} />))}
            </div>
          ) : isError ? (
            <div className="text-center py-20 bg-red-50 dark:bg-red-900/20 rounded-2xl border border-red-100 dark:border-red-800 mt-4">
              <p className="text-4xl mb-3">⚠️</p>
              <h3 className="text-lg font-bold text-red-800 dark:text-red-400 mb-2">Đã xảy ra lỗi khi tải dữ liệu</h3>
              <p className="text-red-600 dark:text-red-400 mb-4">{error?.message || 'Vui lòng kiểm tra lại kết nối mạng'}</p>
              <button onClick={() => window.location.reload()} className="px-4 py-2 bg-red-600 text-white text-sm font-medium rounded-lg hover:bg-red-700 transition">Thử lại</button>
            </div>
          ) : books.length === 0 ? (
            <div className="text-center py-20">
              <p className="text-4xl mb-3">📚</p>
              <p className="text-slate-500 dark:text-slate-400">Không tìm thấy sách phù hợp.</p>
              <button onClick={clearFilters} className="mt-4 text-blue-500 text-sm underline">Xóa bộ lọc</button>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-4">
                {books.map((book) => <BookCard key={book._id || book.id} book={book} />)}
              </div>
              
              {totalPages > 1 && (
                <div className="flex flex-wrap items-center justify-center gap-2 mt-10">
                  <button
                    onClick={() => { setCurrentPage(p => Math.max(1, p - 1)); window.scrollTo({top: 0, behavior: 'smooth'}); }}
                    disabled={currentPage === 1}
                    className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-sm font-medium text-slate-600 dark:text-slate-400 disabled:opacity-50 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
                  >
                    Trước
                  </button>
                  {Array.from({ length: totalPages }).map((_, i) => (
                    <button
                      key={i}
                      onClick={() => { setCurrentPage(i + 1); window.scrollTo({top: 0, behavior: 'smooth'}); }}
                      className={`min-w-[36px] h-9 flex items-center justify-center rounded-lg text-sm font-medium transition-colors ${
                        currentPage === i + 1
                          ? 'bg-blue-500 text-white border border-blue-500'
                          : 'border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800'
                      }`}
                    >
                      {i + 1}
                    </button>
                  ))}
                  <button
                    onClick={() => { setCurrentPage(p => Math.min(totalPages, p + 1)); window.scrollTo({top: 0, behavior: 'smooth'}); }}
                    disabled={currentPage === totalPages}
                    className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-sm font-medium text-slate-600 dark:text-slate-400 disabled:opacity-50 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
                  >
                    Sau
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* Mobile sidebar overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-black/30 backdrop-blur-sm" onClick={() => setSidebarOpen(false)} />
          <div className="absolute left-0 top-0 bottom-0 w-72 bg-white dark:bg-slate-900 p-5 overflow-y-auto shadow-xl">
            <div className="flex items-center justify-between mb-4">
              <span className="font-bold text-slate-900 dark:text-slate-100">Bộ lọc</span>
              <button onClick={() => setSidebarOpen(false)} className="text-slate-500 dark:text-slate-400"><X size={20} /></button>
            </div>
            <Sidebar
              categories={categories} selectedCat={selectedCat} setSelectedCat={setSelectedCat}
              priceRange={priceRange} setPriceRange={setPriceRange} hasFilters={hasFilters}
              clearFilters={clearFilters} catOpen={catOpen} setCatOpen={setCatOpen}
              priceOpen={priceOpen} setPriceOpen={setPriceOpen}
            />
            <button
              onClick={() => setSidebarOpen(false)}
              className="mt-6 w-full py-3 bg-blue-500 text-white font-semibold rounded-full hover:bg-blue-600 transition-colors"
            >
              Xem kết quả
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
