import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Eye, EyeOff, BookOpen, Loader2, Mail, CheckCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { Helmet } from 'react-helmet-async';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'react-hot-toast';
import * as z from 'zod';
import PasswordStrengthIndicator from '../components/PasswordStrengthIndicator';
import apiClient from '../services/apiClient';

const loginSchema = z.object({
  email: z.string().min(1, 'Email là bắt buộc').email('Email không đúng định dạng'),
  password: z.string().min(8, 'Mật khẩu phải có ít nhất 8 ký tự'),
});

const registerSchema = z.object({
  fullname: z.string().min(1, 'Họ và tên là bắt buộc'),
  email: z.string().min(1, 'Email là bắt buộc').email('Email không đúng định dạng'),
  password: z.string().min(8, 'Mật khẩu phải có ít nhất 8 ký tự'),
  confirmPass: z.string().min(1, 'Vui lòng xác nhận mật khẩu'),
}).refine((data) => data.password === data.confirmPass, {
  message: 'Mật khẩu xác nhận không khớp',
  path: ['confirmPass'],
});

export default function Auth() {
  const [tab, setTab] = useState('Đăng nhập');
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [showRegPassword, setShowRegPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [registerSuccess, setRegisterSuccess] = useState(false);
  const [registeredEmail, setRegisteredEmail] = useState('');
  const [regServerError, setRegServerError] = useState(''); // Lỗi từ server khi đăng ký

  const { login, isLoading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  // --- Login Form ---
  const {
    register: regLogin,
    handleSubmit: handleLoginSubmit,
    formState: { errors: loginErrors, isSubmitting: isLoginSubmitting },
    reset: resetLogin,
  } = useForm({ resolver: zodResolver(loginSchema), mode: 'onChange' });

  // --- Register Form ---
  const {
    register: regRegister,
    handleSubmit: handleRegisterSubmit,
    formState: { errors: regErrors, isSubmitting: isRegSubmitting },
    reset: resetRegister,
    watch: watchReg,
  } = useForm({ resolver: zodResolver(registerSchema), mode: 'onChange' });

  const regPasswordValue = watchReg('password');

  const handleTabChange = (t) => {
    setTab(t);
    setRegisterSuccess(false);
    setRegServerError('');
    resetLogin();
    resetRegister();
  };

  const onLogin = async (data) => {
    try {
      const returnedUser = await login(data.email, data.password);
      toast.success('Đăng nhập thành công!');
      if (returnedUser?.role === 'admin') {
        navigate('/admin/dashboard', { replace: true });
      } else {
        const from = location.state?.from?.pathname || '/';
        navigate(from, { replace: true });
      }
    } catch (err) {
      toast.error(err.response?.data?.message || err.message || 'Có lỗi xảy ra, vui lòng thử lại.');
    }
  };

  const onRegister = async (data) => {
    setRegServerError('');
    try {
      await apiClient.post('/api/auth/register', {
        name: data.fullname,
        email: data.email,
        password: data.password,
      });
      setRegisteredEmail(data.email);
      setRegisterSuccess(true);
      resetRegister();
      setTimeout(() => {
        setTab('Đăng nhập');
        setRegisterSuccess(false);
      }, 2500);
    } catch (err) {
      const msg = err.message || 'Có lỗi xảy ra, vui lòng thử lại.';
      setRegServerError(msg);
    }
  };

  const isLoginDisabled = isLoading || isLoginSubmitting;
  const isRegDisabled = isLoading || isRegSubmitting;

  return (
    <div className="min-h-screen flex items-center justify-end px-4 sm:px-8 lg:pr-[12%] xl:pr-[15%] py-12 relative">
      <div
        className="fixed inset-0 z-0 pointer-events-none"
        style={{
          backgroundImage: 'url(/login-bg.png)',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          backgroundRepeat: 'no-repeat',
        }}
      />
      <div
        className="fixed inset-0 z-0 pointer-events-none"
        style={{ background: 'linear-gradient(to left, rgba(255,255,255,0.5) 0%, rgba(255,255,255,0.15) 50%, transparent 80%)' }}
      />
      <Helmet>
        <title>{tab} | Vana Bookstore</title>
        <meta name="description" content="Đăng nhập hoặc đăng ký tài khoản Vana Bookstore." />
      </Helmet>

      <div className="w-full max-w-md relative z-10">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 mb-2">
            <div className="w-10 h-10 bg-indigo-500 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-200">
              <BookOpen size={20} className="text-white" />
            </div>
            <span className="text-2xl font-bold text-slate-800">Vana</span>
          </div>
          <p className="text-sm text-slate-500">
            {tab === 'Đăng nhập' ? 'Chào mừng trở lại' : 'Tạo tài khoản mới'}
          </p>
        </div>

        <div className="bg-white rounded-3xl p-8 shadow-xl shadow-slate-200/80 overflow-hidden" style={{ border: '1px solid rgba(0,0,0,0.06)' }}>

          {/* Thông báo đăng ký thành công */}
          {registerSuccess && (
            <div className="mb-5 p-4 bg-green-50 border border-green-200 rounded-2xl flex items-start gap-3">
              <div className="w-9 h-9 bg-green-100 rounded-full flex items-center justify-center shrink-0 mt-0.5">
                <CheckCircle size={18} className="text-green-600" />
              </div>
              <div>
                <p className="text-sm font-semibold text-green-800">Đăng ký thành công! 🎉</p>
                <p className="text-xs text-green-700 mt-1 leading-relaxed">
                  Email chào mừng đã được gửi đến <span className="font-semibold">{registeredEmail}</span>.
                </p>
                <p className="text-xs text-green-600 mt-1 flex items-center gap-1">
                  <Mail size={11} /> Đang chuyển sang trang đăng nhập...
                </p>
              </div>
            </div>
          )}

          {/* ===== LOGIN FORM ===== */}
          <div className={`grid transition-[grid-template-rows] duration-500 ease-in-out ${tab === 'Đăng nhập' ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'}`}>
            <div className="overflow-hidden">
              <form onSubmit={handleLoginSubmit(onLogin)} className="space-y-4 pt-1">
                <div>
                  <label htmlFor="login-email" className="block text-xs font-medium text-slate-600 mb-1.5">Email</label>
                  <input
                    id="login-email"
                    type="email"
                    placeholder="ban@email.com"
                    {...regLogin('email')}
                    className={`w-full px-4 py-3 text-sm border rounded-xl focus:outline-none focus:ring-2 transition ${loginErrors.email ? 'border-red-500 focus:ring-red-200' : 'border-slate-200 focus:ring-blue-500'}`}
                  />
                  {loginErrors.email && <p className="text-red-500 text-xs mt-1.5">{loginErrors.email.message}</p>}
                </div>

                <div>
                  <label htmlFor="login-password" className="block text-xs font-medium text-slate-600 mb-1.5">Mật khẩu</label>
                  <div className="relative">
                    <input
                      id="login-password"
                      type={showLoginPassword ? 'text' : 'password'}
                      placeholder="Tối thiểu 8 ký tự"
                      {...regLogin('password')}
                      className={`w-full px-4 py-3 pr-11 text-sm border rounded-xl focus:outline-none focus:ring-2 transition ${loginErrors.password ? 'border-red-500 focus:ring-red-200' : 'border-slate-200 focus:ring-blue-500'}`}
                    />
                    <button type="button" onClick={() => setShowLoginPassword(v => !v)} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600" aria-label="Toggle">
                      {showLoginPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                  {loginErrors.password && <p className="text-red-500 text-xs mt-1.5">{loginErrors.password.message}</p>}
                </div>

                <div className="flex justify-end">
                  <a href="/forgot-password" className="text-xs text-blue-500 hover:underline">Quên mật khẩu?</a>
                </div>

                <button
                  type="submit"
                  disabled={isLoginDisabled}
                  className={`w-full py-3.5 flex items-center justify-center gap-2 font-semibold text-sm rounded-full transition-all shadow-lg bg-indigo-500 text-white hover:bg-indigo-600 shadow-indigo-200 ${isLoginDisabled ? 'opacity-70 cursor-not-allowed' : 'active:scale-[0.98]'}`}
                >
                  {isLoginDisabled && <Loader2 size={16} className="animate-spin" />}
                  Đăng nhập
                </button>
              </form>
            </div>
          </div>

          {/* ===== REGISTER FORM ===== */}
          <div className={`grid transition-[grid-template-rows] duration-500 ease-in-out ${tab === 'Đăng ký' ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'}`}>
            <div className="overflow-hidden">
              <form onSubmit={handleRegisterSubmit(onRegister)} className="space-y-4 pt-1">
                <div>
                  <label htmlFor="reg-fullname" className="block text-xs font-medium text-slate-600 mb-1.5">Họ và tên</label>
                  <input
                    id="reg-fullname"
                    type="text"
                    placeholder="Nguyễn Văn A"
                    {...regRegister('fullname')}
                    className={`w-full px-4 py-3 text-sm border rounded-xl focus:outline-none focus:ring-2 transition ${regErrors.fullname ? 'border-red-500 focus:ring-red-200' : 'border-slate-200 focus:ring-blue-500'}`}
                  />
                  {regErrors.fullname && <p className="text-red-500 text-xs mt-1.5">{regErrors.fullname.message}</p>}
                </div>

                <div>
                  <label htmlFor="reg-email" className="block text-xs font-medium text-slate-600 mb-1.5">Email</label>
                  <input
                    id="reg-email"
                    type="email"
                    placeholder="ban@email.com"
                    {...regRegister('email')}
                    className={`w-full px-4 py-3 text-sm border rounded-xl focus:outline-none focus:ring-2 transition ${regErrors.email || regServerError ? 'border-red-500 focus:ring-red-200' : 'border-slate-200 focus:ring-blue-500'}`}
                  />
                  {regErrors.email && <p className="text-red-500 text-xs mt-1.5">{regErrors.email.message}</p>}
                  {regServerError && (
                    <div className="mt-2 flex items-center gap-1.5 text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2 text-xs font-medium">
                      <span>⚠️</span> {regServerError}
                    </div>
                  )}
                </div>

                <div>
                  <label htmlFor="reg-password" className="block text-xs font-medium text-slate-600 mb-1.5">Mật khẩu</label>
                  <div className="relative">
                    <input
                      id="reg-password"
                      type={showRegPassword ? 'text' : 'password'}
                      placeholder="Tối thiểu 8 ký tự"
                      {...regRegister('password')}
                      className={`w-full px-4 py-3 pr-11 text-sm border rounded-xl focus:outline-none focus:ring-2 transition ${regErrors.password ? 'border-red-500 focus:ring-red-200' : 'border-slate-200 focus:ring-blue-500'}`}
                    />
                    <button type="button" onClick={() => setShowRegPassword(v => !v)} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600" aria-label="Toggle">
                      {showRegPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                  {regErrors.password && <p className="text-red-500 text-xs mt-1.5">{regErrors.password.message}</p>}
                  <PasswordStrengthIndicator password={regPasswordValue} />
                </div>

                <div>
                  <label htmlFor="reg-confirmPass" className="block text-xs font-medium text-slate-600 mb-1.5">Xác nhận mật khẩu</label>
                  <div className="relative">
                    <input
                      id="reg-confirmPass"
                      type={showConfirmPassword ? 'text' : 'password'}
                      placeholder="Nhập lại mật khẩu"
                      {...regRegister('confirmPass')}
                      className={`w-full px-4 py-3 pr-11 text-sm border rounded-xl focus:outline-none focus:ring-2 transition ${regErrors.confirmPass ? 'border-red-500 focus:ring-red-200' : 'border-slate-200 focus:ring-blue-500'}`}
                    />
                    <button type="button" onClick={() => setShowConfirmPassword(v => !v)} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600" aria-label="Toggle">
                      {showConfirmPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                  {regErrors.confirmPass && <p className="text-red-500 text-xs mt-1.5">{regErrors.confirmPass.message}</p>}
                </div>

                <button
                  type="submit"
                  disabled={isRegDisabled}
                  className={`w-full py-3.5 flex items-center justify-center gap-2 font-semibold text-sm rounded-full transition-all shadow-lg bg-indigo-500 text-white hover:bg-indigo-600 shadow-indigo-200 ${isRegDisabled ? 'opacity-70 cursor-not-allowed' : 'active:scale-[0.98]'}`}
                >
                  {isRegDisabled && <Loader2 size={16} className="animate-spin" />}
                  Tạo tài khoản
                </button>

                <p className="text-xs text-slate-400 text-center leading-relaxed">
                  Khi tạo tài khoản, bạn đồng ý với{' '}
                  <a href="#" className="text-blue-500 hover:underline">Điều khoản dịch vụ</a>{' '}
                  và{' '}
                  <a href="#" className="text-blue-500 hover:underline">Chính sách bảo mật</a> của Vana.
                </p>
              </form>
            </div>
          </div>

          {/* Google OAuth */}
          <div className="mt-6">
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-slate-200"></div>
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-2 bg-white text-slate-500 text-xs">Hoặc tiếp tục với</span>
              </div>
            </div>
            <div className="mt-5">
              <button
                type="button"
                onClick={() => window.location.href = 'http://localhost:5000/api/auth/google'}
                className="w-full inline-flex justify-center items-center py-2.5 px-4 border border-slate-200 rounded-xl shadow-sm bg-white text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors"
              >
                <img className="h-5 w-5 mr-2" src="https://www.svgrepo.com/show/475656/google-color.svg" alt="Google" />
                Tiếp tục với Google
              </button>
            </div>
          </div>

          {/* Switch Tab */}
          <p className="text-center text-xs text-slate-500 mt-6">
            {tab === 'Đăng nhập' ? 'Chưa có tài khoản? ' : 'Đã có tài khoản? '}
            <button
              type="button"
              onClick={() => handleTabChange(tab === 'Đăng nhập' ? 'Đăng ký' : 'Đăng nhập')}
              className="text-indigo-500 font-semibold hover:underline"
            >
              {tab === 'Đăng nhập' ? 'Đăng ký ngay' : 'Đăng nhập'}
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}
