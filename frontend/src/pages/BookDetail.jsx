import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { ShoppingCart, Star, Tag, ChevronRight, Minus, Plus, ArrowLeft, User, Send, Loader2, Heart, Share2, Truck, ShieldCheck } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { Helmet } from 'react-helmet-async';
import { bookService } from '../services/bookService';
import { useBooks } from '../hooks/useBooks';
import BookCard from '../components/BookCard';
import apiClient from '../services/apiClient';

export default function BookDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const { user } = useAuth();
  const [quantity, setQuantity] = useState(1);
  const [activeDetailTab, setActiveDetailTab] = useState('details');
  const [reviewForm, setReviewForm] = useState({ rating: 5, content: '' });
  const [reviews, setReviews] = useState([]);
  const [reviewsLoading, setReviewsLoading] = useState(false);
  const [reviewSubmitting, setReviewSubmitting] = useState(false);
  const [reviewError, setReviewError] = useState('');
  const [reviewSuccess, setReviewSuccess] = useState(false);

  // Reset quantity to 1 and scroll to top when id changes
  useEffect(() => {
    setQuantity(1);
    window.scrollTo(0, 0);
  }, [id]);

  // Fetch reviews từ API thật
  useEffect(() => {
    if (!id) return;
    const fetchReviews = async () => {
      setReviewsLoading(true);
      try {
        const res = await apiClient.get(`/api/reviews/book/${id}`);
        if (res.data.success) setReviews(res.data.data);
      } catch (err) {
        console.error('Fetch reviews error:', err);
      } finally {
        setReviewsLoading(false);
      }
    };
    fetchReviews();
  }, [id]);

  // MongoDB dùng string ObjectId, không parseInt
  const bookId = id;

  const {
    data: bookResponse,
    isLoading: loadingBook,
    isError: isBookError
  } = useQuery({
    queryKey: ['book', bookId],
    queryFn: () => bookService.getBookById(bookId),
  });

  // API trả về { success: true, data: {...} }
  const book = bookResponse?.data ?? null;

  const { data: allBooks } = useBooks();

  if (loadingBook) {
    return (
      <div className="container mx-auto px-4 py-24 flex justify-center items-center min-h-[50vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  if (isBookError || !book) {
    return (
      <div className="container mx-auto px-4 py-24 flex flex-col items-center justify-center text-center">
        <h1 className="text-6xl font-black text-slate-800 mb-4">404</h1>
        <h2 className="text-2xl font-bold text-slate-700 mb-2">Không tìm thấy sách</h2>
        <p className="text-slate-500 mb-8 max-w-md">
          Có vẻ như cuốn sách bạn đang tìm kiếm không tồn tại hoặc đã bị gỡ bỏ.
        </p>
        <Link 
          to="/" 
          className="inline-flex items-center gap-2 px-6 py-3 bg-blue-500 text-white font-medium rounded-xl hover:bg-blue-600 transition-colors"
        >
          <ArrowLeft size={18} />
          Về trang chủ
        </Link>
      </div>
    );
  }

  const discount = book.originalPrice
    ? Math.round((1 - book.price / book.originalPrice) * 100)
    : 0;

  const handleDecreaseQuantity = () => {
    if (quantity > 1) setQuantity((prev) => prev - 1);
  };

  const handleIncreaseQuantity = () => {
    setQuantity((prev) => prev + 1);
  };

  const handleAddToCart = () => {
    addToCart(book, quantity);
  };

  const handleBuyNow = () => {
    addToCart(book, quantity);
    navigate('/checkout');
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!user || !reviewForm.content.trim() || reviewSubmitting) return;
    setReviewError('');
    setReviewSubmitting(true);
    try {
      const res = await apiClient.post('/api/reviews', {
        bookId: id,
        rating: reviewForm.rating,
        content: reviewForm.content
      });
      if (res.data.success) {
        setReviews(prev => [res.data.data, ...prev]);
        setReviewForm({ rating: 5, content: '' });
        setReviewSuccess(true);
        setTimeout(() => setReviewSuccess(false), 3000);
      }
    } catch (err) {
      setReviewError(err.response?.data?.message || 'Không thể gửi đánh giá, vui lòng thử lại.');
    } finally {
      setReviewSubmitting(false);
    }
  };

  // Tính toán rating phân bổ
  const totalReviews = reviews.length;
  const ratingCounts = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
  let sumRating = 0;
  reviews.forEach(r => {
    ratingCounts[r.rating] += 1;
    sumRating += r.rating;
  });
  const avgRating = totalReviews > 0 ? (sumRating / totalReviews).toFixed(1) : 0;

  // Lọc sách liên quan: cùng thể loại, trừ cuốn hiện tại, lấy tối đa 4 cuốn
  const bookCatId = typeof book?.category === 'object' ? book?.category?._id : book?.category;
  const relatedBooks = allBooks
    ? allBooks.filter((b) => {
        const bCatId = typeof b.category === 'object' ? b.category?._id : b.category;
        return String(bCatId) === String(bookCatId) && String(b._id) !== String(book?._id);
      }).slice(0, 4)
    : [];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 md:py-16">
      <Helmet>
        <title>{book.title} - {book.author} | Vana Bookstore</title>
        <meta name="description" content={`Mua sách ${book.title} của tác giả ${book.author} với giá ưu đãi tại Vana Bookstore.`} />
      </Helmet>
      
      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-sm text-slate-500 mb-8 overflow-x-auto whitespace-nowrap pb-2">
        <Link to="/" className="hover:text-blue-500 transition-colors">
          Trang chủ
        </Link>
        <ChevronRight size={14} className="text-slate-400" />
        <Link to="/shop" className="hover:text-blue-500 transition-colors">
          Cửa hàng
        </Link>
        <ChevronRight size={14} className="text-slate-400" />
        <span className="text-slate-800 font-medium">{book.title}</span>
      </nav>

      {/* Main Detail Section - 3 cột */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm mb-10 overflow-hidden">
        <div className="flex flex-col lg:flex-row">

          {/* Cột 1: Ảnh bìa */}
          <div className="lg:w-72 xl:w-80 shrink-0 bg-slate-50 flex items-center justify-center p-6 border-b lg:border-b-0 lg:border-r border-slate-100">
            <div className="relative w-full max-w-[220px] mx-auto">
              <div className="aspect-[3/4] rounded-xl overflow-hidden shadow-lg">
                <img
                  src={book.coverImage}
                  alt={book.title}
                  className="w-full h-full object-cover"
                />
              </div>
              {book.isBestSeller && (
                <span className="absolute top-2 left-2 px-2.5 py-1 bg-blue-500 text-white text-xs font-semibold rounded-full shadow">
                  Bán chạy
                </span>
              )}
              {discount > 0 && (
                <span className="absolute top-2 right-2 px-2.5 py-1 bg-red-500 text-white text-xs font-semibold rounded-full shadow">
                  -{discount}%
                </span>
              )}
            </div>
          </div>

          {/* Cột 2: Thông tin sách */}
          <div className="flex-1 min-w-0 p-6 lg:p-8 border-b lg:border-b-0 lg:border-r border-slate-100">
            {/* Category */}
            <span className="inline-flex items-center gap-1.5 text-xs text-blue-600 font-semibold mb-3 bg-blue-50 px-3 py-1 rounded-full">
              <Tag size={12} /> {book.category?.name || book.category}
            </span>

            {/* Tên sách */}
            <h1 className="text-xl md:text-2xl font-bold text-slate-900 leading-tight mb-2">
              {book.title}
            </h1>

            {/* Tác giả + Rating */}
            <div className="flex flex-wrap items-center gap-3 mb-4 text-sm text-slate-500">
              <span>Tác giả: <span className="font-semibold text-slate-700">{book.author}</span></span>
              <span className="text-slate-200">|</span>
              <div className="flex items-center gap-1">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star key={i} size={13} className={i < Math.round(book.rating || 0) ? 'text-amber-400 fill-amber-400' : 'text-slate-200 fill-slate-200'} />
                ))}
                <span className="ml-1 text-slate-500 text-xs">({reviews.length} đánh giá)</span>
              </div>
            </div>

            {/* Mô tả sách */}
            <div className="mb-6">
              <h3 className="text-sm font-semibold text-slate-700 mb-2">Mô tả sách</h3>
              <p className="text-sm text-slate-600 leading-relaxed line-clamp-6">
                {book.description || 'Chưa có mô tả cho cuốn sách này.'}
              </p>
            </div>

            {/* Giao hàng + Thanh toán */}
            <div className="grid grid-cols-2 gap-3">
              <div className="flex items-start gap-2.5 p-3 bg-slate-50 rounded-xl">
                <Truck size={18} className="text-blue-500 shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs font-semibold text-slate-700">Miễn phí</p>
                  <p className="text-xs text-slate-500">Giao cho đơn trên 200k</p>
                </div>
              </div>
              <div className="flex items-start gap-2.5 p-3 bg-slate-50 rounded-xl">
                <ShieldCheck size={18} className="text-green-500 shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs font-semibold text-slate-700">Thanh Toán</p>
                  <p className="text-xs text-slate-500">100% An Toàn</p>
                </div>
              </div>
            </div>
          </div>

          {/* Cột 3: Panel mua hàng */}
          <div className="lg:w-64 xl:w-72 shrink-0 p-6 flex flex-col gap-4">
            {/* Giá */}
            <div>
              <div className="flex items-baseline gap-2 flex-wrap">
                <span className="text-2xl font-black text-blue-600">
                  {book.price.toLocaleString('vi-VN')}đ
                </span>
                {book.originalPrice && book.originalPrice > book.price && (
                  <span className="text-sm text-slate-400 line-through">
                    {book.originalPrice.toLocaleString('vi-VN')}đ
                  </span>
                )}
              </div>
              {book.originalPrice && book.originalPrice > book.price && (
                <p className="text-xs text-green-600 font-medium mt-0.5">
                  Tiết kiệm {(book.originalPrice - book.price).toLocaleString('vi-VN')}đ
                </p>
              )}
            </div>

            {/* Số lượng */}
            <div>
              <p className="text-xs font-semibold text-slate-500 uppercase mb-2">Số Lượng</p>
              <div className="flex items-center border border-slate-200 rounded-xl w-fit">
                <button
                  type="button"
                  onClick={handleDecreaseQuantity}
                  disabled={quantity <= 1}
                  className="w-10 h-10 flex items-center justify-center text-slate-500 hover:text-blue-500 hover:bg-slate-50 transition-colors rounded-l-xl disabled:opacity-40"
                >
                  <Minus size={15} />
                </button>
                <div className="w-10 h-10 flex items-center justify-center font-semibold text-slate-800 border-x border-slate-200 text-sm">
                  {quantity}
                </div>
                <button
                  type="button"
                  onClick={handleIncreaseQuantity}
                  className="w-10 h-10 flex items-center justify-center text-slate-500 hover:text-blue-500 hover:bg-slate-50 transition-colors rounded-r-xl"
                >
                  <Plus size={15} />
                </button>
              </div>
            </div>

            {/* Tạm tính */}
            <div className="py-3 border-t border-b border-slate-100">
              <p className="text-xs text-slate-500 mb-1">Tạm tính</p>
              <p className="text-xl font-black text-slate-900">
                {(book.price * quantity).toLocaleString('vi-VN')}đ
              </p>
            </div>

            {/* Nút hành động */}
            <div className="flex flex-col gap-2.5">
              <button
                onClick={handleBuyNow}
                className="w-full h-11 flex items-center justify-center font-semibold text-sm rounded-xl bg-red-500 hover:bg-red-600 text-white transition-colors shadow-sm"
              >
                Mua ngay
              </button>
              <button
                onClick={handleAddToCart}
                className="w-full h-11 flex items-center justify-center gap-2 font-semibold text-sm rounded-xl border-2 border-blue-500 text-blue-600 hover:bg-blue-50 transition-colors"
              >
                <ShoppingCart size={16} /> Thêm vào giỏ
              </button>
              <button
                className="w-full h-10 flex items-center justify-center gap-2 font-medium text-sm rounded-xl border border-slate-200 text-slate-500 hover:bg-slate-50 transition-colors"
              >
                <Heart size={15} /> Thêm vào yêu thích
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs: Chi Tiết / Đánh Giá */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm mb-10 overflow-hidden">
        {/* Tab Header */}
        <div className="flex border-b border-slate-100">
          {[
            { id: 'details', label: 'Chi Tiết' },
            { id: 'reviews', label: `Đánh Giá (${totalReviews})` },
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveDetailTab(tab.id)}
              className={`px-6 py-4 text-sm font-semibold transition-colors relative ${
                activeDetailTab === tab.id
                  ? 'text-blue-600'
                  : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              {tab.label}
              {activeDetailTab === tab.id && (
                <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-500 rounded-full" />
              )}
            </button>
          ))}
        </div>

        {/* Tab: Chi Tiết */}
        {activeDetailTab === 'details' && (() => {
          // Tạo thông số giả nhưng đa dạng dựa trên ID sách
          const idSum = (book._id || '').split('').reduce((acc, c) => acc + c.charCodeAt(0), 0);
          const idx = Math.floor(idSum / 2) % 6; // 0-5, tối đa 2 sách cùng idx trong 12 sách
          const formatOptions = [
            { dinh_dang: 'Bìa mềm | 68 trang', thong_so: '14 × 20.5 × 0.5 cm | 95g' },
            { dinh_dang: 'Bìa cứng | 92 trang', thong_so: '16 × 24 × 0.8 cm | 180g' },
            { dinh_dang: 'Bìa mềm | 76 trang', thong_so: '13 × 19 × 0.6 cm | 110g' },
            { dinh_dang: 'Bìa cứng | 88 trang', thong_so: '15 × 22.5 × 0.7 cm | 155g' },
            { dinh_dang: 'Bìa mềm | 60 trang', thong_so: '14.5 × 20.5 × 0.5 cm | 85g' },
            { dinh_dang: 'Bìa cứng | 96 trang', thong_so: '16 × 24 × 0.8 cm | 200g' },
          ];
          const dateOptions = [
            '15/03/2021', '20/06/2022', '10/01/2023',
            '05/09/2020', '28/11/2022', '12/07/2021',
          ];
          const fmt = formatOptions[idx];
          const ngay_xb = dateOptions[idx];
          return (
            <div className="p-6 md:p-8">
              <table className="w-full max-w-xl">
                <tbody className="divide-y divide-slate-100">
                  {[
                    { label: 'Định Dạng', value: fmt.dinh_dang },
                    { label: 'Thông Số', value: fmt.thong_so },
                    { label: 'Ngày Xuất Bản', value: ngay_xb },
                    { label: 'Số Lượng', value: `${book.stock ?? 0} cuốn` },
                    { label: 'Ngôn Ngữ', value: 'Tiếng Việt' },
                  ].map(row => (
                    <tr key={row.label}>
                      <td className="py-3 pr-6 text-sm font-semibold text-slate-700 w-40 whitespace-nowrap">{row.label}</td>
                      <td className="py-3 text-sm text-slate-600">{row.value}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          );
        })()}

        {/* Tab: Đánh Giá */}
        {activeDetailTab === 'reviews' && (
          <div className="p-6 md:p-8">
            <div className="flex flex-col lg:flex-row gap-10">
              {/* Tóm tắt rating */}
              <div className="w-full lg:w-56 shrink-0">
                <div className="flex items-center gap-4 mb-5">
                  <div className="text-5xl font-black text-amber-500">{avgRating}</div>
                  <div className="flex flex-col">
                    <div className="flex items-center gap-1 text-amber-500 mb-1">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star key={i} size={16} className={i < Math.round(avgRating) ? 'fill-amber-500' : 'text-slate-200 fill-slate-200'} />
                      ))}
                    </div>
                    <span className="text-sm text-slate-500">{totalReviews} đánh giá</span>
                  </div>
                </div>
                <div className="space-y-2">
                  {[5, 4, 3, 2, 1].map(stars => {
                    const count = ratingCounts[stars];
                    const percent = totalReviews > 0 ? (count / totalReviews) * 100 : 0;
                    return (
                      <div key={stars} className="flex items-center gap-2 text-sm text-slate-600">
                        <span className="w-6 shrink-0 text-right font-medium">{stars}</span>
                        <Star size={11} className="text-amber-500 fill-amber-500 shrink-0" />
                        <div className="flex-1 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                          <div className="h-full bg-amber-400 rounded-full" style={{ width: `${percent}%` }} />
                        </div>
                        <span className="w-8 shrink-0 text-right text-slate-400 text-xs">{percent.toFixed(0)}%</span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Danh sách đánh giá + form */}
              <div className="flex-1 min-w-0">
                {user ? (
                  <form onSubmit={handleReviewSubmit} className="bg-slate-50 p-5 rounded-2xl border border-slate-100 mb-6">
                    <h3 className="font-semibold text-slate-800 mb-3 text-sm">Viết đánh giá của bạn</h3>
                    {reviewSuccess && (
                      <div className="mb-3 p-3 bg-green-50 border border-green-200 text-green-700 rounded-xl text-sm">✓ Đánh giá đã gửi!</div>
                    )}
                    {reviewError && (
                      <div className="mb-3 p-3 bg-red-50 border border-red-200 text-red-600 rounded-xl text-sm">⚠️ {reviewError}</div>
                    )}
                    <div className="mb-3">
                      <label className="block text-xs text-slate-500 mb-1.5 font-medium">Bạn chấm cuốn sách này mấy sao?</label>
                      <div className="flex gap-1.5">
                        {[1, 2, 3, 4, 5].map(star => (
                          <button key={star} type="button" onClick={() => setReviewForm(prev => ({ ...prev, rating: star }))} className="hover:scale-110 transition-transform">
                            <Star size={22} className={star <= reviewForm.rating ? 'text-amber-400 fill-amber-400' : 'text-slate-200 fill-slate-200'} />
                          </button>
                        ))}
                      </div>
                    </div>
                    <textarea
                      rows="3"
                      required
                      value={reviewForm.content}
                      onChange={(e) => setReviewForm(prev => ({ ...prev, content: e.target.value }))}
                      placeholder="Chia sẻ cảm nhận của bạn..."
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm resize-none"
                    />
                    <div className="flex justify-end mt-3">
                      <button type="submit" disabled={reviewSubmitting} className="flex items-center gap-2 px-5 py-2 bg-blue-500 text-white font-medium rounded-xl hover:bg-blue-600 text-sm disabled:opacity-60">
                        {reviewSubmitting ? <Loader2 size={14} className="animate-spin" /> : <Send size={14} />}
                        {reviewSubmitting ? 'Đang gửi...' : 'Gửi đánh giá'}
                      </button>
                    </div>
                  </form>
                ) : (
                  <div className="bg-slate-50 border border-slate-100 rounded-2xl p-5 text-center mb-6">
                    <User size={28} className="mx-auto text-slate-300 mb-2" />
                    <p className="text-slate-600 text-sm mb-3">Vui lòng đăng nhập để viết đánh giá.</p>
                    <button onClick={() => navigate('/auth', { state: { from: { pathname: window.location.pathname } } })} className="px-5 py-2 bg-blue-50 text-blue-600 font-semibold rounded-full hover:bg-blue-100 text-sm">
                      Đăng nhập ngay
                    </button>
                  </div>
                )}
                {reviewsLoading ? (
                  <div className="flex justify-center py-8">
                    <Loader2 size={24} className="animate-spin text-blue-400" />
                  </div>
                ) : (
                  <div className="space-y-5">
                    {reviews.map(review => (
                      <div key={review._id} className="border-b border-slate-100 pb-5 last:border-0 last:pb-0">
                        <div className="flex gap-3">
                          {review.user?.avatar ? (
                            <img src={review.user.avatar} alt="avatar" className="w-9 h-9 rounded-full border border-slate-100 shrink-0 object-cover" />
                          ) : (
                            <div className="w-9 h-9 rounded-full bg-blue-100 flex items-center justify-center shrink-0">
                              <User size={16} className="text-blue-500" />
                            </div>
                          )}
                          <div className="flex-1">
                            <div className="flex justify-between items-start">
                              <div>
                                <p className="font-semibold text-slate-800 text-sm">{review.user?.name || 'Ẩn danh'}</p>
                                <div className="flex items-center gap-1 mt-1 mb-1.5">
                                  {Array.from({ length: 5 }).map((_, i) => (
                                    <Star key={i} size={11} className={i < review.rating ? 'text-amber-400 fill-amber-400' : 'text-slate-200 fill-slate-200'} />
                                  ))}
                                </div>
                              </div>
                              <span className="text-xs text-slate-400">{new Date(review.createdAt).toLocaleDateString('vi-VN')}</span>
                            </div>
                            <p className="text-slate-600 text-sm leading-relaxed">{review.content}</p>
                          </div>
                        </div>
                      </div>
                    ))}
                    {reviews.length === 0 && (
                      <p className="text-center text-slate-400 text-sm py-6">Chưa có đánh giá nào. Hãy là người đầu tiên!</p>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Related Books */}
      {relatedBooks.length > 0 && (
        <div className="mt-16">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-2xl font-bold text-slate-800">Sách liên quan</h2>
            <Link to="/shop" className="text-blue-500 font-medium hover:text-blue-600 text-sm md:text-base">
              Xem thêm »
            </Link>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
            {relatedBooks.map((relatedBook) => (
              <BookCard key={relatedBook._id || relatedBook.id} book={relatedBook} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
