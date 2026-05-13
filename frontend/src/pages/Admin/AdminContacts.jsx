import { useState, useEffect } from 'react';
import { Mail, CheckCircle, Clock, Trash2, ChevronDown, Filter, MessageSquareReply, X, Send, Eye } from 'lucide-react';
import apiClient from '../../services/apiClient';
import toast from 'react-hot-toast';

export default function AdminContacts() {
  const [contacts, setContacts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all'); // 'all', 'pending', 'resolved'
  const [replyModal, setReplyModal] = useState(null); // contact đang trả lời
  const [replyText, setReplyText] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [viewModal, setViewModal] = useState(null); // xem chi tiết

  useEffect(() => {
    fetchContacts();
  }, []);

  const fetchContacts = async () => {
    try {
      setLoading(true);
      const res = await apiClient.get('/api/contacts');
      if (res.data.success) {
        setContacts(res.data.data);
      }
    } catch (error) {
      toast.error('Lỗi khi tải danh sách liên hệ');
    } finally {
      setLoading(false);
    }
  };

  const updateStatus = async (id, newStatus) => {
    try {
      const res = await apiClient.put(`/api/contacts/${id}/status`, { status: newStatus });
      if (res.data.success) {
        toast.success('Cập nhật trạng thái thành công');
        setContacts(contacts.map(c => c._id === id ? { ...c, status: newStatus } : c));
      }
    } catch (error) {
      toast.error('Cập nhật thất bại');
    }
  };

  const deleteContact = async (id) => {
    if (!window.confirm('Bạn có chắc chắn muốn xóa tin nhắn này?')) return;
    try {
      const res = await apiClient.delete(`/api/contacts/${id}`);
      if (res.data.success) {
        toast.success('Xóa tin nhắn thành công');
        setContacts(contacts.filter(c => c._id !== id));
        if (viewModal?._id === id) setViewModal(null);
      }
    } catch (error) {
      toast.error('Xóa thất bại');
    }
  };

  const handleOpenReply = (contact) => {
    setReplyText(contact.adminReply || '');
    setReplyModal(contact);
  };

  const handleSendReply = async () => {
    if (!replyText.trim()) {
      toast.error('Vui lòng nhập nội dung phản hồi');
      return;
    }
    setIsSending(true);
    try {
      const res = await apiClient.put(`/api/contacts/${replyModal._id}/reply`, { adminReply: replyText });
      if (res.data.success) {
        toast.success('Đã gửi phản hồi thành công');
        const updated = res.data.data;
        setContacts(contacts.map(c => c._id === updated._id ? updated : c));
        setReplyModal(null);
        setReplyText('');
      }
    } catch (error) {
      toast.error('Gửi phản hồi thất bại');
    } finally {
      setIsSending(false);
    }
  };

  const filteredContacts = contacts.filter(c => {
    if (filter === 'all') return true;
    return c.status === filter;
  });

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto">
      <div className="mb-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Tin nhắn liên hệ</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Quản lý các tin nhắn từ khách hàng
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="relative">
            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              className="pl-10 pr-8 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-sm text-slate-700 dark:text-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500 appearance-none"
            >
              <option value="all">Tất cả trạng thái</option>
              <option value="pending">Chưa xử lý</option>
              <option value="resolved">Đã xử lý</option>
            </select>
            <Filter size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <ChevronDown size={16} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
          </div>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 dark:bg-slate-800/50 border-b border-slate-200 dark:border-slate-800">
                <th className="py-3 px-5 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider w-44">Khách hàng</th>
                <th className="py-3 px-5 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider w-28">Chủ đề</th>
                <th className="py-3 px-5 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Nội dung</th>
                <th className="py-3 px-5 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider w-32">Trạng thái</th>
                <th className="py-3 px-5 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider text-right w-36">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
              {filteredContacts.length === 0 ? (
                <tr>
                  <td colSpan="5" className="py-8 text-center text-slate-500 dark:text-slate-400">
                    Không có tin nhắn nào.
                  </td>
                </tr>
              ) : (
                filteredContacts.map((contact) => (
                  <tr key={contact._id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">

                    {/* Cột 1: Khách hàng + Ngày */}
                    <td className="py-3.5 px-5">
                      <div className="font-semibold text-sm text-slate-900 dark:text-white">{contact.name}</div>
                      <div className="text-xs text-slate-400 mt-0.5">
                        {new Date(contact.createdAt).toLocaleDateString('vi-VN')} · {new Date(contact.createdAt).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })}
                      </div>
                    </td>

                    {/* Cột 2: Chủ đề */}
                    <td className="py-3.5 px-5">
                      <span className="inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-medium bg-blue-50 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300 whitespace-nowrap">
                        {contact.topic}
                      </span>
                    </td>

                    {/* Cột 3: Preview nội dung */}
                    <td className="py-3.5 px-5 max-w-xs">
                      <p className="text-sm text-slate-600 dark:text-slate-300 line-clamp-2 leading-relaxed" title={contact.message}>
                        {contact.message}
                      </p>
                      {contact.adminReply && (
                        <div className="mt-1.5 flex items-center gap-1 text-xs text-green-600 dark:text-green-400 font-medium">
                          <MessageSquareReply size={11} />
                          <span>Đã phản hồi</span>
                        </div>
                      )}
                    </td>

                    {/* Cột 4: Trạng thái */}
                    <td className="py-3.5 px-5">
                      {contact.status === 'resolved' ? (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400 whitespace-nowrap">
                          <CheckCircle size={12} /> Đã xử lý
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400 whitespace-nowrap">
                          <Clock size={12} /> Chưa xử lý
                        </span>
                      )}
                    </td>

                    {/* Cột 5: Thao tác */}
                    <td className="py-3.5 px-5 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => setViewModal(contact)}
                          className="p-1.5 text-blue-500 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition-colors"
                          title="Xem chi tiết"
                        >
                          <Eye size={17} />
                        </button>
                        <button
                          onClick={() => handleOpenReply(contact)}
                          className="p-1.5 text-indigo-600 hover:bg-indigo-50 dark:hover:bg-indigo-900/20 rounded-lg transition-colors"
                          title="Trả lời"
                        >
                          <MessageSquareReply size={17} />
                        </button>
                        {contact.status === 'pending' ? (
                          <button
                            onClick={() => updateStatus(contact._id, 'resolved')}
                            className="p-1.5 text-green-600 hover:bg-green-50 dark:hover:bg-green-900/20 rounded-lg transition-colors"
                            title="Đánh dấu đã xử lý"
                          >
                            <CheckCircle size={17} />
                          </button>
                        ) : (
                          <button
                            onClick={() => updateStatus(contact._id, 'pending')}
                            className="p-1.5 text-amber-600 hover:bg-amber-50 dark:hover:bg-amber-900/20 rounded-lg transition-colors"
                            title="Đánh dấu chưa xử lý"
                          >
                            <Clock size={17} />
                          </button>
                        )}
                        <button
                          onClick={() => deleteContact(contact._id)}
                          className="p-1.5 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                          title="Xóa"
                        >
                          <Trash2 size={17} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Xem Chi Tiết */}
      {viewModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-xl w-full max-w-lg">
            <div className="flex items-center justify-between p-6 border-b border-slate-200 dark:border-slate-700">
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">Chi tiết tin nhắn</h3>
              <button
                onClick={() => setViewModal(null)}
                className="p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition"
              >
                <X size={20} />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-xs font-semibold text-slate-500 uppercase mb-1">Khách hàng</p>
                  <p className="text-sm font-medium text-slate-800 dark:text-white">{viewModal.name}</p>
                </div>
                <div>
                  <p className="text-xs font-semibold text-slate-500 uppercase mb-1">Chủ đề</p>
                  <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300">
                    {viewModal.topic}
                  </span>
                </div>
                <div>
                  <p className="text-xs font-semibold text-slate-500 uppercase mb-1">Email</p>
                  <p className="text-sm text-slate-700 dark:text-slate-300">{viewModal.email}</p>
                </div>
                {viewModal.phone && (
                  <div>
                    <p className="text-xs font-semibold text-slate-500 uppercase mb-1">Điện thoại</p>
                    <p className="text-sm text-slate-700 dark:text-slate-300">{viewModal.phone}</p>
                  </div>
                )}
                <div>
                  <p className="text-xs font-semibold text-slate-500 uppercase mb-1">Ngày gửi</p>
                  <p className="text-sm text-slate-700 dark:text-slate-300">{new Date(viewModal.createdAt).toLocaleString('vi-VN')}</p>
                </div>
                <div>
                  <p className="text-xs font-semibold text-slate-500 uppercase mb-1">Trạng thái</p>
                  {viewModal.status === 'resolved' ? (
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                      <CheckCircle size={12} /> Đã xử lý
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-amber-100 text-amber-800">
                      <Clock size={12} /> Chưa xử lý
                    </span>
                  )}
                </div>
              </div>

              <div>
                <p className="text-xs font-semibold text-slate-500 uppercase mb-2">Nội dung tin nhắn</p>
                <div className="bg-slate-50 dark:bg-slate-800 rounded-xl p-4 text-sm text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-wrap">
                  {viewModal.message}
                </div>
              </div>

              {viewModal.adminReply && (
                <div>
                  <p className="text-xs font-semibold text-green-600 uppercase mb-2 flex items-center gap-1.5">
                    <MessageSquareReply size={13} /> Phản hồi của Admin
                    {viewModal.repliedAt && (
                      <span className="text-slate-400 font-normal normal-case ml-1">
                        – {new Date(viewModal.repliedAt).toLocaleString('vi-VN')}
                      </span>
                    )}
                  </p>
                  <div className="bg-green-50 dark:bg-green-900/20 border border-green-100 dark:border-green-800 rounded-xl p-4 text-sm text-green-800 dark:text-green-300 leading-relaxed whitespace-pre-wrap">
                    {viewModal.adminReply}
                  </div>
                </div>
              )}
            </div>
            <div className="p-6 pt-0 flex justify-between gap-3">
              <button
                onClick={() => { setViewModal(null); handleOpenReply(viewModal); }}
                className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white text-sm font-medium rounded-xl hover:bg-indigo-700 transition"
              >
                <MessageSquareReply size={16} />
                {viewModal.adminReply ? 'Sửa phản hồi' : 'Trả lời'}
              </button>
              <button
                onClick={() => setViewModal(null)}
                className="px-4 py-2 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-sm font-medium rounded-xl hover:bg-slate-200 dark:hover:bg-slate-700 transition"
              >
                Đóng
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Trả Lời */}
      {replyModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-xl w-full max-w-lg">
            <div className="flex items-center justify-between p-6 border-b border-slate-200 dark:border-slate-700">
              <div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                  {replyModal.adminReply ? 'Sửa phản hồi' : 'Trả lời tin nhắn'}
                </h3>
                <p className="text-sm text-slate-500 mt-0.5">Gửi tới: <span className="font-medium text-slate-700 dark:text-slate-300">{replyModal.name}</span></p>
              </div>
              <button
                onClick={() => { setReplyModal(null); setReplyText(''); }}
                className="p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition"
              >
                <X size={20} />
              </button>
            </div>

            <div className="p-6 space-y-4">
              {/* Tin nhắn gốc */}
              <div>
                <p className="text-xs font-semibold text-slate-500 uppercase mb-2">Tin nhắn của khách</p>
                <div className="bg-slate-50 dark:bg-slate-800 rounded-xl p-3 text-sm text-slate-600 dark:text-slate-300 line-clamp-3">
                  {replyModal.message}
                </div>
              </div>

              {/* Ô nhập phản hồi */}
              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase mb-2">
                  Nội dung phản hồi <span className="text-red-500">*</span>
                </label>
                <textarea
                  rows={5}
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  placeholder="Nhập nội dung trả lời cho khách hàng..."
                  className="w-full px-4 py-3 text-sm border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-white rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
                />
              </div>
            </div>

            <div className="p-6 pt-0 flex gap-3 justify-end">
              <button
                onClick={() => { setReplyModal(null); setReplyText(''); }}
                disabled={isSending}
                className="px-5 py-2.5 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-sm font-medium rounded-xl hover:bg-slate-200 dark:hover:bg-slate-700 transition disabled:opacity-50"
              >
                Hủy
              </button>
              <button
                onClick={handleSendReply}
                disabled={isSending || !replyText.trim()}
                className="flex items-center gap-2 px-5 py-2.5 bg-indigo-600 text-white text-sm font-semibold rounded-xl hover:bg-indigo-700 transition disabled:opacity-50"
              >
                {isSending ? (
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <Send size={16} />
                )}
                {isSending ? 'Đang gửi...' : 'Gửi phản hồi'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
