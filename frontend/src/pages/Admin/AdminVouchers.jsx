import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Ticket, Plus, Trash2, ToggleLeft, ToggleRight, X, Loader2, Percent, Banknote, Truck, AlertTriangle } from 'lucide-react';
import apiClient from '../../services/apiClient';
import toast from 'react-hot-toast';

const TYPE_CONFIG = {
  percent:  { label: 'Giảm %',     color: 'bg-blue-100 text-blue-700 border-blue-200',   icon: <Percent size={12} /> },
  fixed:    { label: 'Giảm tiền',  color: 'bg-green-100 text-green-700 border-green-200', icon: <Banknote size={12} /> },
  freeship: { label: 'Free Ship',  color: 'bg-purple-100 text-purple-700 border-purple-200', icon: <Truck size={12} /> },
};

const TABS = [
  { id: 'percent',  label: 'Giảm %',    icon: <Percent size={16} /> },
  { id: 'fixed',    label: 'Giảm tiền', icon: <Banknote size={16} /> },
  { id: 'freeship', label: 'Free Ship', icon: <Truck size={16} /> },
];

const formatVND = (n) => n != null ? new Intl.NumberFormat('vi-VN').format(n) + 'đ' : '—';
const formatDate = (d) => d ? new Date(d).toLocaleDateString('vi-VN') : '—';

// Default form per tab
const defaultForm = (type) => ({
  code: '', type,
  discountPercent: '',
  maxDiscount: '',
  discountAmount: '',
  minOrderValue: '',
  usageLimit: '',
  perUserLimit: '1',
  expiresAt: '',
  isActive: true,
});

