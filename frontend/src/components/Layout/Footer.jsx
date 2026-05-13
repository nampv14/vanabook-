import { Link } from 'react-router-dom';
import VanaLogo from '../Logo';

export default function Footer() {
  return (
    <footer className="bg-slate-900 dark:bg-slate-950 text-slate-400 mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Brand */}
          <div>
            <Link to="/" className="flex items-center gap-2 mb-4">
              <VanaLogo className="h-8 w-auto" dark={true} />
            </Link>
            <p className="text-sm leading-relaxed">Nhà sách trực tuyến uy tín – nơi mỗi trang sách mở ra một thế giới.</p>
            <div className="flex items-center gap-3 mt-4">
              <a href="#" aria-label="Facebook" className="text-slate-500 hover:text-blue-400 transition-colors text-lg">📘</a>
              <a href="#" aria-label="Instagram" className="text-slate-500 hover:text-pink-400 transition-colors text-lg">📸</a>
              <a href="#" aria-label="Youtube" className="text-slate-500 hover:text-red-400 transition-colors text-lg">▶️</a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-sm font-semibold text-white uppercase tracking-wider mb-4">Khám phá</h3>
            <ul className="space-y-2 text-sm">
              <li><Link to="/shop" className="hover:text-white transition-colors">Cửa hàng</Link></li>
              <li><Link to="/shop?cat=Lịch sử" className="hover:text-white transition-colors">Lịch sử</Link></li>
              <li><Link to="/shop?cat=Kinh tế" className="hover:text-white transition-colors">Kinh tế</Link></li>
              <li><Link to="/shop?cat=Tiểu thuyết" className="hover:text-white transition-colors">Tiểu thuyết</Link></li>
            </ul>
          </div>

          {/* Policy */}
          <div>
            <h3 className="text-sm font-semibold text-white uppercase tracking-wider mb-4">Chính sách</h3>
            <ul className="space-y-2 text-sm">
              <li><a href="#" className="hover:text-white transition-colors">Chính sách giao hàng</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Chính sách đổi trả</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Chính sách bảo mật</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Điều khoản sử dụng</a></li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="text-sm font-semibold text-white uppercase tracking-wider mb-4">Liên hệ</h3>
            <ul className="space-y-2 text-sm">
              <li>📧 vanabookstore@gmail.com</li>
              <li>📞 0338704014 (miễn phí)</li>
              <li>⏰ T2–T7: 8:00–17:00</li>
              <li>📍 Quốc Oai, Hà Nội, Việt Nam</li>
            </ul>
          </div>
        </div>

        <div className="border-t border-slate-800 mt-10 pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
          <span>© 2025 Vana. All rights reserved.</span>
          <div className="flex items-center gap-4">
            <img src="https://upload.wikimedia.org/wikipedia/commons/thumb/e/e1/VNPay_logo.svg/200px-VNPay_logo.svg.png" alt="VNPay" className="h-5 opacity-60" />
            <span>MoMo</span>
            <span>COD</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
