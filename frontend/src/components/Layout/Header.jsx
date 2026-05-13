import { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, NavLink } from 'react-router-dom';
import { Search, ShoppingCart, User, Menu, X, LogOut, LayoutDashboard, Heart, Flame, Sun, Moon } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';
import { useWishlist } from '../../context/WishlistContext';
import { useTheme } from '../../context/ThemeContext';
import { useDebounce } from '../../hooks/useDebounce';
import VanaLogo from '../Logo';
import { bookService } from '../../services/bookService';

export default function Header() {
  const { totalItems } = useCart();
  const { user, logout } = useAuth();
  const { items: wishlistItems } = useWishlist();
  const { isDark, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const debouncedQuery = useDebounce(searchQuery, 400);
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

  const [suggestions, setSuggestions] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const desktopSearchRef = useRef(null);
  const mobileSearchRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = () => {
    logout();
    setDropdownOpen(false);
    navigate('/auth');
  };

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (desktopSearchRef.current && !desktopSearchRef.current.contains(event.target)) {
        setShowSuggestions(false);
      }
      if (mobileSearchRef.current && !mobileSearchRef.current.contains(event.target)) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    const fetchSuggestions = async () => {
      if (!debouncedQuery.trim()) {
        setSuggestions([]);
        return;
      }
      try {
        setIsSearching(true);
        const res = await bookService.searchBooks(debouncedQuery.trim());
        if (res.success) {
          setSuggestions(res.data.slice(0, 5));
          setShowSuggestions(true);
        }
      } catch (error) {
        console.error('Error fetching suggestions:', error);
      } finally {
        setIsSearching(false);
      }
    };
    fetchSuggestions();
  }, [debouncedQuery]);

  useEffect(() => {
    const onScroll = () => setIsScrolled(window.scrollY > 10);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleSearch = (e) => {
    if (e) e.preventDefault();
    if (searchQuery.trim()) {
      setShowSuggestions(false);
      navigate(`/shop?q=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  return (
    <header className={`sticky top-0 z-50 bg-white dark:bg-slate-900 transition-shadow duration-300 ${isScrolled ? 'shadow-md dark:shadow-slate-800/50' : 'border-b border-slate-100 dark:border-slate-800'}`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-4">
          {/* Logo */}
          <Link to="/" className="flex items-center shrink-0">
            <VanaLogo className="h-9 w-auto" dark={isDark} />
          </Link>

          {/* Search bar */}
          <div ref={desktopSearchRef} className="flex-1 max-w-xl hidden sm:block relative">
            <form onSubmit={handleSearch}>
              <div className="relative">
                <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  placeholder="Tìm kiếm sách, tác giả..."
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    if (e.target.value.trim() !== '') setShowSuggestions(true);
                  }}
                  onFocus={() => {
                    if (searchQuery.trim() !== '') setShowSuggestions(true);
                  }}
                  className="w-full pl-9 pr-4 py-2 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-full focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition text-slate-800 dark:text-slate-200 placeholder:text-slate-400"
                />
                {isSearching && (
                  <div className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 border-2 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
                )}
              </div>
            </form>

            {/* Suggestions Dropdown Desktop */}
            {showSuggestions && debouncedQuery.trim() !== '' && (
              <div className="absolute top-full left-0 right-0 mt-2 bg-white dark:bg-slate-800 rounded-xl shadow-lg border border-slate-100 dark:border-slate-700 overflow-hidden z-50">
                {suggestions.length > 0 ? (
                  <ul className="max-h-80 overflow-y-auto py-2">
                    {suggestions.map((book) => (
                      <li key={book._id}>
                        <Link
                          to={`/book/${book._id}`}
                          onClick={() => {
                            setShowSuggestions(false);
                            setSearchQuery(book.title);
                          }}
                          className="flex items-center gap-3 px-4 py-2 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors"
                        >
                          <img 
                            src={book.coverImage} 
                            alt={book.title} 
                            className="w-10 h-14 object-cover rounded shadow-sm bg-slate-100"
                            onError={(e) => { e.target.style.display = 'none'; }}
                          />
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-slate-800 dark:text-slate-200 truncate">{book.title}</p>
                            <p className="text-xs text-slate-500 dark:text-slate-400 truncate">{book.author}</p>
                          </div>
                          <p className="text-sm font-semibold text-blue-600 dark:text-blue-400 whitespace-nowrap">
                            {(book.price || 0).toLocaleString('vi-VN')}đ
                          </p>
                        </Link>
                      </li>
                    ))}
                    <li className="border-t border-slate-100 dark:border-slate-700 mt-1 pt-1">
                      <button
                        onClick={handleSearch}
                        className="w-full px-4 py-2 text-sm text-center text-blue-600 dark:text-blue-400 hover:bg-slate-50 dark:hover:bg-slate-700 font-medium transition-colors"
                      >
                        Xem tất cả kết quả cho "{debouncedQuery}"
                      </button>
                    </li>
                  </ul>
                ) : (
                  <div className="px-4 py-6 text-center text-sm text-slate-500 dark:text-slate-400">
                    {!isSearching && `Không tìm thấy kết quả nào cho "${debouncedQuery}"`}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Actions */}
          <div className="flex items-center gap-1">
            {/* Wishlist */}
            <Link to="/wishlist" className="relative p-2 text-slate-600 dark:text-slate-300 hover:text-rose-500 dark:hover:text-rose-400 transition-colors hidden sm:block">
              <Heart size={22} />
              {wishlistItems.length > 0 && (
                <span className="absolute -top-0.5 -right-0.5 w-5 h-5 bg-rose-500 text-white text-xs rounded-full flex items-center justify-center font-semibold">
                  {wishlistItems.length > 9 ? '9+' : wishlistItems.length}
                </span>
              )}
            </Link>

            {/* Cart */}
            <Link to="/checkout" className="relative p-2 text-slate-600 dark:text-slate-300 hover:text-blue-500 dark:hover:text-blue-400 transition-colors">
              <ShoppingCart size={22} />
              {totalItems > 0 && (
                <span className="absolute -top-0.5 -right-0.5 w-5 h-5 bg-blue-500 text-white text-xs rounded-full flex items-center justify-center font-semibold">
                  {totalItems > 9 ? '9+' : totalItems}
                </span>
              )}
            </Link>

            {/* Dark Mode Toggle */}
            <button
              onClick={toggleTheme}
              className="p-2 rounded-full text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              title={isDark ? 'Chuyển sang chế độ sáng' : 'Chuyển sang chế độ tối'}
              aria-label="Toggle theme"
            >
              {isDark ? <Sun size={20} /> : <Moon size={20} />}
            </button>

            {/* User dropdown */}
            {user ? (
              <div className="relative hidden sm:block" ref={dropdownRef}>
                <button
                  onClick={() => setDropdownOpen(!dropdownOpen)}
                  className="flex items-center gap-2 pl-1 pr-3 py-1 text-sm font-medium text-slate-700 dark:text-slate-200 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-full hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
                >
                  {user.avatar ? (
                    <img
                      src={user.avatar}
                      alt="avatar"
                      className="w-6 h-6 rounded-full bg-white object-cover"
                      onError={(e) => { e.target.style.display = 'none'; e.target.nextSibling && (e.target.nextSibling.style.display = 'flex'); }}
                    />
                  ) : null}
                  <span className={`w-6 h-6 rounded-full bg-slate-200 dark:bg-slate-600 items-center justify-center shrink-0 ${user.avatar ? 'hidden' : 'flex'}`}>
                    <User size={14} className="text-slate-500 dark:text-slate-300" />
                  </span>
                  <span className="max-w-[100px] truncate">{user.name}</span>
                </button>

                {dropdownOpen && (
                  <div className="absolute right-0 mt-2 w-48 bg-white dark:bg-slate-800 rounded-2xl shadow-xl shadow-slate-200/50 dark:shadow-slate-900/50 border border-slate-100 dark:border-slate-700 py-2 z-50">
                    <div className="px-4 py-2 border-b border-slate-50 dark:border-slate-700 mb-1">
                      <p className="text-xs text-slate-500 dark:text-slate-400 truncate">{user.email}</p>
                    </div>
                    {user.role === 'admin' && (
                      <Link to="/admin" className="flex items-center gap-2 px-4 py-2 text-sm text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 hover:text-blue-600 transition-colors" onClick={() => setDropdownOpen(false)}>
                        <LayoutDashboard size={15} /> Quản trị
                      </Link>
                    )}
                    <Link to="/profile" className="flex items-center gap-2 px-4 py-2 text-sm text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 hover:text-blue-600 transition-colors" onClick={() => setDropdownOpen(false)}>
                      <User size={15} /> Hồ sơ cá nhân
                    </Link>
                    <button onClick={handleLogout} className="w-full flex items-center gap-2 px-4 py-2 text-sm text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors text-left mt-1">
                      <LogOut size={15} /> Đăng xuất
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <Link
                to="/auth"
                className="hidden sm:flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-blue-600 dark:text-blue-400 border border-blue-200 dark:border-blue-700 rounded-full hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-colors"
              >
                <User size={15} />
                Đăng nhập
              </Link>
            )}

            {/* Mobile menu toggle */}
            <button className="sm:hidden p-2 text-slate-600 dark:text-slate-300" onClick={() => setMobileOpen((v) => !v)}>
              {mobileOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>

        {/* Mobile search */}
        {mobileOpen && (
          <div className="sm:hidden pb-3 space-y-2 relative" ref={mobileSearchRef}>
            <form onSubmit={handleSearch}>
              <div className="relative">
                <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  placeholder="Tìm kiếm sách..."
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    if (e.target.value.trim() !== '') setShowSuggestions(true);
                  }}
                  onFocus={() => {
                    if (searchQuery.trim() !== '') setShowSuggestions(true);
                  }}
                  className="w-full pl-9 pr-4 py-2 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-full focus:outline-none focus:ring-2 focus:ring-blue-500 text-slate-800 dark:text-slate-200"
                />
                {isSearching && (
                  <div className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 border-2 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
                )}
              </div>
            </form>

            {/* Suggestions Dropdown Mobile */}
            {showSuggestions && debouncedQuery.trim() !== '' && (
              <div className="absolute top-full left-0 right-0 mt-1 bg-white dark:bg-slate-800 rounded-xl shadow-lg border border-slate-100 dark:border-slate-700 overflow-hidden z-50">
                {suggestions.length > 0 ? (
                  <ul className="max-h-72 overflow-y-auto py-2">
                    {suggestions.map((book) => (
                      <li key={book._id}>
                        <Link
                          to={`/book/${book._id}`}
                          onClick={() => {
                            setShowSuggestions(false);
                            setSearchQuery(book.title);
                            setMobileOpen(false);
                          }}
                          className="flex items-center gap-3 px-4 py-2 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors"
                        >
                          <img 
                            src={book.coverImage} 
                            alt={book.title} 
                            className="w-10 h-14 object-cover rounded shadow-sm bg-slate-100"
                            onError={(e) => { e.target.style.display = 'none'; }}
                          />
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-slate-800 dark:text-slate-200 truncate">{book.title}</p>
                            <p className="text-xs text-slate-500 dark:text-slate-400 truncate">{book.author}</p>
                          </div>
                          <p className="text-sm font-semibold text-blue-600 dark:text-blue-400 whitespace-nowrap">
                            {(book.price || 0).toLocaleString('vi-VN')}đ
                          </p>
                        </Link>
                      </li>
                    ))}
                    <li className="border-t border-slate-100 dark:border-slate-700 mt-1 pt-1">
                      <button
                        onClick={(e) => { handleSearch(e); setMobileOpen(false); }}
                        className="w-full px-4 py-2 text-sm text-center text-blue-600 dark:text-blue-400 hover:bg-slate-50 dark:hover:bg-slate-700 font-medium transition-colors"
                      >
                        Xem tất cả kết quả cho "{debouncedQuery}"
                      </button>
                    </li>
                  </ul>
                ) : (
                  <div className="px-4 py-6 text-center text-sm text-slate-500 dark:text-slate-400">
                    {!isSearching && `Không tìm thấy kết quả nào cho "${debouncedQuery}"`}
                  </div>
                )}
              </div>
            )}
            <nav className="flex flex-col gap-1">
              <NavLink to="/" className={({ isActive }) => `px-3 py-2 text-sm ${isActive ? 'text-blue-500 underline underline-offset-4 font-medium' : 'text-slate-700 dark:text-slate-300 hover:text-blue-500'}`} onClick={() => setMobileOpen(false)}>Trang chủ</NavLink>
              <NavLink to="/shop" end className={({ isActive }) => `px-3 py-2 text-sm ${isActive ? 'text-blue-500 underline underline-offset-4 font-medium' : 'text-slate-700 dark:text-slate-300 hover:text-blue-500'}`} onClick={() => setMobileOpen(false)}>Cửa hàng</NavLink>
              <NavLink to="/flash-sale" className="px-3 py-2 text-sm text-red-500 font-medium flex items-center gap-2" onClick={() => setMobileOpen(false)}>
                <Flame size={16} className="fill-red-500" /> Flash Sale
              </NavLink>

              <NavLink to="/contact" className={({ isActive }) => `px-3 py-2 text-sm ${isActive ? 'text-blue-500 underline underline-offset-4 font-medium' : 'text-slate-700 dark:text-slate-300 hover:text-blue-500'}`} onClick={() => setMobileOpen(false)}>Liên hệ</NavLink>

              {user ? (
                <div className="px-3 py-2 mt-2 border-t border-slate-100 dark:border-slate-700">
                  <div className="flex items-center gap-3 mb-3 mt-2">
                    {user.avatar ? (
                      <img
                        src={user.avatar}
                        className="w-8 h-8 rounded-full border border-slate-200 object-cover"
                        alt="avatar"
                        onError={(e) => { e.target.style.display = 'none'; e.target.nextSibling && (e.target.nextSibling.style.display = 'flex'); }}
                      />
                    ) : null}
                    <span className={`w-8 h-8 rounded-full border border-slate-200 dark:border-slate-600 bg-slate-100 dark:bg-slate-700 items-center justify-center shrink-0 ${user.avatar ? 'hidden' : 'flex'}`}>
                      <User size={16} className="text-slate-400" />
                    </span>
                    <div>
                      <p className="text-sm font-medium text-slate-800 dark:text-slate-200 leading-none">{user.name}</p>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 truncate max-w-[200px]">{user.email}</p>
                    </div>
                  </div>
                  <div className="flex flex-col gap-1">
                    {user.role === 'admin' && (
                      <Link to="/admin" className="px-3 py-2 text-sm text-slate-700 dark:text-slate-300 hover:text-blue-500 bg-slate-50 dark:bg-slate-800 rounded-lg flex items-center gap-2" onClick={() => setMobileOpen(false)}><LayoutDashboard size={15} /> Quản trị</Link>
                    )}
                    <Link to="/profile" className="px-3 py-2 text-sm text-slate-700 dark:text-slate-300 hover:text-blue-500 bg-slate-50 dark:bg-slate-800 rounded-lg flex items-center gap-2" onClick={() => setMobileOpen(false)}><User size={15} /> Hồ sơ cá nhân</Link>
                    <Link to="/wishlist" className="px-3 py-2 text-sm text-slate-700 dark:text-slate-300 hover:text-rose-500 bg-slate-50 dark:bg-slate-800 rounded-lg flex items-center gap-2" onClick={() => setMobileOpen(false)}>
                      <Heart size={15} className={wishlistItems.length > 0 ? "text-rose-500 fill-rose-500" : ""} /> Sách yêu thích ({wishlistItems.length})
                    </Link>
                    <button onClick={() => { handleLogout(); setMobileOpen(false); }} className="px-3 py-2 text-sm text-red-600 hover:text-red-700 text-left bg-red-50 dark:bg-red-900/20 rounded-lg flex items-center gap-2 mt-1"><LogOut size={15} /> Đăng xuất</button>
                  </div>
                </div>
              ) : (
                <Link to="/auth" className="px-3 py-2 text-sm font-medium text-blue-600 dark:text-blue-400 mt-2 border-t border-slate-100 dark:border-slate-700 pt-3" onClick={() => setMobileOpen(false)}>Đăng nhập</Link>
              )}
            </nav>
          </div>
        )}
      </div>

      {/* Desktop nav */}
      <nav className="hidden sm:block border-t border-slate-100 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-6 h-10">
            <NavLink to="/" className={({ isActive }) => `text-sm font-medium transition-colors ${isActive ? 'text-blue-500 underline underline-offset-4' : 'text-slate-600 dark:text-slate-400 hover:text-blue-500'}`}>Trang chủ</NavLink>
            <NavLink to="/shop" end className={({ isActive }) => `text-sm font-medium transition-colors ${isActive ? 'text-blue-500 underline underline-offset-4' : 'text-slate-600 dark:text-slate-400 hover:text-blue-500'}`}>Cửa hàng</NavLink>
            <NavLink to="/flash-sale" className="text-sm font-medium transition-colors text-red-500 flex items-center gap-1"><Flame size={14} className="fill-red-500" /> Flash Sale</NavLink>

            <NavLink to="/contact" className={({ isActive }) => `text-sm font-medium transition-colors ${isActive ? 'text-blue-500 underline underline-offset-4' : 'text-slate-600 dark:text-slate-400 hover:text-blue-500'}`}>Liên hệ</NavLink>
          </div>
        </div>
      </nav>
    </header>
  );
}
