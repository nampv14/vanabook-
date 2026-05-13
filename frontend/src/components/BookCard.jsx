import { ShoppingCart, Star, Tag, Heart } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';

export default function BookCard({ book }) {
  const { addToCart } = useCart();
  const { isWishlisted, toggle } = useWishlist();
  const discount = book.originalPrice
    ? Math.round((1 - book.price / book.originalPrice) * 100)
    : 0;

  const bId = book._id || book.id;

  return (
    <Link to={`/book/${bId}`} className="block group bg-white dark:bg-slate-800 rounded-2xl overflow-hidden border border-slate-100 dark:border-slate-700 hover:border-blue-200 dark:hover:border-blue-600 hover:shadow-lg dark:hover:shadow-slate-900/50 transition-all duration-300 flex flex-col h-full">
      {/* Cover */}
      <div className="relative overflow-hidden bg-slate-50 aspect-[5/7]">
        <img
          src={book.coverImage}
          alt={book.title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          loading="lazy"
        />
        {book.isBestSeller && (
          <span className="absolute top-2 left-2 px-2 py-0.5 bg-blue-500 text-white text-xs font-semibold rounded-full">
            Bán chạy
          </span>
        )}
        {discount > 0 && (
          <span className="absolute top-2 right-2 px-2 py-0.5 bg-red-500 text-white text-xs font-semibold rounded-full z-10">
            -{discount}%
          </span>
        )}
        
        {/* Wishlist toggle */}
        <button
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            toggle(book);
          }}
          className={`absolute top-2 ${discount > 0 ? 'right-12' : 'right-2'} p-1.5 rounded-full backdrop-blur-md transition-all z-10 hover:scale-110 ${
            isWishlisted(bId) 
              ? 'bg-rose-50 text-rose-500' 
              : 'bg-white/70 text-slate-400 hover:text-rose-500 hover:bg-white'
          }`}
          title={isWishlisted(bId) ? 'Bỏ yêu thích' : 'Thêm vào yêu thích'}
        >
          <Heart size={16} className={isWishlisted(bId) ? 'fill-rose-500' : ''} />
        </button>

        {/* Quick add button */}
        <button
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            addToCart(book);
          }}
          className="absolute bottom-0 left-0 right-0 bg-blue-500 text-white text-sm font-medium py-2.5 translate-y-full group-hover:translate-y-0 transition-transform duration-300 flex items-center justify-center gap-2"
        >
          <ShoppingCart size={15} />
          Thêm vào giỏ
        </button>
      </div>

      {/* Info */}
      <div className="p-3 flex flex-col flex-1">
        <span className="text-xs text-blue-500 font-medium mb-1 flex items-center gap-1">
          <Tag size={11} /> {book.category?.name || book.category}
        </span>
        <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-100 line-clamp-2 leading-snug flex-1">
          {book.title}
        </h3>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 mb-2">{book.author}</p>

        {/* Rating */}
        <div className="flex items-center gap-1 mb-2">
          <Star size={11} className="text-amber-400 fill-amber-400" />
          <span className="text-xs text-slate-600 dark:text-slate-400 font-medium">{book.rating}</span>
        </div>

        {/* Price */}
        <div className="flex items-center justify-between mt-auto">
          <div>
            <span className="text-base font-bold text-blue-600">
              {book.price.toLocaleString('vi-VN')}đ
            </span>
            {book.originalPrice && book.originalPrice > book.price && (
              <span className="ml-1.5 text-xs text-slate-400 line-through">
                {book.originalPrice.toLocaleString('vi-VN')}đ
              </span>
            )}
          </div>
          <button
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              addToCart(book);
            }}
            className="p-2 rounded-full bg-blue-50 text-blue-500 hover:bg-blue-500 hover:text-white transition-colors"
            aria-label="Thêm vào giỏ"
          >
            <ShoppingCart size={14} />
          </button>
        </div>
      </div>
    </Link>
  );
}
