# 🤖 VANA AI CHAT - SETUP & USAGE GUIDE

## 📋 Tổng quan

Vana AI Chat là một hệ thống chatbot tích hợp cho Vana Bookstore, hỗ trợ:
- 💬 Tư vấn sách thông minh
- 📦 Theo dõi đơn hàng
- 💡 Gợi ý cá nhân hóa
- ⭐ Hệ thống đánh giá phản hồi

---

## 🚀 INSTALLATION & SETUP

### 1️⃣ Backend Dependencies
```bash
cd backend
npm install groq-sdk
```

### 2️⃣ Environment Variables
Thêm vào file `.env` của backend:
```env
GROQ_API_KEY=your_groq_api_key_here
```

**Lấy GROQ_API_KEY:**
1. Truy cập https://console.groq.com
2. Đăng ký tài khoản
3. Vào **API Keys** → Create New API Key
4. Copy key và paste vào `.env`

### 3️⃣ Files Structure
Các files được tạo:

```
backend/
├── config/
│   └── chatPrompt.js              # System prompt cho AI
├── controllers/
│   └── chatController.js          # Chat logic
├── models/
│   └── ChatFeedback.js            # Feedback schema
├── routes/
│   └── chat.js                    # Chat endpoints
└── server.js                      # (Updated) Mount chat routes

src/
├── components/
│   └── ChatWidget.jsx             # Chat UI component
└── styles/
    └── ChatWidget.css             # Chat styling
```

### 4️⃣ API Endpoints

**POST `/api/chat/message`**
```json
{
  "messages": [
    { "role": "user", "content": "Bạn có sách nào về kinh tế?" },
    { "role": "assistant", "content": "Có, mình có..." }
  ],
  "userId": "user_id_nếu_login" 
}
```

Response:
```json
{
  "success": true,
  "data": {
    "reply": "AI response here..."
  }
}
```

**POST `/api/chat/feedback`**
```json
{
  "userMessage": "string",
  "botReply": "string",
  "rating": "up|down",
  "userId": "optional_user_id",
  "feedback": "optional_comment"
}
```

---

## 🎨 Frontend Integration

### Auto-mounted (Already done in App.jsx)
ChatWidget tự động hiển thị trên tất cả các trang (ngoại trừ admin).

### Manual Import (nếu cần dùng ở component khác)
```jsx
import ChatWidget from './components/ChatWidget';

export default function SomePage() {
  return (
    <div>
      {/* Your content */}
      <ChatWidget />
    </div>
  );
}
```

---

## 🔧 HOW IT WORKS

### Luồng xử lý message:

```
User sends message
        ↓
ChatWidget.jsx → Call /api/chat/message
        ↓
chatController.js:
  1. Validate messages
  2. findRelevantBooks(userText)
     - Detect intent from INTENT_MAP
     - Query by category / full-text search / regex
  3. getUserContext(userId)
     - Get user's order history
     - Analyze preference from past purchases
  4. Build systemPrompt with dynamic data
  5. Call Groq API (llama-3.1-8b-instant)
        ↓
Groq returns AI response
        ↓
ChatWidget shows reply + rating buttons
```

### Book Detection Logic:

1. **Intent Mapping** → Nếu detect được keyword (e.g., "kinh doanh" → "Kinh tế")
2. **Full-text Search** → Tìm từ khóa trong title/author
3. **Regex Fallback** → Nếu không được, dùng regex match

**Example:**
```javascript
"Tôi muốn mua sách về khởi nghiệp"
          ↓
detectCategory() → "Kinh tế"
          ↓
Tìm bestseller books trong category "Kinh tế"
          ↓
Format và pass vào context
```

---

## 📊 System Prompt Structure

File: `backend/config/chatPrompt.js`

Bao gồm:
- **VAI TRÒ** → Vana AI personality & guidelines
- **THÔNG TIN SHOP** → Categories, shipping, payment, contact
- **CÁCH TƯ VẤN SÁCH** → Rules for book recommendations
- **HỖ TRỢ ĐƠN HÀNG** → Order tracking logic
- **QUY TẮC QUAN TRỌNG** → Do's & Don'ts
- **DỮ LIỆU ĐỘNG** → Placeholders for:
  - `{{PREFERENCE_CONTEXT}}` - User's reading preferences
  - `{{BOOK_CONTEXT}}` - Relevant books list
  - `{{ORDER_CONTEXT}}` - Recent orders

---

## 💾 Data Flow

### Context Injection:

