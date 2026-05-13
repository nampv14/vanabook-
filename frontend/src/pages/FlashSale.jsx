import { useState, useEffect } from 'react';
import { Flame, Zap } from 'lucide-react';
import BookCard from '../components/BookCard';
import BookCardSkeleton from '../components/BookCardSkeleton';
import { useBooks } from '../hooks/useBooks';

export default function FlashSale() {
  const { data: apiBooks, loading } = useBooks({ limit: 100 });
  const [flashSaleBooks, setFlashSaleBooks] = useState([]);
  const [timeLeft, setTimeLeft] = useState({ hours: 0, minutes: 0, seconds: 0 });

  useEffect(() => {
    if (!loading && apiBooks) {
      const filtered = apiBooks.filter(b => b.isFlashSale);
      setFlashSaleBooks(filtered);
    }
  }, [apiBooks, loading]);

  useEffect(() => {
    const calculateTimeLeft = () => {
      const now = new Date();
      const endOfDay = new Date();
      endOfDay.setHours(23, 59, 59, 999);
      const diff = endOfDay - now;
      
      if (diff > 0) {
        setTimeLeft({
          hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
          minutes: Math.floor((diff / 1000 / 60) % 60),
          seconds: Math.floor((diff / 1000) % 60)
        });
      }
    };
    
    calculateTimeLeft();
    const timer = setInterval(calculateTimeLeft, 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="bg-slate-50 dark:bg-slate-900 min-h-screen pb-20">
      {/* Banner */}
      <div className="bg-gradient-to-br from-red-600 to-rose-600 pt-16 pb-24 px-4 sm:px-6 lg:px-8 text-center text-white relative overflow-hidden">
        {/* Decor */}
        <div className="absolute top-0 right-0 -mr-20 -mt-20 w-64 h-64 bg-white opacity-5 rounded-full blur-3xl"></div>
        <div className="absolute bottom-0 left-0 -ml-20 -mb-20 w-80 h-80 bg-white opacity-10 rounded-full blur-3xl"></div>

        <div className="relative z-10 max-w-4xl mx-auto">
          <h1 className="text-5xl sm:text-6xl md:text-7xl font-extrabold tracking-tight mb-4 flex items-center justify-center gap-4">
            Flash Sale <Flame size={56} className="text-yellow-300 animate-pulse fill-yellow-300 drop-shadow-lg" />
          </h1>
          <p className="text-lg sm:text-xl text-red-100 font-medium mb-10 max-w-xl mx-auto">
            Ưu đãi có hạn — Số lượng có hạn. Nhanh tay săn các đầu sách đang giảm giá mạnh nhất trong ngày!
          </p>

          {/* Countdown timer */}
          <div className="flex items-center justify-center gap-4 sm:gap-6">
            <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-xl w-20 h-20 sm:w-24 sm:h-24 flex flex-col items-center justify-center transform hover:-translate-y-1 transition-transform">
              <span className="text-4xl sm:text-5xl font-black text-red-600 dark:text-red-500 leading-none tracking-tight">
                {String(timeLeft.hours).padStart(2, '0')}
              </span>
              <span className="text-[10px] sm:text-xs text-slate-500 dark:text-slate-400 uppercase font-bold mt-1 tracking-widest">Giờ</span>
            </div>
            <span className="text-4xl font-bold animate-pulse text-red-200">:</span>
            <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-xl w-20 h-20 sm:w-24 sm:h-24 flex flex-col items-center justify-center transform hover:-translate-y-1 transition-transform">
              <span className="text-4xl sm:text-5xl font-black text-red-600 dark:text-red-500 leading-none tracking-tight">
                {String(timeLeft.minutes).padStart(2, '0')}
              </span>
              <span className="text-[10px] sm:text-xs text-slate-500 dark:text-slate-400 uppercase font-bold mt-1 tracking-widest">Phút</span>
            </div>
            <span className="text-4xl font-bold animate-pulse text-red-200">:</span>
            <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-xl w-20 h-20 sm:w-24 sm:h-24 flex flex-col items-center justify-center transform hover:-translate-y-1 transition-transform">
              <span className="text-4xl sm:text-5xl font-black text-red-600 dark:text-red-500 leading-none tracking-tight">
                {String(timeLeft.seconds).padStart(2, '0')}
              </span>
              <span className="text-[10px] sm:text-xs text-slate-500 dark:text-slate-400 uppercase font-bold mt-1 tracking-widest">Giây</span>
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 -mt-8 relative z-20">
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
          {loading ? (
            Array.from({ length: 8 }).map((_, i) => <BookCardSkeleton key={i} />)
          ) : flashSaleBooks.length > 0 ? (
            flashSaleBooks.map(book => {
              const bId = book._id || book.id;
              const soldPercent = Math.floor((Math.random() * 100) % 60) + 30; // Randomize soldPercent since book._id is a string
              
              return (
                <div key={bId} className="relative flex flex-col h-full bg-white dark:bg-slate-800 rounded-2xl pt-0 overflow-visible group">
                  {/* Badge SALE pulse */}
                  <div className="absolute top-0 left-0 z-30 -translate-x-2 -translate-y-2 pointer-events-none">
                    <span className="bg-red-600 text-white text-[11px] font-black uppercase tracking-widest px-3.5 py-1.5 rounded-full shadow-[0_0_15px_rgba(220,38,38,0.5)] flex items-center gap-1 border-2 border-white animate-pulse">
                      SALE
                    </span>
                  </div>
                  
                  <div className="flex-1 flex flex-col">
                    <BookCard book={book} />
                  </div>

                  <div className="mt-3 px-1 pb-1">
                    <div className="flex justify-between items-center mb-1.5 px-0.5">
                      <span className="text-xs font-semibold text-slate-600 dark:text-slate-400 flex items-center gap-1">
                        <Zap size={10} className="text-amber-500 fill-amber-500" /> Đã bán
                      </span>
                      <span className="text-xs font-bold text-red-600 dark:text-red-400">{soldPercent}%</span>
                    </div>
                    <div className="h-2 w-full bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-gradient-to-r from-red-500 to-rose-400 rounded-full relative" 
                        style={{ width: `${soldPercent}%` }}
                      >
                         <div className="absolute inset-0 bg-white/20 w-1/2 skew-x-[-20deg] animate-[translateX_2s_infinite]"></div>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })
          ) : (
            <div className="col-span-full text-center py-20 bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700">
              <p className="text-slate-500 dark:text-slate-400 text-lg">Hiện tại không có sản phẩm nào trong chương trình Flash Sale.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
