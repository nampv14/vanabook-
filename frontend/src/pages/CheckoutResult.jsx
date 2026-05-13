import { useEffect, useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { CheckCircle2, XCircle, Loader2, Home, ShoppingCart } from 'lucide-react';
import { orderService } from '../services/orderService';
import { useCart } from '../context/CartContext';

export default function CheckoutResult() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const orderId = searchParams.get('orderId');
  const statusParam = searchParams.get('status');
  const { items, clearCart } = useCart();
  
  const [status, setStatus] = useState('loading'); // loading, success, failed
  const [errorMsg, setErrorMsg] = useState('');
  
  useEffect(() => {
    if (!orderId && !statusParam) {
      navigate('/shop');
      return;
    }

    if (statusParam === 'failed') {
       setStatus('failed');
       return;
    }

    let isMounted = true;
    
    const checkOrder = async () => {
      if (!orderId) return;
      try {
        const response = await orderService.getOrderById(orderId);
        
        if (response && response.data) {
           if (isMounted) {
             setStatus('success');
             clearCart();
           }
        } else {
           if (isMounted) setStatus('failed');
        }
      } catch (error) {
        if (isMounted) {
           setStatus('failed');
           setErrorMsg(error.message);
        }
      }
    };

    checkOrder();
    
    return () => { isMounted = false; };
  }, [orderId, statusParam, navigate, clearCart]);

  if (status === 'loading') {
    return (
       <div className="min-h-[60vh] flex flex-col items-center justify-center p-4">
         <Loader2 size={48} className="text-blue-500 animate-spin mb-4" />
         <h2 className="text-xl font-bold text-slate-800">Đang tra cứu trạng thái đơn hàng...</h2>
       </div>
    );
  }

  return (
    <div className="min-h-[60vh] flex items-center justify-center p-4">
      <Helmet>
        <title>{status === 'success' ? 'Thanh toán thành công' : 'Thanh toán thất bại'} | Vana Bookstore</title>
      </Helmet>
      
      <div className="text-center max-w-sm w-full bg-white p-8 rounded-3xl shadow-xl shadow-slate-200 border border-slate-100">
        {status === 'success' ? (
           <>
             <div className="w-20 h-20 bg-green-100 text-green-500 rounded-full flex items-center justify-center mx-auto mb-6">
                <CheckCircle2 size={40} />
             </div>
             <h2 className="text-2xl font-bold text-slate-900 mb-2">Thanh toán thành công!</h2>
             <p className="text-slate-500 text-sm mb-6">
               Đơn hàng #{orderId && <span className="font-semibold text-blue-600">{orderId}</span>} đã được ghi nhận thành công. Cảm ơn bạn đã mua sắm tại Vana Bookstore.
             </p>
           </>
        ) : (
           <>
             <div className="w-20 h-20 bg-red-100 text-red-500 rounded-full flex items-center justify-center mx-auto mb-6">
                <XCircle size={40} />
             </div>
             <h2 className="text-2xl font-bold text-slate-900 mb-2">Thanh toán thất bại</h2>
             <p className="text-slate-500 text-sm mb-6">
               Đơn hàng #{orderId && <span className="font-semibold text-slate-700">{orderId}</span>} thực hiện không thành công. {errorMsg && `(${errorMsg})`} Vui lòng thử lại.
             </p>
           </>
        )}
        
        <div className="space-y-3 mt-8">
          {status !== 'success' && (
            <button onClick={() => navigate('/checkout')} className="w-full py-3.5 bg-blue-500 text-white font-semibold rounded-full hover:bg-blue-600 active:scale-[0.98] transition shadow-lg shadow-blue-200 flex justify-center items-center gap-2">
              <ShoppingCart size={18} /> Thử đặt lại
            </button>
          )}
          <button onClick={() => navigate('/')} className={`w-full py-3.5 font-semibold rounded-full active:scale-[0.98] transition flex justify-center items-center gap-2 ${status === 'success' ? 'bg-blue-500 text-white shadow-lg hover:bg-blue-600 shadow-blue-200' : 'bg-slate-100 text-slate-700 hover:bg-slate-200 border border-slate-200'}`}>
            <Home size={18} /> Về trang chủ
          </button>
        </div>
      </div>
    </div>
  );
}
