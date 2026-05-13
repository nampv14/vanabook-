import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { BookOpen, Loader2, ArrowLeft, CheckCircle2 } from 'lucide-react';
import { Helmet } from 'react-helmet-async';
import { toast } from 'react-hot-toast';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import apiClient from '../services/apiClient';

const forgotPasswordSchema = z.object({
  email: z.string().min(1, 'Email là bắt buộc').email('Email không đúng định dạng'),
});

export default function ForgotPassword() {
  const navigate = useNavigate();
  const { token } = useParams();
  const [step, setStep] = useState(token ? 2 : 1); // 1: Request, 2: Reset with token
  const [email, setEmail] = useState('');
  const [resetToken, setResetToken] = useState(token || '');
  const [isLoading, setIsLoading] = useState(false);

  const {
    register: registerEmail,
    handleSubmit: handleEmailSubmit,
    formState: { errors: emailErrors, isSubmitting: isEmailSubmitting },
  } = useForm({
    resolver: zodResolver(forgotPasswordSchema),
    mode: 'onTouched',
  });

  const resetPasswordSchema = z.object({
    password: z.string()
      .min(8, 'Mật khẩu phải có ít nhất 8 ký tự')
      .regex(/[A-Z]/, 'Phải có ít nhất 1 chữ hoa')
      .regex(/[0-9]/, 'Phải có ít nhất 1 số')
      .regex(/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/, 'Phải có ít nhất 1 ký tự đặc biệt'),
    confirmPassword: z.string().min(1, 'Vui lòng xác nhận mật khẩu'),
  }).refine((data) => data.password === data.confirmPassword, {
    message: 'Mật khẩu xác nhận không khớp',
    path: ['confirmPassword'],
  });

  const {
    register: registerReset,
    handleSubmit: handleResetSubmit,
    formState: { errors: resetErrors, isSubmitting: isResetSubmitting },
  } = useForm({
    resolver: zodResolver(resetPasswordSchema),
    mode: 'onTouched',
  });

  const onRequestReset = async (data) => {
    try {
      setIsLoading(true);
      const response = await apiClient.post('/api/auth/forgot-password', {
        email: data.email,
      });

      if (response.data.success) {
        setEmail(data.email);
        toast.success('Email hướng dẫn reset đã được gửi (nếu tài khoản tồn tại)');
        setStep(2);
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Có lỗi xảy ra');
    } finally {
      setIsLoading(false);
    }
  };

  const onResetPassword = async (data) => {
    if (!resetToken) {
      toast.error('Vui lòng nhập token từ email');
      return;
    }

    try {
      setIsLoading(true);
      const response = await apiClient.post('/api/auth/reset-password', {
        resetToken,
        password: data.password,
      });

      if (response.data.success) {
        toast.success('Mật khẩu đã được cập nhật thành công!');
        setTimeout(() => {
          navigate('/login', { replace: true });
        }, 1500);
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Có lỗi xảy ra');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-white flex items-center justify-center px-4 py-12">
      <Helmet>
        <title>Quên mật khẩu | Vana Bookstore</title>
        <meta name="description" content="Khôi phục mật khẩu của bạn trên Vana Bookstore" />
      </Helmet>

      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 mb-2">
            <div className="w-10 h-10 bg-blue-500 rounded-xl flex items-center justify-center shadow-lg shadow-blue-200">
              <BookOpen size={20} className="text-white" />
            </div>
            <span className="text-2xl font-bold text-slate-900">Vana</span>
          </div>
          <p className="text-sm text-slate-500">Khôi phục mật khẩu</p>
        </div>

        <div className="bg-white rounded-3xl shadow-xl shadow-slate-200/60 p-8">
          {/* Back button */}
          <button
            type="button"
            onClick={() => navigate('/login')}
            className="flex items-center gap-1 text-sm text-blue-500 hover:text-blue-600 mb-6"
          >
            <ArrowLeft size={14} />
            Quay lại đăng nhập
          </button>

          {step === 1 ? (
            // Step 1: Request reset email
            <>
              <h2 className="text-lg font-bold text-slate-900 mb-2">Nhập email của bạn</h2>
              <p className="text-sm text-slate-500 mb-6">
                Chúng tôi sẽ gửi liên kết đặt lại mật khẩu đến email của bạn
              </p>

              <form onSubmit={handleEmailSubmit(onRequestReset)} className="space-y-4">
                <div>
                  <label htmlFor="email" className="block text-xs font-medium text-slate-600 mb-1.5">
                    Email
                  </label>
                  <input
                    id="email"
                    type="email"
                    placeholder="ban@email.com"
                    {...registerEmail('email')}
                    className={`w-full px-4 py-3 text-sm border rounded-xl focus:outline-none focus:ring-2 transition ${
                      emailErrors.email ? 'border-red-500 focus:ring-red-200' : 'border-slate-200 focus:ring-blue-500'
                    }`}
                  />
                  {emailErrors.email && (
                    <p className="text-red-500 text-xs mt-1.5">{emailErrors.email.message}</p>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={isEmailSubmitting || isLoading}
                  className={`w-full py-3.5 flex items-center justify-center gap-2 font-semibold text-sm rounded-full transition-all shadow-lg bg-blue-500 text-white hover:bg-blue-600 shadow-blue-200 ${
                    isEmailSubmitting || isLoading ? 'opacity-70 cursor-not-allowed' : 'active:scale-[0.98]'
                  }`}
                >
                  {(isEmailSubmitting || isLoading) && <Loader2 size={16} className="animate-spin" />}
                  Gửi liên kết đặt lại
                </button>
              </form>
            </>
          ) : (
            // Step 2: Reset password with token
            <>
              <div className="flex items-center justify-center mb-6">
                <CheckCircle2 size={48} className="text-green-500" />
              </div>
              <h2 className="text-lg font-bold text-slate-900 mb-2 text-center">Tạo mật khẩu mới</h2>
              <p className="text-sm text-slate-500 mb-6 text-center">
                {email ? `Chúng tôi đã gửi liên kết đặt lại đến ` : 'Vui lòng nhập mật khẩu mới của bạn'}
                {email && <span className="font-semibold text-slate-700">{email}</span>}
              </p>

              <form onSubmit={handleResetSubmit(onResetPassword)} className="space-y-4">
                <div>
                  <label htmlFor="token" className="block text-xs font-medium text-slate-600 mb-1.5">
                    Token (từ email)
                  </label>
                  <input
                    id="token"
                    type="text"
                    placeholder="Dán token từ liên kết email"
                    value={resetToken}
                    onChange={(e) => setResetToken(e.target.value)}
                    className="w-full px-4 py-3 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  <p className="text-xs text-slate-400 mt-1.5">
                    Token sẽ tự động điền nếu bạn nhấp vào liên kết trong email
                  </p>
                </div>

                <div>
                  <label htmlFor="password" className="block text-xs font-medium text-slate-600 mb-1.5">
                    Mật khẩu mới
                  </label>
                  <input
                    id="password"
                    type="password"
                    placeholder="Tối thiểu 8 ký tự, có chữ hoa, số, ký tự đặc biệt"
                    {...registerReset('password')}
                    className={`w-full px-4 py-3 text-sm border rounded-xl focus:outline-none focus:ring-2 transition ${
                      resetErrors.password ? 'border-red-500 focus:ring-red-200' : 'border-slate-200 focus:ring-blue-500'
                    }`}
                  />
                  {resetErrors.password && (
                    <p className="text-red-500 text-xs mt-1.5">{resetErrors.password.message}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="confirmPassword" className="block text-xs font-medium text-slate-600 mb-1.5">
                    Xác nhận mật khẩu
                  </label>
                  <input
                    id="confirmPassword"
                    type="password"
                    placeholder="Nhập lại mật khẩu"
                    {...registerReset('confirmPassword')}
                    className={`w-full px-4 py-3 text-sm border rounded-xl focus:outline-none focus:ring-2 transition ${
                      resetErrors.confirmPassword ? 'border-red-500 focus:ring-red-200' : 'border-slate-200 focus:ring-blue-500'
                    }`}
                  />
                  {resetErrors.confirmPassword && (
                    <p className="text-red-500 text-xs mt-1.5">{resetErrors.confirmPassword.message}</p>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={isResetSubmitting || isLoading || !resetToken}
                  className={`w-full py-3.5 flex items-center justify-center gap-2 font-semibold text-sm rounded-full transition-all shadow-lg bg-blue-500 text-white hover:bg-blue-600 shadow-blue-200 ${
                    isResetSubmitting || isLoading || !resetToken ? 'opacity-70 cursor-not-allowed' : 'active:scale-[0.98]'
                  }`}
                >
                  {(isResetSubmitting || isLoading) && <Loader2 size={16} className="animate-spin" />}
                  Đặt lại mật khẩu
                </button>

                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="w-full py-3 text-sm text-slate-600 hover:text-slate-700 font-medium"
                >
                  Quay lại nhập email
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
