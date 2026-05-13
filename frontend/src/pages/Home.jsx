import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Sparkles, TrendingUp, Shield, CheckCircle, Loader2 } from 'lucide-react';
import { Helmet } from 'react-helmet-async';
import BookCard from '../components/BookCard';
import BookCardSkeleton from '../components/BookCardSkeleton';
import PartnerCarousel from '../components/PartnerCarousel';
import AnimatedCounter from '../components/AnimatedCounter';
import { useBooks } from '../hooks/useBooks';

const features = [
  { icon: <TrendingUp size={20} className="text-blue-500" />, title: 'Sách chính hãng', desc: '100% sách gốc từ các NXB uy tín' },
  { icon: <Shield size={20} className="text-blue-500" />, title: 'Giao hàng toàn quốc', desc: 'Miễn phí cho đơn từ 200.000đ' },
  { icon: <Sparkles size={20} className="text-blue-500" />, title: 'Đổi trả dễ dàng', desc: 'Trong vòng 7 ngày nếu sách lỗi' },
];

export default function Home() {
  const { data: books, loading, isError, error } = useBooks();
  const bestSellers = books.filter((b) => b.isBestSeller).slice(0, 8);
  const featured = books.slice(0, 4);

  // Newsletter state
  const [subEmail, setSubEmail] = useState('');
  const [subStatus, setSubStatus] = useState('idle'); // idle | loading | success | error
  const [subMessage, setSubMessage] = useState('');

  const handleSubscribe = async (e) => {
    e.preventDefault();
    if (!subEmail) return;
    setSubStatus('loading');
    try {
      const res = await fetch('http://localhost:5000/api/subscribers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: subEmail })
      });
      const data = await res.json();
      if (data.success) {
        setSubStatus('success');
        setSubMessage(data.message);
        setSubEmail('');
      } else {
        setSubStatus('error');
        setSubMessage(data.message);
      }
    } catch {
      setSubStatus('error');
      setSubMessage('Không thể kết nối tới server, vui lòng thử lại.');
    }
  };

  return (
    <div>
      <Helmet>
        <title>Vana Bookstore | Tri Thức Trong Tầm Tay</title>
        <meta name="description" content="Trang web mua bán sách trực tuyến hàng đầu. Đa dạng thể loại, giá cả hợp lý, giao hàng nhanh chóng toàn quốc." />
      </Helmet>

      {/* Hero */}
      <section className="relative bg-gradient-to-br from-slate-50 via-blue-50 to-white dark:from-slate-900 dark:via-slate-900 dark:to-slate-950 overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 lg:py-32">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div>
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-900/30 border border-blue-100 dark:border-blue-800 px-3 py-1.5 rounded-full mb-5">
                <Sparkles size={12} /> Nhà sách trực tuyến #1 Việt Nam
              </span>
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-slate-900 dark:text-slate-50 leading-tight tracking-tight">
                Tri thức mở ra<br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-500 to-blue-700">
                  vạn nẻo đường
                </span>
              </h1>
              <p className="mt-5 text-lg text-slate-500 dark:text-slate-400 leading-relaxed max-w-lg">
                Khám phá hàng nghìn đầu sách chất lượng từ các tác giả trong và ngoài nước. Giao hàng nhanh, giá tốt, chính hãng.
              </p>
              <div className="flex flex-wrap items-center gap-4 mt-8">
                <Link
                  to="/shop"
                  className="inline-flex items-center gap-2 px-6 py-3 bg-blue-500 text-white font-semibold rounded-full hover:bg-blue-600 active:scale-95 transition-all shadow-lg shadow-blue-200 dark:shadow-blue-900/30"
                >
                  Khám phá ngay <ArrowRight size={16} />
                </Link>
                <Link
                  to="/shop?cat=Lịch sử"
                  className="inline-flex items-center gap-2 px-6 py-3 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 font-medium rounded-full hover:border-blue-300 hover:text-blue-600 dark:hover:border-blue-600 dark:hover:text-blue-400 transition-all"
                >
                  Xem bestseller
                </Link>
              </div>
              {/* Stats */}
              <div className="flex items-center gap-8 mt-10">
                <div>
                  <p className="text-2xl font-bold text-slate-900 dark:text-slate-100">
                    <AnimatedCounter end={10} suffix="k+" />
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">Đầu sách</p>
                </div>
                <div className="w-px h-8 bg-slate-200 dark:bg-slate-700"></div>
                <div>
                  <p className="text-2xl font-bold text-slate-900 dark:text-slate-100">
                    <AnimatedCounter end={50} suffix="k+" />
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">Khách hàng</p>
                </div>
                <div className="w-px h-8 bg-slate-200 dark:bg-slate-700"></div>
                <div>
                  <p className="text-2xl font-bold text-slate-900 dark:text-slate-100">
                    <AnimatedCounter end={4.9} decimals={1} suffix="★" />
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">Đánh giá</p>
                </div>
              </div>
            </div>

            {/* Book sliding hero */}
            <div className="hidden lg:flex gap-4 h-[440px] overflow-hidden rounded-2xl relative select-none">
              <div className="absolute inset-x-0 top-0 h-16 bg-gradient-to-b from-white/40 dark:from-slate-900/40 to-transparent z-10 pointer-events-none mix-blend-overlay"></div>
              <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-white/40 dark:from-slate-900/40 to-transparent z-10 pointer-events-none mix-blend-overlay"></div>

              <div className="flex-1 flex flex-col gap-4 animate-slide-up hover:[animation-play-state:paused]">
                {[...featured.slice(0, 2), ...featured.slice(0, 2), ...featured.slice(0, 2), ...featured.slice(0, 2)].map((book, i) => (
                  <div key={`col1-${i}`} className="rounded-2xl overflow-hidden shadow-lg aspect-[5/7] shrink-0">
                    <img src={book.coverImage} alt={book.title} className="w-full h-full object-cover" />
                  </div>
                ))}
              </div>
              <div className="flex-1 flex flex-col gap-4 animate-slide-down hover:[animation-play-state:paused]" style={{ marginTop: '-100%' }}>
                {[...featured.slice(2, 4), ...featured.slice(2, 4), ...featured.slice(2, 4), ...featured.slice(2, 4)].map((book, i) => (
                  <div key={`col2-${i}`} className="rounded-2xl overflow-hidden shadow-lg aspect-[5/7] shrink-0">
                    <img src={book.coverImage} alt={book.title} className="w-full h-full object-cover" />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
        <div className="absolute -top-24 -right-24 w-96 h-96 bg-blue-200 dark:bg-blue-900 rounded-full mix-blend-multiply filter blur-3xl opacity-20 pointer-events-none"></div>
      </section>

      {/* Features strip */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          {features.map((f, i) => (
            <div key={i} className="flex items-start gap-4 p-4 bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-100 dark:border-slate-700">
              <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-900/30 flex items-center justify-center shrink-0">{f.icon}</div>
              <div>
                <p className="font-semibold text-slate-800 dark:text-slate-200 text-sm">{f.title}</p>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{f.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Partner Carousel */}
      <PartnerCarousel />

      {/* Best Sellers */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100">Sách nổi bật</h2>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Được độc giả yêu thích nhất tháng này</p>
          </div>
          <Link
            to="/shop"
            className="hidden sm:flex items-center gap-1.5 text-sm text-blue-500 font-medium hover:text-blue-700 transition-colors"
          >
            Xem tất cả <ArrowRight size={14} />
          </Link>
        </div>
        
        {isError && (
          <div className="text-center py-10 bg-red-50 dark:bg-red-900/20 rounded-2xl border border-red-100 dark:border-red-800 my-4">
            <h3 className="text-lg font-bold text-red-800 dark:text-red-400 mb-2">Không thể tải danh sách sách</h3>
            <p className="text-red-600 dark:text-red-400 mb-4">{error?.message}</p>
          </div>
        )}
        
        {!isError && (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4 lg:gap-5">
            {loading
              ? Array.from({ length: 8 }).map((_, i) => <BookCardSkeleton key={i} />)
              : bestSellers.map((book) => <BookCard key={book._id || book.id} book={book} />)}
          </div>
        )}
        <div className="mt-8 text-center sm:hidden">
          <Link to="/shop" className="inline-flex items-center gap-1.5 text-sm text-blue-500 font-medium">
            Xem tất cả <ArrowRight size={14} />
          </Link>
        </div>
      </section>

      {/* CTA Banner */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
        <div className="bg-gradient-to-r from-blue-500 to-blue-700 rounded-3xl p-8 sm:p-12 text-center text-white relative overflow-hidden">
          <div className="relative z-10">
            <h2 className="text-2xl sm:text-3xl font-bold mb-3">Đăng ký nhận ưu đãi độc quyền</h2>
            <p className="text-blue-100 mb-6 max-w-md mx-auto">Nhận thông báo sách mới, deal hot và mã giảm giá 10% cho đơn đầu tiên.</p>

            {subStatus === 'success' ? (
              <div className="flex items-center justify-center gap-2 bg-white/20 backdrop-blur-sm rounded-full px-6 py-3 max-w-sm mx-auto">
                <CheckCircle size={20} className="text-green-300 shrink-0" />
                <span className="text-sm font-medium">{subMessage}</span>
              </div>
            ) : (
              <>
                <form className="flex gap-2 max-w-sm mx-auto" onSubmit={handleSubscribe}>
                  <input
                    type="email"
                    placeholder="Email của bạn"
                    value={subEmail}
                    onChange={(e) => { setSubEmail(e.target.value); setSubStatus('idle'); }}
                    disabled={subStatus === 'loading'}
                    className="flex-1 px-4 py-2.5 rounded-full text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-white/50 disabled:opacity-60"
                  />
                  <button
                    type="submit"
                    disabled={subStatus === 'loading'}
                    className="px-5 py-2.5 bg-white text-blue-600 font-semibold text-sm rounded-full hover:bg-blue-50 transition-colors whitespace-nowrap disabled:opacity-60 flex items-center gap-1.5"
                  >
                    {subStatus === 'loading' ? (
                      <><Loader2 size={15} className="animate-spin" /> Đang gửi...</>
                    ) : 'Đăng ký'}
                  </button>
                </form>
                {subStatus === 'error' && (
                  <p className="mt-3 text-sm text-red-200 bg-red-500/20 rounded-full px-4 py-1.5 inline-block">{subMessage}</p>
                )}
              </>
            )}
          </div>
          <div className="absolute -bottom-8 -left-8 w-40 h-40 bg-white/5 rounded-full"></div>
          <div className="absolute -top-8 -right-8 w-48 h-48 bg-white/5 rounded-full"></div>
        </div>
      </section>
    </div>
  );
}
