import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { FileQuestion, ArrowLeft, Home } from 'lucide-react';

export default function NotFound() {
  return (
    <>
      <Helmet>
        <title>Không tìm thấy trang | Vana Bookstore</title>
        <meta name="description" content="Trang bạn đang tìm kiếm không tồn tại hoặc đã bị di chuyển." />
      </Helmet>
      
      <div className="min-h-[70vh] flex items-center justify-center px-4 py-16">
        <div className="max-w-md w-full text-center">
          <div className="w-24 h-24 bg-blue-50 text-blue-500 rounded-full flex items-center justify-center mx-auto mb-8 shadow-sm">
            <FileQuestion size={48} strokeWidth={1.5} />
          </div>
          
          <h1 className="text-4xl sm:text-5xl font-extrabold text-slate-900 mb-4 tracking-tight">404</h1>
          <h2 className="text-xl font-bold text-slate-800 mb-3">Xin lỗi, không có nội dung ở đây!</h2>
          <p className="text-slate-500 mb-8 leading-relaxed">Đường dẫn bạn truy cập có thể bị sai, không tồn tại hoặc đã bị gỡ bỏ. Hãy kiểm tra lại hoặc quay về trang chủ để tiếp tục khám phá.</p>
          
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <button 
              onClick={() => window.history.back()} 
              className="w-full sm:w-auto flex items-center justify-center gap-2 px-6 py-3 border border-slate-200 text-slate-700 font-medium rounded-full hover:bg-slate-50 transition-colors"
            >
              <ArrowLeft size={18} /> Quay lại
            </button>
            <Link 
              to="/" 
              className="w-full sm:w-auto flex items-center justify-center gap-2 px-6 py-3 bg-blue-500 text-white font-medium rounded-full hover:bg-blue-600 transition-colors shadow-md hover:shadow-lg"
            >
              <Home size={18} /> Về trang chủ
            </Link>
          </div>
        </div>
      </div>
    </>
  );
}
