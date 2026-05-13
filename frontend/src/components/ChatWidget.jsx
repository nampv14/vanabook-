import React, { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import '../styles/ChatWidget.css';

// ─── Helpers ─────────────────────────────────────────────────────────────────

/** Strip markdown asterisks */
function stripMd(text) {
  return text.replace(/\*\*(.*?)\*\*/g, '$1').replace(/\*(.*?)\*/g, '$1');
}

/** Render plain text, line by line, stripped of markdown */
function MessageBody({ content }) {
  // Remove any echoed book list block the AI might have appended
  let clean = content
    .replace(/📚 Sách có sẵn.*$/s, '')
    .replace(/📚 Sách liên quan.*$/s, '')
    .trim();

  // Remove book listing lines (e.g., "- Vũ Trụ — Carl Sagan | 149.000đ")
  // Pattern: starts with "- ", contains "—", usually has "|" and price
  clean = clean
    .split('\n')
    .filter(line => {
      const trimmed = line.trim();
      // Remove lines that look like book listings:
      // - Start with dash
      // - Have author separator (—) or pipe separator (|)
      // - Optional: contain price pattern (xxxđ) or rating (⭐)
      if (/^-\s+.*?—.*/.test(trimmed)) return false;
      if (/^\d+\)\s+.*?—.*/.test(trimmed)) return false;
      if (/^[-•]\s+.*?\|.*/.test(trimmed)) return false;
      return true;
    })
    .join('\n')
    .trim();

  const lines = clean.split('\n');

  return (
    <div className="message-body">
      {lines.map((line, i) => {
        const text = stripMd(line);
        if (!text.trim()) return <div key={i} className="chat-spacer" />;
        return <p key={i} className="chat-line">{text}</p>;
      })}
    </div>
  );
}

/** Clickable book card from real DB data */
function BookCard({ book }) {
  const formatPrice = (p) =>
    new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(p);

  return (
    <Link to={`/book/${book._id}`} className="chat-book-card" target="_self">
      <div className="chat-book-cover">
        {book.coverImage ? (
          <img src={book.coverImage} alt={book.title} />
        ) : (
          <div className="chat-book-cover-placeholder">📖</div>
        )}
      </div>
      <div className="chat-book-info">
        <p className="chat-book-title">{book.title}</p>
        <p className="chat-book-author">{book.author}</p>
        <div className="chat-book-meta">
          <span className="chat-book-price">{formatPrice(book.price)}</span>
          {book.rating && (
            <span className="chat-book-rating">⭐ {book.rating}</span>
          )}
        </div>
        {(book.isBestSeller || book.isFlashSale) && (
          <div className="chat-book-tags">
            {book.isBestSeller && <span className="tag-bestseller">Bán chạy</span>}
            {book.isFlashSale && <span className="tag-flash">Flash Sale</span>}
          </div>
        )}
      </div>
      <div className="chat-book-arrow">›</div>
    </Link>
  );
}

// ─── Main Component ───────────────────────────────────────────────────────────

