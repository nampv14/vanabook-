import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Loader2 } from 'lucide-react';

export default function AdminRoute({ children }) {
  const { user, isLoading } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <Loader2 size={48} className="text-blue-500 animate-spin" />
      </div>
    );
  }

  // Nếu chưa đăng nhập -> chuyển sang /auth
  if (!user) {
    return <Navigate to="/auth" state={{ from: location }} replace />;
  }

  // Nếu đã đăng nhập nhưng không phải admin -> đá về homepage
  if (user.role !== 'admin') {
    return <Navigate to="/" replace />;
  }

  return children;
}
