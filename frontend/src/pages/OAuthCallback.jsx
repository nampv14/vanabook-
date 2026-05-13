import React, { useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const OAuthCallback = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { fetchUserProfile } = useAuth(); // Assume we have a method to refresh user context

  useEffect(() => {
    const handleCallback = async () => {
      const params = new URLSearchParams(location.search);
      const token = params.get('token');

      if (token) {
        localStorage.setItem('token', token);

        if (typeof fetchUserProfile === 'function') {
          await fetchUserProfile(); // await ở đây
        }

        toast.success('Đăng nhập mạng xã hội thành công!');
        navigate('/');
      } else {
        toast.error('Không tìm thấy token. Đăng nhập thất bại.');
        navigate('/auth');
      }
    };

    handleCallback();
  }, [location, navigate, fetchUserProfile]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#f0e6d6]">
      <div className="flex flex-col items-center gap-4">
        <div className="w-12 h-12 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
        <p className="text-slate-600 font-medium">Đang xử lý đăng nhập...</p>
      </div>
    </div>
  );
};

export default OAuthCallback;
