# ✅ VANA CHAT - QUICK START CHECKLIST

## 🔴 MUST DO (3 steps)

### Step 1: Install Groq SDK
```bash
cd backend
npm install groq-sdk
```

### Step 2: Get GROQ_API_KEY
1. Go to https://console.groq.com
2. Sign up / Login
3. Create new API Key
4. Copy the key

### Step 3: Add to .env
```env
GROQ_API_KEY=gsk_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
```

---

## 🟢 ALREADY DONE ✓

✓ Backend chat routes mounted
✓ ChatController with AI logic
✓ ChatFeedback model created
✓ System prompt optimized
✓ Frontend ChatWidget component integrated
✓ ChatWidget CSS styling complete
✓ Auto-shows on all pages (except admin)

---

## 🧪 TEST IT

### 1. Start Backend
```bash
cd backend
npm start
# Should see: Connected to MongoDB + Chat routes ready
```

### 2. Start Frontend
```bash
npm run dev
# Should see: Vite dev server running
```

### 3. Open in Browser
- Go to `http://localhost:5173`
- Look for 💬 bubble in bottom-right corner
- Click to open chat
- Type: "Bạn có sách gì về kinh tế không?"

### Expected Response:
- AI should recommend economics books
- Show format: 📖 Title — Author | 💰 Price | ⭐ Rating | 📌 Why suitable

---

## 🎯 USAGE EXAMPLES

### Normal User (Not Logged In)
```
User: "Tôi muốn mua sách về tâm lý học"
Bot: "Mình có vài cuốn hay về tâm lý học..."
     [List 3-4 books with prices]
```

### Logged-In User
```
User: "Có gợi ý gì cho tôi không?"
Bot: [Looks at past orders]
     "Thấy bạn thích Kinh tế & Tâm lý học, mình gợi ý..."
     [Personalized recommendations]
```

### Order Tracking
```
User: "Đơn hàng của tôi đâu?"
Bot: "Lấy từ DB + show trạng thái"
     "- #ABC123: 3 sách | 500k | Đang giao | 12/4"
```

### Rating
- After each reply: 👍 👎 buttons appear
- User click → feedback saved to DB
- Track sentiment for improvements

---

## 📊 DATABASE CHECK

Make sure collections exist:
```bash
# In MongoDB Compass or mongosh:
use vana_bookstore

# Should have:
show collections
# Output:
# books
# categories
# orders
# users
# chatfeedbacks    ← NEW (auto-created after first feedback)
```

---

## 🔧 COMMON ISSUES & FIXES

| Issue | Fix |
|-------|-----|
| "Chatbot không khả dụng" | Check GROQ_API_KEY in .env |
| No books showing | Check full-text index: `db.books.createIndex({ title: "text", author: "text" })` |
| Chat inputs not sending | Check if backend running on :5000 |
| 404 on /api/chat | Verify server.js has chat routes mounted |
| CORS error | Check backend CORS config |

---

## 🚀 FEATURES INCLUDED

| Feature | Status | Details |
|---------|--------|---------|
| Smart book recommendation | ✅ | Category + full-text search |
| User preference detection | ✅ | Learns from order history |
| Order tracking | ✅ | Shows recent orders if logged in |
| Feedback system | ✅ | 👍👎 rating + optional comments |
| Multi-turn conversation | ✅ | Context awareness (last 10 messages) |
| Mobile responsive | ✅ | Full-screen on mobile |
| Error handling | ✅ | Graceful fallbacks |
| Rate limiting ready | ✅ | Can enable to prevent spam |

---

## 📝 FILES CREATED/MODIFIED

### New Files (7)
1. `backend/config/chatPrompt.js` - System prompt
2. `backend/models/ChatFeedback.js` - Feedback schema
3. `backend/controllers/chatController.js` - Logic
4. `backend/routes/chat.js` - Endpoints
5. `src/components/ChatWidget.jsx` - UI
6. `src/styles/ChatWidget.css` - Styling
7. `CHAT_SETUP.md` - Full documentation

### Modified Files (3)
1. `backend/server.js` - Added chat routes
2. `backend/package.json` - Added groq-sdk
3. `src/App.jsx` - Added ChatWidget import + integration

---

## 💻 QUICK TERMINAL COMMANDS

```bash
# Backend setup
cd backend && npm install groq-sdk && npm start

# Frontend setup
npm run dev

# Check if API working
curl -X POST http://localhost:5000/api/chat/message \
  -H "Content-Type: application/json" \
  -d '{"messages":[{"role":"user","content":"Hello"}]}'
```

---

## 🎉 DONE!

Everything is ready. Just:
1. ✅ npm install groq-sdk (backend)
2. ✅ Add GROQ_API_KEY to .env
3. ✅ npm start (backend) + npm run dev (frontend)
4. ✅ Open http://localhost:5173
5. ✅ Click 💬 bubble and chat!

---

**Last Updated:** April 14, 2026
**Version:** 1.0
**Status:** ✅ Ready for Production
