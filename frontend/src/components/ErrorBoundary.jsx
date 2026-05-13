import React from 'react';
import { AlertCircle, RotateCcw, Home } from 'lucide-react';

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    // Cập nhật state để lần render tiếp theo sẽ hiển thị UI fallback
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    // Có thể log lỗi vào các dịch vụ reporting (như Sentry)
    console.error("ErrorBoundary caught an error:", error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      // Cho phép override UI bằng prop fallback
      if (this.props.fallback) {
        return this.props.fallback;
      }
      
      return (
        <div className="w-full flex-1 flex flex-col items-center justify-center p-8 bg-slate-50 rounded-3xl m-4 min-h-[400px]">
          <div className="w-20 h-20 bg-red-100 text-red-500 rounded-full flex items-center justify-center mb-6 border-4 border-white shadow-sm">
            <AlertCircle size={40} />
          </div>
          <h2 className="text-2xl font-bold text-slate-900 mb-3">Opps! Có lỗi xảy ra</h2>
          <p className="text-slate-500 text-sm max-w-md text-center mb-8">
            Rất xin lỗi, Component này đã gặp sự cố không mong muốn và không thể hiển thị. Vui lòng tải lại hoặc trở về Trang chủ.
          </p>
          <div className="flex items-center gap-4">
            <button
              onClick={() => window.location.reload()}
              className="flex items-center gap-2 px-6 py-3 bg-white border border-slate-200 hover:bg-slate-50 hover:border-slate-300 text-slate-700 font-semibold rounded-full transition-all shadow-sm active:scale-95"
            >
              <RotateCcw size={18} /> Thử lại
            </button>
            <a
              href="/"
              className="flex items-center gap-2 px-6 py-3 bg-blue-500 hover:bg-blue-600 text-white font-semibold rounded-full transition-all shadow-lg shadow-blue-200 active:scale-95"
            >
              <Home size={18} /> Về trang chủ
            </a>
          </div>
        </div>
      );
    }

    return this.props.children; 
  }
}