```javascript
// getUserContext(userId)
{
  orderCtx: "\n\nĐơn hàng gần đây:\n- #ABC123: Book x1, Book x2 | ...",
  prefCtx: "\n\nSở thích đọc: Kinh tế, Tâm lý học, ..."
}

// formatBooks(books)
"\n\nSách liên quan:\n- Title — Author | Price | Category | Rating"

// Final systemPrompt
BASE_SYSTEM
  .replace('{{PREFERENCE_CONTEXT}}', prefCtx)
  .replace('{{BOOK_CONTEXT}}', formatBooks(books))
  .replace('{{ORDER_CONTEXT}}', orderCtx)
```

---

## 🎯 USER PREFERENCES SYSTEM

### Cách nhân ra sở thích:
1. Lấy tất cả order của user
2. Extract book IDs từ orders
3. Group books by category
4. Count frequency
5. Lấy top 3 categories

**Example:**
```javascript
User mua:
- Cha Giàu Cha Nghèo (Kinh tế)
- Thói Quen Nguyên Tử (Tâm lý học)
- Dân Số Thế Giới (Kinh tế)
- Con Được Lựa Chọn (Thiếu nhi)

Preferences {
  "Kinh tế": 2,
  "Tâm lý học": 1,
  "Thiếu nhi": 1
}

→ Top 3: Kinh tế, Tâm lý học, Thiếu nhi
```

---

## 🛠️ CUSTOMIZATION

### Change AI Model
File: `backend/controllers/chatController.js` Line 131
```javascript
const completion = await groq.chat.completions.create({
  model: 'llama-3.1-70b-versatile',  // Thay model khác
  // ...
});
```

Available models:
- `llama-3.1-8b-instant` (default, nhanh, light)
- `llama-3.1-70b-versatile` (better quality, chậm hơn)
- `mixtral-8x7b-32768`

### Change Temperature (Creativity)
```javascript
temperature: 0.7  // 0 = deterministic, 1.0 = creative
```

### Change Max Tokens (Response length)
```javascript
max_tokens: 600  // Tăng = response dài hơn
```

### Change Book Limit
```javascript
.limit(6)  // Số sách được recommend tối đa
```

### Add More Keywords to Intent Map
```javascript
// backend/controllers/chatController.js
const INTENT_MAP = {
  'keyword': 'Category',
  'keyword2': 'Category',
};
```

---

## 🐛 TROUBLESHOOTING

### Issue: "Chatbot tạm thời không khả dụng"

**Solution:**
1. Check GROQ_API_KEY valid
2. Check API quota (limit API key)
3. Kiểm tra network connection
4. Check server logs: `console.error('Chat error:', error)`

### Issue: Books không relevant

**Solution:**
1. Check full-text index on Books model
2. Update INTENT_MAP keywords
3. Increase book fetch limit (line 47)

### Issue: Preference context không hiển thị

**Solution:**
1. User cần có order history
2. Orders phải có order.items[].book reference
3. Check database connection

### Issue: Feedback không save

**Solution:**
1. Check ChatFeedback model created
2. Check MongoDB connection
3. Verify userId valid (optional anyway)

---

## 📈 MONITORING

### Log conversations:
```javascript
// Thêm vào chatController.js nếu muốn log
console.log('User:', userText);
console.log('Books found:', relevantBooks.length);
console.log('AI Reply:', reply);
```

### Monitor API usage:
- Set admin dashboard track Groq API calls
- Track feedback ratings (up/down ratio)
- Monitor response times

---

## 🔐 SECURITY NOTES

✅ **Input Validation:** Messages validated before sending
✅ **Rate Limiting:** Use `express-rate-limit` on `/api/chat` if needed
✅ **Auth:** UserId optional, không require login
✅ **Injection:** No direct database queries, safe regex

**To Add Extra Security:**
```javascript
// Add rate limiter to routes
const chatLimiter = rateLimit({
  windowMs: 1 * 60 * 1000,  // 1 minute
  max: 30,                   // 30 messages/min
});

router.post('/message', chatLimiter, chat);
```

---

## 📱 RESPONSIVE DESIGN

ChatWidget tuân thủ mobile-first:
- ✅ Đầy đủ responsive trên mobile
- ✅ Full-screen chat trên device nhỏ
- ✅ Toast notifications
- ✅ Touch-friendly buttons

---

## 🚀 NEXT STEPS

Để nâng cao hơn:

1. **Persistence Chat History** - Lưu full conversation
2. **Analytics Dashboard** - Analyze user queries
3. **Email Integration** - Share chat summary
4. **Voice Support** - Text-to-speech & speech-to-text
5. **Multilingual** - English, Chinese support
6. **Custom Training** - Fine-tune model với Vana data

---

## 📞 SUPPORT

Nếu có lỗi:
1. Check console (Inspect → Console)
2. Check network tab (Network → XHR)
3. Check server logs: `npm run start` output
4. Verify `.env` GROQ_API_KEY

---

**Created:** April 14, 2026
**Version:** 1.0
**Status:** ✅ Ready to use