export default function AdminVouchers() {
  const qc = useQueryClient();
  const [activeTab, setActiveTab] = useState('percent');
  const [form, setForm] = useState(defaultForm('percent'));
  const [showForm, setShowForm] = useState(false);
  const [deleteId, setDeleteId] = useState(null);

  // ── Queries ─────────────────────────────────────────────────────────────────
  const { data: resp, isLoading } = useQuery({
    queryKey: ['admin', 'vouchers'],
    queryFn: () => apiClient.get('/api/vouchers').then(r => r.data),
  });
  const vouchers = resp?.data || [];
  const filtered = vouchers.filter(v => v.type === activeTab);

  // ── Mutations ────────────────────────────────────────────────────────────────
  const createMutation = useMutation({
    mutationFn: (data) => apiClient.post('/api/vouchers', data),
    onSuccess: () => {
      toast.success('Tạo voucher thành công!');
      qc.invalidateQueries({ queryKey: ['admin', 'vouchers'] });
      setShowForm(false);
      setForm(defaultForm(activeTab));
    },
    onError: (e) => toast.error(e?.response?.data?.message || 'Lỗi tạo voucher'),
  });

  const toggleMutation = useMutation({
    mutationFn: ({ id, isActive }) => apiClient.put(`/api/vouchers/${id}`, { isActive }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['admin', 'vouchers'] }),
    onError: () => toast.error('Không thể cập nhật trạng thái'),
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => apiClient.delete(`/api/vouchers/${id}`),
    onSuccess: () => {
      toast.success('Đã xóa voucher');
      qc.invalidateQueries({ queryKey: ['admin', 'vouchers'] });
      setDeleteId(null);
    },
    onError: () => toast.error('Không thể xóa voucher'),
  });

  // ── Helpers ──────────────────────────────────────────────────────────────────
  const handleTabChange = (t) => {
    setActiveTab(t);
    setShowForm(false);
    setForm(defaultForm(t));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const payload = {
      code: form.code,
      type: form.type,
      minOrderValue: Number(form.minOrderValue) || 0,
      usageLimit: Number(form.usageLimit),
      perUserLimit: Number(form.perUserLimit) || 1,
      expiresAt: form.expiresAt,
      isActive: form.isActive,
    };
    if (form.type === 'percent') {
      payload.discountPercent = Number(form.discountPercent);
      if (form.maxDiscount) payload.maxDiscount = Number(form.maxDiscount);
    } else if (form.type === 'fixed') {
      payload.discountAmount = Number(form.discountAmount);
    }
    createMutation.mutate(payload);
  };

  const field = (id, label, type = 'text', placeholder = '', required = false) => (
    <div>
      <label className="block text-xs font-semibold text-slate-600 mb-1.5">
        {label}{required && <span className="text-red-500 ml-0.5">*</span>}
      </label>
      <input
        id={id}
        type={type}
        placeholder={placeholder}
        value={form[id]}
        onChange={e => setForm(f => ({ ...f, [id]: e.target.value }))}
        required={required}
        className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
      />
    </div>
  );

  // ── Render ───────────────────────────────────────────────────────────────────
  return (
    <div className="space-y-6 relative">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
          <Ticket size={24} className="text-blue-500" /> Quản lý Voucher
        </h1>
        <button
          onClick={() => { setShowForm(v => !v); setForm(defaultForm(activeTab)); }}
          className="flex items-center gap-2 px-4 py-2.5 bg-blue-500 text-white font-semibold rounded-xl hover:bg-blue-600 transition shadow-lg shadow-blue-200 text-sm"
        >
          <Plus size={16} /> Tạo voucher
        </button>
      </div>

      {/* 3 Tabs */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-2 flex gap-1">
        {TABS.map(t => (
          <button
            key={t.id}
            onClick={() => handleTabChange(t.id)}
            className={`flex-1 flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-sm font-semibold transition ${
              activeTab === t.id
                ? 'bg-blue-500 text-white shadow-md shadow-blue-200'
                : 'text-slate-500 hover:bg-slate-50'
            }`}
          >
            {t.icon} {t.label}
            <span className={`text-xs px-1.5 py-0.5 rounded-full font-bold ${
              activeTab === t.id ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-500'
            }`}>
              {vouchers.filter(v => v.type === t.id).length}
            </span>
          </button>
        ))}
      </div>

      {/* Create Form */}
      {showForm && (
        <div className="bg-white rounded-2xl border border-blue-100 shadow-sm p-6">
          <div className="flex items-center justify-between mb-5">
            <h2 className="font-bold text-slate-900 flex items-center gap-2">
              {TYPE_CONFIG[activeTab].icon}
              Tạo voucher "{TYPE_CONFIG[activeTab].label}"
            </h2>
            <button onClick={() => setShowForm(false)} className="text-slate-400 hover:text-slate-600 p-1 rounded-full">
              <X size={18} />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {/* Chung */}
            {field('code', 'Mã Voucher', 'text', 'VD: GIAM20', true)}

            {/* Theo type */}
            {activeTab === 'percent' && <>
              {field('discountPercent', 'Phần trăm giảm (%)', 'number', 'VD: 20', true)}
              {field('maxDiscount', 'Giảm tối đa (đ)', 'number', 'Không bắt buộc')}
            </>}

            {activeTab === 'fixed' &&
              field('discountAmount', 'Số tiền giảm (đ)', 'number', 'VD: 50000', true)
            }

            {/* Chung phần 2 */}
            {field('minOrderValue', 'Đơn tối thiểu (đ)', 'number', 'VD: 200000')}
            {field('usageLimit', 'Tổng lượt dùng', 'number', 'VD: 100', true)}
            {field('perUserLimit', 'Giới hạn / user', 'number', 'VD: 1')}
            {field('expiresAt', 'Thời hạn', 'date', '', true)}

            {/* Active toggle */}
            <div className="flex items-center gap-3 pt-5">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.isActive}
                  onChange={e => setForm(f => ({ ...f, isActive: e.target.checked }))}
                  className="w-4 h-4 accent-blue-600"
                />
                <span className="text-sm font-medium text-slate-700">Kích hoạt ngay</span>
              </label>
            </div>

            {/* Submit */}
            <div className="sm:col-span-2 lg:col-span-3 flex justify-end pt-2 border-t border-slate-100 mt-2">
              <button
                type="submit"
                disabled={createMutation.isPending}
                className="flex items-center gap-2 px-6 py-2.5 bg-blue-500 text-white font-semibold rounded-xl hover:bg-blue-600 transition disabled:opacity-60 text-sm shadow-lg shadow-blue-200"
              >
                {createMutation.isPending && <Loader2 size={14} className="animate-spin" />}
                Tạo Voucher
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Voucher List */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
        {isLoading ? (
          <div className="flex items-center justify-center py-16 text-blue-500">
            <Loader2 size={36} className="animate-spin" />
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-16 text-slate-400">
            <Ticket size={40} className="mx-auto mb-3 opacity-30" />
            <p className="font-medium">Chưa có voucher "{TYPE_CONFIG[activeTab].label}" nào</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left min-w-[800px]">
              <thead className="bg-slate-50 text-slate-500 text-xs uppercase tracking-wider">
                <tr>
                  <th className="px-5 py-3.5 font-semibold">Mã</th>
                  <th className="px-5 py-3.5 font-semibold">Ưu đãi</th>
                  <th className="px-5 py-3.5 font-semibold">Đơn tối thiểu</th>
                  <th className="px-5 py-3.5 font-semibold">Lượt dùng</th>
                  <th className="px-5 py-3.5 font-semibold">Hạn</th>
                  <th className="px-5 py-3.5 font-semibold text-center">Trạng thái</th>
                  <th className="px-5 py-3.5 font-semibold text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map(v => {
                  const isExpired = new Date(v.expiresAt) < new Date();
                  const isExhausted = v.usedCount >= v.usageLimit;
                  return (
                    <tr key={v._id} className="hover:bg-slate-50/60 transition">
                      <td className="px-5 py-3.5">
                        <span className="font-mono font-bold text-slate-800 text-sm bg-slate-100 px-2 py-1 rounded-lg">
                          {v.code}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-sm text-slate-700 font-medium">
                        {v.type === 'percent' && (
                          <>
                            Giảm <span className="text-blue-600 font-bold">{v.discountPercent}%</span>
                            {v.maxDiscount ? <span className="text-slate-400 text-xs ml-1">(tối đa {formatVND(v.maxDiscount)})</span> : ''}
                          </>
                        )}
                        {v.type === 'fixed' && <>Giảm <span className="text-green-600 font-bold">{formatVND(v.discountAmount)}</span></>}
                        {v.type === 'freeship' && <span className="text-purple-600 font-bold">Miễn phí vận chuyển</span>}
                      </td>
                      <td className="px-5 py-3.5 text-sm text-slate-600">
                        {v.minOrderValue > 0 ? formatVND(v.minOrderValue) : 'Không'}
                      </td>
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-1">
                          <div className="flex-1 max-w-[80px] h-1.5 bg-slate-100 rounded-full overflow-hidden">
                            <div
                              className="h-full bg-blue-500 rounded-full"
                              style={{ width: `${Math.min(100, (v.usedCount / v.usageLimit) * 100)}%` }}
                            />
                          </div>
                          <span className="text-xs text-slate-500 whitespace-nowrap">{v.usedCount}/{v.usageLimit}</span>
                        </div>
                        <p className="text-[10px] text-slate-400 mt-0.5">Tối đa {v.perUserLimit}x/user</p>
                      </td>
                      <td className="px-5 py-3.5 text-sm">
                        <span className={isExpired ? 'text-red-500 font-medium' : 'text-slate-600'}>
                          {formatDate(v.expiresAt)}
                          {isExpired && <span className="ml-1 text-xs">(Hết hạn)</span>}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-center">
                        {isExpired || isExhausted ? (
                          <span className="inline-flex px-2 py-1 bg-slate-100 text-slate-400 text-xs font-bold rounded-full">
                            {isExhausted ? 'Hết lượt' : 'Hết hạn'}
                          </span>
                        ) : (
                          <button
                            onClick={() => toggleMutation.mutate({ id: v._id, isActive: !v.isActive })}
                            disabled={toggleMutation.isPending}
                            className="flex items-center gap-1.5 mx-auto"
                            title={v.isActive ? 'Đang bật – Click để tắt' : 'Đang tắt – Click để bật'}
                          >
                            {v.isActive
                              ? <ToggleRight size={24} className="text-green-500" />
                              : <ToggleLeft size={24} className="text-slate-400" />}
                            <span className={`text-xs font-semibold ${v.isActive ? 'text-green-600' : 'text-slate-400'}`}>
                              {v.isActive ? 'Bật' : 'Tắt'}
                            </span>
                          </button>
                        )}
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <button
                          onClick={() => setDeleteId(v._id)}
                          className="w-8 h-8 rounded-full flex items-center justify-center text-red-500 hover:bg-red-50 transition ml-auto"
                          title="Xóa"
                        >
                          <Trash2 size={15} />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Delete confirm */}
      {deleteId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={() => setDeleteId(null)} />
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-sm p-6 text-center relative z-10">
            <div className="w-14 h-14 bg-red-50 text-red-500 rounded-full flex items-center justify-center mx-auto mb-4">
              <AlertTriangle size={28} />
            </div>
            <h3 className="font-bold text-slate-900 mb-2">Xóa voucher?</h3>
            <p className="text-sm text-slate-500 mb-6">Hành động này không thể hoàn tác.</p>
            <div className="flex gap-3">
              <button
                onClick={() => setDeleteId(null)}
                className="flex-1 py-2.5 border border-slate-200 rounded-xl font-medium text-slate-600 hover:bg-slate-50 transition text-sm"
              >
                Huỷ
              </button>
              <button
                onClick={() => deleteMutation.mutate(deleteId)}
                disabled={deleteMutation.isPending}
                className="flex-1 flex items-center justify-center gap-2 py-2.5 bg-red-500 text-white font-semibold rounded-xl hover:bg-red-600 transition text-sm disabled:opacity-60"
              >
                {deleteMutation.isPending && <Loader2 size={14} className="animate-spin" />}
                Xóa
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
