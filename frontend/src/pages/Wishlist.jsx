import { Link } from 'react-router-dom';
import { Heart, ShoppingCart, Trash2, ArrowRight } from 'lucide-react';
import { useWishlist } from '../context/WishlistContext';
import { useCart } from '../context/CartContext';
import { Helmet } from 'react-helmet-async';

export default function Wishlist() {
  const { items, removeFromWishlist } = useWishlist();
  const { addToCart } = useCart();

  const handleAddToCart = (book) => {
    addToCart(book);
  };

  if (items.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <Helmet>
          <title>Sách yêu thích | Vana Bookstore</title>
        </Helmet>
        <div className="flex flex-col items-center text-center">
          <div className="w-24 h-24 bg-rose-50 text-rose-300 rounded-full flex items-center justify-center mb-6">
            <Heart size={40} />
          </div>
          <h1 className="text-2xl font-bold text-slate-800 mb-2">Danh sách yêu thích trống</h1>
          <p className="text-slate-500 mb-8 max-w-md">Bạn chưa lưu cuốn sách nào vào danh sách yêu thích. Hãy khám phá cửa hàng và lưu lại những cuốn sách bạn muốn mua sau nhé!</p>
          <Link
            to="/shop"
            className="inline-flex items-center gap-2 px-6 py-3 bg-blue-500 text-white font-medium rounded-full hover:bg-blue-600 transition-colors shadow-md"
          >
            Khám phá sách <ArrowRight size={18} />
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 md:py-16">
      <Helmet>
        <title>Sách yêu thích | Vana Bookstore</title>
      </Helmet>
      <div className="flex items-center gap-3 mb-8 border-b border-slate-100 pb-6">
        <Heart className="text-rose-500 fill-rose-500" size={28} />
        <h1 className="text-2xl md:text-3xl font-bold text-slate-900">Sách yêu thích của bạn</h1>
        <span className="ml-auto px-3 py-1 bg-rose-50 text-rose-600 rounded-full text-sm font-semibold">
          {items.length} cuốn
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
        {items.map((book) => {
          const discount = book.originalPrice
            ? Math.round((1 - book.price / book.originalPrice) * 100)
            : 0;
          const bId = book._id || book.id;
            
          return (
            <div key={bId} className="bg-white border border-slate-100 rounded-2xl overflow-hidden hover:shadow-xl hover:border-blue-200 transition-all flex flex-col group">
              <Link to={`/book/${bId}`} className="relative aspect-[5/7] block overflow-hidden bg-slate-50">
                <img 
                  src={book.coverImage} 
                  alt={book.title} 
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                {discount > 0 && (
                  <span className="absolute top-2 left-2 px-2 py-0.5 bg-red-500 text-white text-xs font-semibold rounded-full shadow-sm">
                    -{discount}%
                  </span>
                )}
              </Link>
              
              <div className="p-4 flex flex-col flex-1">
                <Link to={`/book/${bId}`} className="block flex-1">
                  <h3 className="text-base font-bold text-slate-800 line-clamp-2 hover:text-blue-600 transition-colors mb-1">
                    {book.title}
                  </h3>
                  <p className="text-sm text-slate-500 mb-3">{book.author}</p>
                </Link>
                
                <div className="mb-4">
                  <span className="text-lg font-bold text-blue-600">
                    {book.price.toLocaleString('vi-VN')}đ
                  </span>
                  {book.originalPrice && book.originalPrice > book.price && (
                    <span className="ml-2 text-sm text-slate-400 line-through">
                      {book.originalPrice.toLocaleString('vi-VN')}đ
                    </span>
                  )}
                </div>
                
                <div className="flex items-center gap-2 mt-auto pt-4 border-t border-slate-50">
                  <button
                    onClick={() => handleAddToCart(book)}
                    className="flex-1 px-4 py-2.5 bg-blue-50 text-blue-600 text-sm font-semibold rounded-xl hover:bg-blue-500 hover:text-white transition-colors flex items-center justify-center gap-2"
                  >
                    <ShoppingCart size={16} /> Thêm vào giỏ
                  </button>
                  <button
                    onClick={() => removeFromWishlist(bId)}
                    className="p-2.5 text-slate-400 hover:text-rose-500 hover:bg-rose-50 rounded-xl transition-colors"
                    title="Xóa khỏi yêu thích"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