export default function ChatWidget() {
  const { user } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    {
      id: 'init',
      role: 'assistant',
      content: 'Xin chào! Mình là Vana, trợ lý AI của bookstore 📚\nBạn cần tìm sách hay hỏi gì cứ nhắn mình nhé!',
      books: [],
      timestamp: new Date()
    }
  ]);
  const [inputValue, setInputValue] = useState('');
  const [loading, setLoading] = useState(false);
  const [ratingMessage, setRatingMessage] = useState(null);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSendMessage = async () => {
    if (!inputValue.trim()) return;

    const userMsg = {
      id: Date.now(),
      role: 'user',
      content: inputValue,
      books: [],
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMsg]);
    setInputValue('');
    setLoading(true);

    try {
      const apiMessages = messages
        .filter(m => m.id !== 'init')
        .map(m => ({ role: m.role, content: m.content }))
        .concat({ role: 'user', content: inputValue });

      const response = await fetch(`${import.meta.env.VITE_API_URL}/api/chat/message`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: apiMessages, userId: user?._id || null })
      });

      if (!response.ok) throw new Error(`HTTP ${response.status}`);

      const data = await response.json();

      if (data.success) {
        const botMsg = {
          id: Date.now() + 1,
          role: 'assistant',
          content: data.data.reply,
          books: data.data.books || [],
          timestamp: new Date()
        };
        setMessages(prev => [...prev, botMsg]);
        setRatingMessage(botMsg.id);
        setTimeout(() => setRatingMessage(null), 30000);
      } else {
        setMessages(prev => [...prev, {
          id: Date.now() + 2,
          role: 'assistant',
          content: data.message || 'Xin lỗi, có lỗi xảy ra. Vui lòng thử lại.',
          books: [],
          timestamp: new Date()
        }]);
      }
    } catch {
      setMessages(prev => [...prev, {
        id: Date.now() + 3,
        role: 'assistant',
        content: 'Xin lỗi, không thể kết nối. Vui lòng thử lại sau.',
        books: [],
        timestamp: new Date()
      }]);
    } finally {
      setLoading(false);
    }
  };

  const handleFeedback = async (rating, messageId) => {
    try {
      const botMessage = messages.find(m => m.id === messageId);
      const userMessage = messages
        .slice(0, messages.indexOf(botMessage))
        .reverse()
        .find(m => m.role === 'user');
      if (!botMessage || !userMessage) return;

      await fetch(`${import.meta.env.VITE_API_URL}/api/chat/feedback`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userMessage: userMessage.content,
          botReply: botMessage.content,
          rating,
          userId: user?._id || null
        })
      });
      setRatingMessage(null);
    } catch (e) {
      console.error('Feedback error:', e);
    }
  };

  const handleKeyDown = e => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const formatTime = ts =>
    ts.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });

  return (
    <>
      {/* Bubble */}
      <button
        className={`chat-bubble ${isOpen ? 'hidden' : ''}`}
        onClick={() => setIsOpen(true)}
        aria-label="Mở chat"
      >
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
        </svg>
      </button>

      {/* Chat Window */}
      {isOpen && (
        <div className="chat-container">
          {/* Header */}
          <div className="chat-header">
            <div className="chat-header-avatar">V</div>
            <div className="chat-header-info">
              <h3>Vana Bot</h3>
              <div className="status-row">
                <span className="status-dot" />
                <p className="status">Trực tuyến</p>
              </div>
            </div>
            <button className="close-btn" onClick={() => setIsOpen(false)} aria-label="Đóng">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>
          </div>

          {/* Messages */}
          <div className="chat-messages">
            {messages.map(msg => (
              <div key={msg.id}>
                <div className={`message-group ${msg.role}`}>
                  {msg.role === 'assistant' && <div className="bot-avatar">V</div>}
                  <div className="message-bubble">
                    {msg.role === 'assistant'
                      ? <MessageBody content={msg.content} />
                      : <p className="chat-line">{msg.content}</p>
                    }
                    <span className="message-time">{formatTime(msg.timestamp)}</span>
                  </div>
                </div>

                {/* Book cards from real DB — only for assistant messages with books */}
                {msg.role === 'assistant' && msg.books && msg.books.length > 0 && (
                  <div className="chat-books-section">
                    {msg.books.map(book => (
                      <BookCard key={book._id} book={book} />
                    ))}
                  </div>
                )}

                {/* Feedback */}
                {ratingMessage === msg.id && msg.role === 'assistant' && (
                  <div className="feedback-buttons">
                    <span className="feedback-label">Hữu ích không?</span>
                    <button className="btn-feedback like" onClick={() => handleFeedback('up', msg.id)}>👍</button>
                    <button className="btn-feedback dislike" onClick={() => handleFeedback('down', msg.id)}>👎</button>
                  </div>
                )}
              </div>
            ))}

            {loading && (
              <div className="message-group assistant">
                <div className="bot-avatar">V</div>
                <div className="message-bubble typing">
                  <span className="dot" /><span className="dot" /><span className="dot" />
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input */}
          <div className="chat-input-area">
            <textarea
              className="chat-input"
              value={inputValue}
              onChange={e => setInputValue(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Hỏi về sách, đơn hàng..."
              rows={1}
              disabled={loading}
            />
            <button
              className="btn-send"
              onClick={handleSendMessage}
              disabled={!inputValue.trim() || loading}
              aria-label="Gửi"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                <line x1="22" y1="2" x2="11" y2="13" />
                <polygon points="22 2 15 22 11 13 2 9 22 2" />
              </svg>
            </button>
          </div>
        </div>
      )}
    </>
  );
}
