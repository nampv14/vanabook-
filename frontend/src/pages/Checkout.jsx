import { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Trash2, Plus, Minus, ChevronRight, CheckCircle2, ShieldCheck, Loader2, X, Ticket, Percent, Banknote, Truck } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { Helmet } from 'react-helmet-async';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { toast } from 'react-hot-toast';
import { orderService } from '../services/orderService';
import apiClient from '../services/apiClient';

const VNPAY_BANKS = [
  { name: 'Vietcombank',  logo: 'https://cdn.vietqr.io/img/VCB.png' },
  { name: 'Agribank',     logo: 'https://cdn.vietqr.io/img/VBA.png' },
  { name: 'BIDV',         logo: 'https://cdn.vietqr.io/img/BIDV.png' },
  { name: 'VietinBank',   logo: 'https://cdn.vietqr.io/img/ICB.png' },
  { name: 'Techcombank',  logo: 'https://cdn.vietqr.io/img/TCB.png' },
  { name: 'MB Bank',      logo: 'https://cdn.vietqr.io/img/MB.png' },
  { name: 'VPBank',       logo: 'https://cdn.vietqr.io/img/VPB.png' },
  { name: 'TPBank',       logo: 'https://cdn.vietqr.io/img/TPB.png' },
  { name: 'ACB',          logo: 'https://cdn.vietqr.io/img/ACB.png' },
  { name: 'HDBank',       logo: 'https://cdn.vietqr.io/img/HDB.png' },
  { name: 'Sacombank',    logo: 'https://cdn.vietqr.io/img/STB.png' },
  { name: 'SHB',          logo: 'https://cdn.vietqr.io/img/SHB.png' },
  { name: 'VIB',          logo: 'https://cdn.vietqr.io/img/VIB.png' },
  { name: 'Nam A Bank',   logo: 'https://cdn.vietqr.io/img/NAB.png' },
  { name: 'OCB',          logo: 'https://cdn.vietqr.io/img/OCB.png' },
  { name: 'ABBank',       logo: 'https://cdn.vietqr.io/img/ABB.png' },
  { name: 'SeABank',      logo: 'https://cdn.vietqr.io/img/SEAB.png' },
  { name: 'MSB',          logo: 'https://cdn.vietqr.io/img/MSB.png' },
  { name: 'LPBank',       logo: 'https://cdn.vietqr.io/img/LPB.png' },
  { name: 'KienlongBank', logo: 'https://cdn.vietqr.io/img/KLB.png' },
  { name: 'BaoViet Bank', logo: 'https://cdn.vietqr.io/img/BVB.png' },
  { name: 'Saigonbank',   logo: 'https://cdn.vietqr.io/img/SGICB.png' },
  { name: 'VietBank',     logo: 'https://cdn.vietqr.io/img/VIETBANK.png' },
  { name: 'Viet A Bank',  logo: 'https://cdn.vietqr.io/img/VAB.png' },
];

const PAYMENT_METHODS = [
  {
    id: 'cod',
    label: 'Thanh toán khi nhận hàng (COD)',
    desc: 'Trả tiền mặt khi nhận hàng tại nhà',
    logo: null,
    icon: '💵',
    accent: 'border-slate-200',
    badge: null,
  },
  {
    id: 'momo',
    label: 'Ví MoMo',
    desc: 'Thanh toán qua ứng dụng MoMo',
    logo: 'https://cdn.haitrieu.com/wp-content/uploads/2022/10/Logo-MoMo-Square.png',
    icon: null,
    accent: 'border-pink-200',
    badge: 'text-pink-600 bg-pink-50',
    badgeText: 'Giảm thêm 5%',
  },
  {
    id: 'vnpay',
    label: 'VNPay',
    desc: 'Thanh toán qua cổng VNPay – ATM, Visa, QR',
    logo: 'https://cdn.haitrieu.com/wp-content/uploads/2022/10/Icon-VNPAY-QR.png',
    icon: null,
    accent: 'border-blue-300',
    badge: 'text-white bg-gradient-to-r from-blue-600 to-red-500',
    badgeText: '⚡ Ưu tiên',
    featured: true,
  },
];

const checkoutSchema = z.object({
  fullname: z.string().min(1, 'Họ và tên là bắt buộc'),
  phone: z.string().regex(/^0\d{9}$/, 'Số điện thoại phải có 10 số, bắt đầu bằng số 0'),
  email: z.string().min(1, 'Email là bắt buộc').email('Email không đúng định dạng'),
  address: z.string().min(1, 'Địa chỉ là bắt buộc'),
  city: z.string().min(1, 'Thành phố là bắt buộc'),
  district: z.string().min(1, 'Xã / Phường là bắt buộc'),
  note: z.string().optional()
});

export default function Checkout() {
  const { items, totalPrice, updateQty, removeFromCart, clearCart } = useCart();
  const [paymentMethod, setPaymentMethod] = useState('vnpay');
  const [submitted, setSubmitted] = useState(false);
  const [lastOrderId, setLastOrderId] = useState(null);
  const [lastOrderData, setLastOrderData] = useState(null);
  const [showOrderModal, setShowOrderModal] = useState(false);
  const [qrCodeData, setQrCodeData] = useState(null);
  const [qrError, setQrError] = useState(false);
  const [countdown, setCountdown] = useState(600);

  // Voucher state
  const [voucherInput, setVoucherInput] = useState('');
  const [appliedVoucher, setAppliedVoucher] = useState(null);
  const [voucherError, setVoucherError] = useState('');
  const [isApplyingVoucher, setIsApplyingVoucher] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting }
  } = useForm({
    resolver: zodResolver(checkoutSchema),
    mode: 'onTouched'
  });

  const baseShippingFee = totalPrice >= 200000 ? 0 : 25000;
  
  // Calculate final total
  const discountOnPrice = appliedVoucher ? (appliedVoucher.discountOnPrice || 0) : 0;
  const discountOnShip = appliedVoucher ? (appliedVoucher.discountOnShip || 0) : 0;
  const finalShippingFee = Math.max(0, baseShippingFee - discountOnShip);
  const grandTotal = Math.max(0, totalPrice - discountOnPrice) + finalShippingFee;

  // Fetch available vouchers
  const { data: vouchersData, isLoading: isLoadingVouchers } = useQuery({
    queryKey: ['vouchers', 'available', totalPrice, baseShippingFee],
    queryFn: async () => {
      if (totalPrice === 0) return { data: [] };
      const res = await apiClient.get('/api/vouchers/available', {
        params: { cartTotal: totalPrice, shippingFee: baseShippingFee }
      });
      return res.data;
    },
    enabled: items.length > 0
  });
  const availableVouchers = vouchersData?.data || [];

  const formatCountdown = (secs) => ({
    m: String(Math.floor(secs / 60)).padStart(2, '0'),
    s: String(secs % 60).padStart(2, '0'),
  });

  useEffect(() => {
    if (!qrCodeData) { setCountdown(600); return; }
    setCountdown(600);
    const timer = setInterval(() => {
      setCountdown(prev => {
        if (prev <= 1) {
          clearInterval(timer);
          setQrCodeData(null);
          toast.error('Phiên thanh toán đã hết hạn, vui lòng thử lại.');
          return 600;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [qrCodeData]);

  const handleConfirmPayment = async () => {
    try {
      if (qrCodeData?.orderId) {
        await apiClient.put(`/api/orders/${qrCodeData.orderId}/status`, { status: 'completed' });
      }
    } catch (err) {
      console.error('Failed to update order status:', err);
    }
    const oid = qrCodeData?.orderId;
    const method = qrCodeData?.method;
    const amount = qrCodeData?.amount;
    setQrCodeData(null);
    clearCart();
    setLastOrderId(oid);
    setLastOrderData({ orderId: oid, method, grandTotal: amount, paymentMethod: method?.toLowerCase() });
    setSubmitted(true);
  };

  const handleApplyVoucher = async (codeToApply = voucherInput) => {
    if (!codeToApply.trim()) {
      setVoucherError('Vui lòng nhập mã voucher');
      return;
    }
    setVoucherError('');
    setIsApplyingVoucher(true);
    try {
      const res = await apiClient.post('/api/vouchers/apply', {
        code: codeToApply,
        cartTotal: totalPrice,
        shippingFee: baseShippingFee
      });
      if (res.data.success) {
        setAppliedVoucher(res.data.data);
        setVoucherInput('');
        toast.success('Áp dụng mã voucher thành công!');
      }
    } catch (err) {
      setVoucherError(err.response?.data?.message || 'Mã voucher không hợp lệ');
      setAppliedVoucher(null);
    } finally {
      setIsApplyingVoucher(false);
    }
  };

  const removeVoucher = () => {
    setAppliedVoucher(null);
    setVoucherError('');
  };

  const onSubmit = async (data) => {
    const payload = {
      shippingInfo: data,
      paymentMethod,
      items: items.map(item => ({
        book: item._id || item.id,
        title: item.title,
        coverImage: item.coverImage,
        price: item.price,
        qty: item.qty
      })),
      voucherCode: appliedVoucher ? appliedVoucher.code : undefined,
    };

    try {
      const result = await orderService.createOrder(payload);
      const orderId = result?.data?._id || result?._id || result?.data?.order?._id || Date.now().toString();
      console.log('result:', result);
      console.log('orderId:', orderId);
      if (paymentMethod === 'cod') {
        clearCart();
        setLastOrderId(orderId);
        setLastOrderData({ orderId, method: 'COD', grandTotal, paymentMethod: 'cod' });
        setSubmitted(true);
      } else {
        setQrError(false);
        setQrCodeData({
          method: paymentMethod === 'vnpay' ? 'VNPay' : 'MoMo',
          amount: grandTotal,
          orderId // Lưu lại orderId để sử dụng khi người dùng bấm xác nhận
        });
      }
    } catch (err) {
      toast.error(err.message || 'Lỗi khi đặt hàng, vui lòng thử lại');
    }
  };

  if (submitted) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center px-4">
        <Helmet>
          <title>Đặt hàng thành công | Vana Bookstore</title>
        </Helmet>

        {/* Modal xem đơn hàng */}
        {showOrderModal && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm px-4"
            onClick={() => setShowOrderModal(false)}
          >
            <div
              className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden"
              onClick={e => e.stopPropagation()}
            >
              {/* Header modal */}
              <div className="bg-gradient-to-r from-green-500 to-emerald-600 px-6 py-5 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 bg-white/20 rounded-full flex items-center justify-center">
                    <CheckCircle2 size={18} className="text-white" />
                  </div>
                  <div>
                    <h3 className="font-bold text-white text-base">Chi tiết đơn hàng</h3>
                    <p className="text-green-100 text-xs mt-0.5">
                      Mã đơn: <span className="font-mono font-semibold">#{lastOrderId?.toString().slice(-8).toUpperCase() || '---'}</span>
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setShowOrderModal(false)}
                  className="w-8 h-8 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center text-white transition-colors"
                >
                  <X size={16} />
                </button>
              </div>

              {/* Body modal */}
              <div className="px-6 py-5 space-y-0 divide-y divide-slate-100">
                {[
                  {
                    label: 'Trạng thái',
                    value: (
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-amber-50 text-amber-700 text-xs font-semibold rounded-full">
                        <span className="w-1.5 h-1.5 bg-amber-500 rounded-full" />
                        Chờ xử lý
                      </span>
                    ),
                  },
                  {
                    label: 'Phương thức thanh toán',
                    value: (
                      <span className="font-semibold text-slate-800 text-sm">
                        {lastOrderData?.paymentMethod === 'cod'
                          ? '💵 Tiền mặt (COD)'
                          : lastOrderData?.method === 'MoMo'
                          ? '📱 Ví MoMo'
                          : '🏦 VNPay'}
                      </span>
                    ),
                  },
                  {
                    label: 'Phí giao hàng',
                    value: (
                      <span className="font-semibold text-green-600 text-sm">
                        {finalShippingFee === 0 ? 'Miễn phí' : `${finalShippingFee.toLocaleString('vi-VN')}đ`}
                      </span>
                    ),
                  },
                  {
                    label: 'Tổng cộng',
                    value: (
                      <span className="font-black text-blue-600 text-lg">
                        {(lastOrderData?.grandTotal ?? 0).toLocaleString('vi-VN')}đ
                      </span>
                    ),
                  },
                ].map(row => (
                  <div key={row.label} className="flex items-center justify-between py-3.5">
                    <span className="text-sm text-slate-500">{row.label}</span>
                    {row.value}
                  </div>
                ))}
              </div>

              {/* Footer modal */}
              <div className="px-6 pb-5 pt-1">
                <p className="text-xs text-slate-400 text-center mb-4">
                  Chúng tôi sẽ xác nhận đơn và liên hệ với bạn sớm nhất.
                </p>
                <a
                  href="/profile"
                  className="w-full flex items-center justify-center gap-2 py-3 bg-blue-500 text-white font-semibold text-sm rounded-xl hover:bg-blue-600 transition-colors"
                >
                  Xem tất cả đơn hàng của tôi →
                </a>
              </div>
            </div>
          </div>
        )}

        {/* Success card */}
        <div className="text-center max-w-sm w-full">
          <div className="w-24 h-24 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6 shadow-lg shadow-green-100">
            <CheckCircle2 size={48} className="text-green-500" />
          </div>
          <h2 className="text-2xl font-bold text-slate-900 mb-2">Đặt hàng thành công!</h2>
          <p className="text-slate-500 text-sm mb-2">
            Cảm ơn bạn đã mua hàng tại Vana.
          </p>
          {lastOrderId && (
            <p className="text-xs text-slate-400 mb-7">
              Mã đơn hàng:{' '}
              <span className="font-mono font-semibold text-slate-600">
                #{lastOrderId.toString().slice(-8).toUpperCase()}
              </span>
            </p>
          )}
          <div className="flex flex-col gap-3">
            <button
              onClick={() => setShowOrderModal(true)}
              className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-slate-900 text-white font-semibold rounded-full hover:bg-slate-700 transition-colors shadow-sm"
            >
              <CheckCircle2 size={16} />
              Xem đơn hàng
            </button>
            <a
              href="/"
              className="inline-flex items-center justify-center px-6 py-3 border-2 border-slate-200 text-slate-600 font-semibold rounded-full hover:border-blue-300 hover:text-blue-600 transition-colors"
            >
              Về trang chủ
            </a>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <Helmet>
        <title>Thanh Toán | Vana Bookstore</title>
        <meta name="description" content="Thanh toán đơn hàng sách an toàn tại Vana Bookstore." />
      </Helmet>

      {/* ── MoMo Payment Page ── */}
      {qrCodeData?.method === 'MoMo' && (
        <div className="fixed inset-0 z-50 bg-gray-50 flex flex-col overflow-auto">
          {/* Header */}
          <div className="flex items-center gap-3 px-8 py-4 bg-white border-b border-gray-100 shadow-sm">
            <img src="https://cdn.haitrieu.com/wp-content/uploads/2022/10/Logo-MoMo-Square.png" alt="MoMo" className="w-8 h-8 rounded-lg" />
            <span className="text-gray-600 font-medium text-sm">Cổng thanh toán MoMo</span>
          </div>
          {/* Body */}
          <div className="flex-1 flex items-center justify-center p-6">
            <div className="flex gap-5 max-w-3xl w-full">
              {/* Left: Order info */}
              <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 w-72 shrink-0 flex flex-col">
                <h3 className="font-bold text-gray-800 mb-5">Thông tin đơn hàng</h3>
                <div className="space-y-4 flex-1">
                  <div>
                    <p className="text-xs text-gray-400 mb-0.5">Nhà cung cấp</p>
                    <p className="font-semibold text-gray-800 text-sm">Vana Bookstore</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-400 mb-0.5">Mã đơn hàng</p>
                    <p className="font-semibold text-gray-800 text-sm font-mono">#{qrCodeData.orderId?.toString().slice(-8).toUpperCase()}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-400 mb-0.5">Mô tả</p>
                    <p className="font-semibold text-gray-800 text-sm">Hiệu sách Vana</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-400 mb-0.5">Số tiền</p>
                    <p className="font-bold text-gray-900 text-2xl">{qrCodeData.amount.toLocaleString('vi-VN')}đ</p>
                  </div>
                </div>
                {/* Countdown */}
                <div className="mt-5 p-4 bg-pink-50 rounded-xl text-center">
                  <p className="text-xs text-pink-600 font-medium mb-3">Đơn hàng sẽ hết hạn sau:</p>
                  <div className="flex justify-center gap-3">
                    <div className="bg-white border border-pink-200 rounded-lg px-4 py-2">
                      <p className="text-2xl font-bold text-pink-600 leading-none">{formatCountdown(countdown).m}</p>
                      <p className="text-xs text-gray-400 mt-1">Phút</p>
                    </div>
                    <div className="bg-white border border-pink-200 rounded-lg px-4 py-2">
                      <p className="text-2xl font-bold text-pink-600 leading-none">{formatCountdown(countdown).s}</p>
                      <p className="text-xs text-gray-400 mt-1">Giây</p>
                    </div>
                  </div>
                </div>
                <button onClick={handleConfirmPayment} className="mt-3 w-full py-2.5 bg-pink-600 text-white font-semibold rounded-xl hover:bg-pink-700 transition text-sm">
                  Tôi đã thanh toán
                </button>
                <button onClick={() => setQrCodeData(null)} className="mt-2 w-full text-pink-600 font-medium text-sm hover:underline py-1">
                  Quay về
                </button>
              </div>
              {/* Right: QR */}
              <div className="flex-1 bg-gradient-to-br from-pink-500 to-pink-700 rounded-2xl p-8 flex flex-col items-center justify-center text-white">
                <h3 className="text-xl font-bold mb-6">Quét mã QR để thanh toán</h3>
                <div className="bg-white rounded-2xl p-4 mb-6 shadow-lg">
                  {qrError ? (
                    <p className="text-sm text-red-500 w-48 text-center">Không thể tải mã QR</p>
                  ) : (
                    <img
                      src={`https://img.vietqr.io/image/TCB-19075334077013-compact2.png?amount=${qrCodeData.amount}&addInfo=VANA${qrCodeData.orderId}&accountName=PHAM VAN NAM`}
                      alt="QR MoMo"
                      width={192} height={192}
                      onError={() => setQrError(true)}
                      className="rounded-xl w-48 h-48 object-contain"
                    />
                  )}
                </div>
                <p className="text-sm text-center text-pink-100 max-w-xs">
                  Sử dụng <strong>App MoMo</strong> hoặc ứng dụng camera hỗ trợ QR code để quét mã
                </p>
                <p className="text-xs text-pink-200 mt-2">
                  Gặp khó khăn khi thanh toán? <span className="underline cursor-pointer text-pink-100">Xem Hướng dẫn</span>
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── VNPay Payment Page ── */}
      {qrCodeData?.method === 'VNPay' && (
        <div className="fixed inset-0 z-50 bg-gray-50 flex flex-col overflow-auto">
          {/* Header */}
          <div className="flex items-center justify-between px-8 py-4 bg-white shadow-sm">
            <div className="flex items-center gap-3">
              <img src="https://cdn.haitrieu.com/wp-content/uploads/2022/10/Icon-VNPAY-QR.png" alt="VNPay" className="w-8 h-8 object-contain" />
              <span className="font-bold text-gray-800">Thanh toán bằng VNPAY-QR</span>
            </div>
            <button onClick={() => setQrCodeData(null)} className="text-blue-600 font-medium text-sm hover:underline">
              Đổi phương thức khác
            </button>
          </div>
          {/* Body */}
          <div className="flex-1 flex flex-col items-center justify-center p-6 gap-5">
            <div className="bg-white rounded-2xl shadow-sm p-8 max-w-2xl w-full">
              <div className="flex gap-8">
                {/* Left: QR */}
                <div className="flex flex-col items-center shrink-0">
                  <div className="border-2 border-gray-200 rounded-2xl p-4 bg-white">
                    {qrError ? (
                      <p className="text-sm text-red-500 w-48 text-center">Không thể tải mã QR</p>
                    ) : (
                      <img
                        src={`https://img.vietqr.io/image/TCB-19075334077013-compact2.png?amount=${qrCodeData.amount}&addInfo=VANA${qrCodeData.orderId}&accountName=PHAM VAN NAM`}
                        alt="QR VNPay"
                        width={192} height={192}
                        onError={() => setQrError(true)}
                        className="w-48 h-48 object-contain rounded-xl"
                      />
                    )}
                  </div>
                  <p className="text-sm text-gray-500 mt-3">Tổng tiền: <span className="font-bold text-gray-900">{qrCodeData.amount.toLocaleString('vi-VN')} đ</span></p>
                </div>
                {/* Right: Steps + Countdown */}
                <div className="flex-1">
                  <h3 className="text-xl font-bold text-gray-800 mb-6">Quét mã QR để thanh toán</h3>
                  <div className="space-y-4">
                    {[
                      'Mở ứng dụng ngân hàng hỗ trợ VNPAY-QR trên điện thoại',
                      'Trên ứng dụng chọn tính năng Quét mã QR',
                      'Quét mã QR ở trang này và thanh toán',
                    ].map((step, i) => (
                      <div key={i} className="flex items-start gap-3">
                        <span className="w-6 h-6 rounded-full bg-blue-500 text-white text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">{i + 1}</span>
                        <p className="text-sm text-gray-600 leading-relaxed">{step}</p>
                      </div>
                    ))}
                  </div>
                  {/* Countdown */}
                  <div className="mt-6 bg-orange-50 border border-orange-100 rounded-xl p-4 text-center">
                    <p className="text-sm text-gray-500 mb-3">Giao dịch kết thúc sau</p>
                    <div className="flex justify-center items-center gap-2">
                      <span className="text-3xl font-bold text-orange-500 bg-white border border-orange-200 rounded-xl px-4 py-2 min-w-[56px]">{formatCountdown(countdown).m}</span>
                      <span className="text-2xl font-bold text-orange-400">:</span>
                      <span className="text-3xl font-bold text-orange-500 bg-white border border-orange-200 rounded-xl px-4 py-2 min-w-[56px]">{formatCountdown(countdown).s}</span>
                    </div>
                  </div>
                  <button onClick={handleConfirmPayment} className="mt-4 w-full py-3 bg-blue-600 text-white font-semibold rounded-xl hover:bg-blue-700 transition">
                    Tôi đã thanh toán
                  </button>
                </div>
              </div>
            </div>
            {/* Bank logos */}
            <div className="bg-white rounded-2xl shadow-sm p-6 max-w-2xl w-full">
              <h4 className="font-semibold text-gray-700 mb-4 flex items-center gap-2 text-sm">
                Ngân hàng hỗ trợ thanh toán
                <img src="https://cdn.haitrieu.com/wp-content/uploads/2022/10/Icon-VNPAY-QR.png" alt="" className="h-4 w-4 object-contain" />
              </h4>
              <div className="grid grid-cols-5 sm:grid-cols-8 gap-2">
                {VNPAY_BANKS.map(b => (
                  <div key={b.name} className="flex flex-col items-center gap-1 p-1.5 rounded-xl border border-gray-100 hover:border-blue-200 hover:bg-blue-50/30 transition">
                    <img
                      src={b.logo}
                      alt={b.name}
                      className="h-5 w-full object-contain"
                      onError={(e) => { e.currentTarget.style.display = 'none'; }}
                    />
                    <span className="text-[9px] text-gray-400 text-center leading-tight">{b.name}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      <h1 className="text-2xl font-bold text-slate-900 mb-8">Thanh toán</h1>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
        {/* Left: Form */}
        <form id="checkout-form" onSubmit={handleSubmit(onSubmit)} className="lg:col-span-3 space-y-6">
          {/* Shipping Info */}
          <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-sm">
            <h2 className="font-semibold text-slate-900 mb-5 flex items-center gap-2">
              <span className="w-6 h-6 bg-blue-500 text-white rounded-full text-xs flex items-center justify-center font-bold">1</span>
              Thông tin giao hàng
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {[
                { id: 'fullname', label: 'Họ và tên', type: 'text', placeholder: 'Nguyễn Văn A', span: 1 },
                { id: 'phone', label: 'Số điện thoại', type: 'tel', placeholder: '0912 345 678', span: 1 },
                { id: 'email', label: 'Email', type: 'email', placeholder: 'example@email.com', span: 2 },
                { id: 'address', label: 'Địa chỉ', type: 'text', placeholder: 'Số nhà, tên đường', span: 2 },
                { id: 'city', label: 'Tỉnh / Thành phố', type: 'text', placeholder: 'Hà Nội', span: 1 },
                { id: 'district', label: 'Xã/ Phường', type: 'text', placeholder: 'Đống Đa', span: 1 },
              ].map((field) => (
                <div key={field.id} className={field.span === 2 ? 'sm:col-span-2' : ''}>
                  <label htmlFor={field.id} className="block text-xs font-medium text-slate-600 mb-1.5">
                    {field.label} <span className="text-red-400">*</span>
                  </label>
                  <input
                    id={field.id}
                    type={field.type}
                    placeholder={field.placeholder}
                    {...register(field.id)}
                    className={`w-full px-4 py-2.5 text-sm border rounded-xl focus:outline-none focus:ring-2 transition bg-white ${errors[field.id] ? 'border-red-500 focus:ring-red-200' : 'border-slate-200 focus:ring-blue-500'
                      }`}
                  />
                  {errors[field.id] && <p className="text-red-500 text-xs mt-1.5">{errors[field.id].message}</p>}
                </div>
              ))}
              <div className="sm:col-span-2">
                <label htmlFor="note" className="block text-xs font-medium text-slate-600 mb-1.5">Ghi chú</label>
                <textarea
                  id="note"
                  rows={2}
                  placeholder="Ghi chú cho đơn hàng (không bắt buộc)..."
                  {...register('note')}
                  className="w-full px-4 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none bg-white"
                />
              </div>
            </div>
          </div>

          {/* Payment Method */}
          <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-sm">
            <h2 className="font-semibold text-slate-900 mb-5 flex items-center gap-2">
              <span className="w-6 h-6 bg-blue-500 text-white rounded-full text-xs flex items-center justify-center font-bold">2</span>
              Phương thức thanh toán
            </h2>
            <div className="space-y-3">
              {PAYMENT_METHODS.map((method) => {
                const isSelected = paymentMethod === method.id;
                return (
                  <label
                    key={method.id}
                    htmlFor={`pay-${method.id}`}
                    className={`flex items-center gap-4 p-4 rounded-xl border-2 cursor-pointer transition-all ${isSelected
                      ? method.featured
                        ? 'border-blue-400 bg-blue-50/50'
                        : 'border-blue-300 bg-blue-50/30'
                      : `${method.accent} bg-white hover:border-blue-200 hover:bg-slate-50/60`
                      }`}
                  >
                    <input
                      id={`pay-${method.id}`}
                      type="radio"
                      name="payment"
                      value={method.id}
                      checked={isSelected}
                      onChange={() => setPaymentMethod(method.id)}
                      className="accent-blue-500 w-4 h-4 shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        {method.logo ? (
                          <img src={method.logo} alt={method.label} className="w-8 h-8 rounded-lg object-contain" />
                        ) : method.icon ? (
                          <span className="text-lg">{method.icon}</span>
                        ) : null}
                        <span className={`font-semibold text-sm ${method.featured ? 'text-blue-800' : 'text-slate-800'}`}>
                          {method.label}
                        </span>
                        {method.badge && (
                          <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${method.badge}`}>
                            {method.badgeText}
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-slate-500 mt-0.5">{method.desc}</p>
                      {method.featured && (
                        <div className="flex items-center gap-1 mt-1.5 text-xs text-blue-600">
                          <ShieldCheck size={12} />
                          <span>Bảo mật SSL – hỗ trợ 40+ ngân hàng</span>
                        </div>
                      )}
                    </div>
                    {isSelected && method.featured && (
                      <div className="shrink-0 w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center">
                        <CheckCircle2 size={16} className="text-white" />
                      </div>
                    )}
                  </label>
                );
              })}
            </div>
          </div>
        </form>

        {/* Right: Cart Summary */}
        <div className="lg:col-span-2 space-y-4">
          {/* Cart items */}
          <div className="bg-white border border-slate-100 rounded-2xl p-5 shadow-sm">
            <h2 className="font-semibold text-slate-900 mb-4 flex items-center gap-2">
              <span className="w-6 h-6 bg-blue-500 text-white rounded-full text-xs flex items-center justify-center font-bold">3</span>
              Giỏ hàng ({items.length} sản phẩm)
            </h2>

            {items.length === 0 ? (
              <div className="text-center py-8">
                <p className="text-3xl mb-2">🛒</p>
                <p className="text-sm text-slate-400">Giỏ hàng trống</p>
                <a href="/shop" className="mt-3 inline-block text-sm text-blue-500 hover:underline">Tiếp tục mua sắm</a>
              </div>
            ) : (
              <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
                {items.map((item) => (
                  <div key={item.id} className="flex items-center gap-3">
                    <img src={item.coverImage} alt={item.title} className="w-12 h-16 rounded-lg object-cover shrink-0 border border-slate-100" />
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-semibold text-slate-800 line-clamp-1">{item.title}</p>
                      <p className="text-xs text-blue-600 font-medium mt-0.5">{item.price.toLocaleString('vi-VN')}đ</p>
                      <div className="flex items-center gap-1 mt-1.5">
                        <button onClick={() => updateQty(item.id, item.qty - 1)} className="w-5 h-5 rounded-full border border-slate-200 flex items-center justify-center text-slate-500 hover:border-blue-400 hover:text-blue-500 transition-colors">
                          <Minus size={10} />
                        </button>
                        <span className="text-xs font-semibold w-5 text-center">{item.qty}</span>
                        <button onClick={() => updateQty(item.id, item.qty + 1)} className="w-5 h-5 rounded-full border border-slate-200 flex items-center justify-center text-slate-500 hover:border-blue-400 hover:text-blue-500 transition-colors">
                          <Plus size={10} />
                        </button>
                      </div>
                    </div>
                    <button onClick={() => removeFromCart(item.id)} className="text-slate-300 hover:text-red-400 transition-colors shrink-0">
                      <Trash2 size={14} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Voucher */}
          <div className="bg-white border border-slate-100 rounded-2xl p-5 shadow-sm">
            <h3 className="font-semibold text-slate-900 mb-3 flex items-center gap-2 text-sm">
              <Ticket size={18} className="text-blue-500" /> Mã giảm giá / Voucher
            </h3>
            {!appliedVoucher ? (
              <div className="space-y-4">
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={voucherInput}
                    onChange={(e) => setVoucherInput(e.target.value.toUpperCase())}
                    placeholder="Nhập mã voucher..."
                    className="flex-1 px-3 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 uppercase"
                  />
                  <button
                    type="button"
                    onClick={() => handleApplyVoucher()}
                    disabled={isApplyingVoucher || !voucherInput.trim()}
                    className="px-4 py-2 bg-slate-900 text-white text-sm font-semibold rounded-xl hover:bg-slate-800 disabled:opacity-50 transition-colors shrink-0"
                  >
                    {isApplyingVoucher ? <Loader2 size={16} className="animate-spin" /> : 'Áp dụng'}
                  </button>
                </div>
                {voucherError && <p className="text-red-500 text-xs">{voucherError}</p>}

                {/* Available Vouchers List */}
                {items.length > 0 && availableVouchers.length > 0 && (
                  <div className="mt-4 pt-4 border-t border-slate-100">
                    <p className="text-xs font-semibold text-slate-500 mb-2">Voucher có thể dùng cho đơn này:</p>
                    <div className="flex overflow-x-auto gap-3 pb-2 snap-x scrollbar-thin scrollbar-thumb-slate-200 scrollbar-track-transparent">
                      {availableVouchers.map(v => (
                        <div key={v.code} className="flex flex-col justify-between p-3 border border-blue-100 bg-blue-50/50 rounded-xl hover:bg-blue-50 transition-colors min-w-[200px] shrink-0 snap-start">
                          <div className="flex items-start gap-3 mb-3">
                            <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center shadow-sm shrink-0">
                              {v.type === 'percent' && <Percent size={18} className="text-blue-500" />}
                              {v.type === 'fixed' && <Banknote size={18} className="text-green-500" />}
                              {v.type === 'freeship' && <Truck size={18} className="text-purple-500" />}
                            </div>
                            <div>
                              <p className="font-bold text-slate-800 text-sm">{v.code}</p>
                              <p className="text-xs text-slate-600 font-medium">Giảm {v.totalSaving.toLocaleString('vi-VN')}đ</p>
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleApplyVoucher(v.code)}
                            className="w-full px-3 py-1.5 bg-blue-500 text-white text-xs font-bold rounded-lg hover:bg-blue-600 transition"
                          >
                            Dùng ngay
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center justify-between p-3 bg-green-50 border border-green-200 rounded-xl">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-green-100 flex items-center justify-center shrink-0">
                    <CheckCircle2 size={16} className="text-green-600" />
                  </div>
                  <div className="flex flex-col">
                    <span className="text-sm font-bold text-green-700 uppercase">{appliedVoucher.code}</span>
                    <span className="text-xs text-green-600 font-medium">- {appliedVoucher.totalSaving.toLocaleString('vi-VN')}đ</span>
                  </div>
                </div>
                <button type="button" onClick={removeVoucher} className="p-1.5 hover:bg-green-100 rounded-full text-green-700 transition">
                  <X size={16} />
                </button>
              </div>
            )}
          </div>

          {/* Price summary */}
          <div className="bg-white border border-slate-100 rounded-2xl p-5 shadow-sm space-y-2">
            <div className="flex justify-between text-sm text-slate-600">
              <span>Tạm tính</span>
              <span>{totalPrice.toLocaleString('vi-VN')}đ</span>
            </div>
            {appliedVoucher && appliedVoucher.discountOnPrice > 0 && (
              <div className="flex justify-between text-sm text-green-600 font-medium">
                <span>Giảm giá hàng ({appliedVoucher.code})</span>
                <span>- {appliedVoucher.discountOnPrice.toLocaleString('vi-VN')}đ</span>
              </div>
            )}
            <div className="flex justify-between text-sm text-slate-600">
              <span>Phí giao hàng</span>
              <span className={baseShippingFee === 0 ? 'text-green-500 font-medium' : ''}>
                {baseShippingFee === 0 ? 'Miễn phí' : `${baseShippingFee.toLocaleString('vi-VN')}đ`}
              </span>
            </div>
            {appliedVoucher && appliedVoucher.discountOnShip > 0 && (
              <div className="flex justify-between text-sm text-purple-600 font-medium">
                <span>Hỗ trợ phí vận chuyển ({appliedVoucher.code})</span>
                <span>- {appliedVoucher.discountOnShip.toLocaleString('vi-VN')}đ</span>
              </div>
            )}
            {baseShippingFee > 0 && !appliedVoucher?.discountOnShip && (
              <p className="text-xs text-slate-400">Miễn phí vận chuyển cho đơn từ 200.000đ</p>
            )}
            <div className="border-t border-slate-100 pt-3 flex justify-between font-bold text-slate-900">
              <span>Tổng cộng</span>
              <span className="text-blue-600 text-lg">{grandTotal.toLocaleString('vi-VN')}đ</span>
            </div>

            <button
              type="submit"
              form="checkout-form"
              disabled={items.length === 0 || isSubmitting}
              className={`w-full mt-2 py-3.5 text-white font-semibold rounded-full transition-all flex items-center justify-center gap-2 shadow-lg shadow-blue-200 ${items.length === 0 || isSubmitting ? 'bg-blue-400 cursor-not-allowed opacity-70' : 'bg-blue-500 hover:bg-blue-600 active:scale-[0.98]'
                }`}
            >
              {isSubmitting && <Loader2 size={16} className="animate-spin" />}
              {isSubmitting ? 'Đang xử lý...' : 'Đặt hàng ngay'} {!isSubmitting && <ChevronRight size={16} />}
            </button>
            <p className="text-xs text-slate-400 text-center flex items-center justify-center gap-1">
              <ShieldCheck size={11} /> Thông tin của bạn được bảo mật tuyệt đối
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
