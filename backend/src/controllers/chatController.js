const Groq = require('groq-sdk');
const Book = require('../models/Book');
const Order = require('../models/Order');
const Category = require('../models/Category');
const ChatFeedback = require('../models/ChatFeedback');
const BASE_SYSTEM = require('../../config/chatPrompt');

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

// ─── Intent → Category map ────────────────────────────────────────────────────
// Fix vấn đề: user nói "kinh doanh" nhưng DB lưu category "Kinh tế"
const INTENT_MAP = {
  'kinh doanh': 'Kinh tế', 'khởi nghiệp': 'Kinh tế', 'startup': 'Kinh tế',
  'đầu tư': 'Kinh tế', 'tài chính': 'Kinh tế', 'làm giàu': 'Kinh tế',
  'kinh tế': 'Kinh tế', 'marketing': 'Kinh tế', 'bán hàng': 'Kinh tế',
  'quản trị': 'Kinh tế', 'thương mại': 'Kinh tế', 'lãnh đạo': 'Kinh tế',
  'doanh nghiệp': 'Kinh tế', 'quản lý': 'Kinh tế',
  'tâm lý': 'Tâm lý học', 'cảm xúc': 'Tâm lý học', 'tư duy': 'Tâm lý học',
  'kỹ năng sống': 'Tâm lý học', 'kỹ năng mềm': 'Tâm lý học',
  'kỹ năng': 'Tâm lý học', 'phát triển bản thân': 'Tâm lý học',
  'self help': 'Tâm lý học', 'thói quen': 'Tâm lý học',
  'hạnh phúc': 'Tâm lý học', 'stress': 'Tâm lý học', 'giao tiếp': 'Tâm lý học',
  'thiếu nhi': 'Thiếu nhi', 'trẻ em': 'Thiếu nhi', 'cho bé': 'Thiếu nhi',
  'con nít': 'Thiếu nhi', 'truyện tranh': 'Thiếu nhi', 'con nhỏ': 'Thiếu nhi',
  'lịch sử': 'Lịch sử', 'chiến tranh': 'Lịch sử', 'cổ đại': 'Lịch sử',
  'văn học': 'Văn học Việt Nam', 'truyện ngắn': 'Văn học Việt Nam',
  'tiểu thuyết': 'Tiểu thuyết', 'nguyễn nhật ánh': 'Thiếu nhi',
  'khoa học': 'Khoa học', 'vần trụ': 'Khoa học', 'kỹ thuật': 'Khoa học',
};

function detectCategory(message) {
  const lower = message.toLowerCase();
  for (const [kw, cat] of Object.entries(INTENT_MAP)) {
    if (lower.includes(kw)) return cat;
  }
  return null;
}

/**
 * Detect nếu user chỉ chào hỏi (không cần gợi ý sách)
 */
function isGreeting(message) {
  const lower = message.toLowerCase().trim();
  const greetings = [
    'hi', 'hello', 'xin chào', 'chào', 'chào bạn',
    'hey', 'halo', 'hí', 'chào mình',
    'xin lỗi', 'ok', 'được', 'thanks', 'cảm ơn',
    'tạm biệt', 'bye', 'goodbye', 'yup', 'vâng'
  ];
  return greetings.some(g => lower === g || lower.startsWith(g + ' '));
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

/**
 * Tìm sách liên quan dựa vào message của user
 * Priority: 1) Category detection → 2) Full-text search → 3) Regex fallback
 */
async function findRelevantBooks(message) {
  try {
    const detectedCat = detectCategory(message);
    let books = [];

    // 1) Tìm theo category nếu detect được intent
    if (detectedCat) {
      const cat = await Category.findOne({ name: new RegExp(`^${detectedCat}$`, 'i') }).lean();
      if (cat) {
        books = await Book.find({ category: cat._id, stock: { $gt: 0 } })
          .populate('category', 'name')
          .sort({ isBestSeller: -1, rating: -1 })
          .limit(6)
          .lean();
      }
    }

    // 2) Full-text search nếu category tìm không được
    if (!books.length) {
      const kw = message.replace(/[^\w\sÀ-ỹ]/gi, '').trim();
      if (kw) {
        books = await Book.find(
          { $text: { $search: kw }, stock: { $gt: 0 } },
          { score: { $meta: 'textScore' } }
        )
          .sort({ score: { $meta: 'textScore' } })
          .populate('category', 'name')
          .limit(6)
          .lean();
      }
    }

    // 3) Regex fallback
    if (!books.length) {
      const words = message.split(/\s+/).filter((w) => w.length > 2);
      if (words.length) {
        const regex = new RegExp(words.slice(0, 3).join('|'), 'i');
        books = await Book.find({
          $or: [{ title: regex }, { author: regex }],
          stock: { $gt: 0 }
        })
          .populate('category', 'name')
          .limit(6)
          .lean();
      }
    }

    // 4) Final fallback: top bestsellers if still empty
    if (!books.length) {
      books = await Book.find({ isBestSeller: true, stock: { $gt: 0 } })
        .populate('category', 'name')
        .sort({ rating: -1 })
        .limit(4)
        .lean();
    }

    return books;
  } catch (error) {
    console.error('Error finding relevant books:', error);
    return [];
  }
}

/**
 * Format danh sách sách thành chuỗi dễ đọc cho prompt
 */
function formatBooks(books) {
  if (!books.length) return '';
  // Only used as context hint for the AI - frontend renders cards from actual book objects
  const lines = books.map((b) => `📖 ${b.title} — ${b.author}`);
  return `\n\n📚 Sách có sẵn trong kho (CHỈ được gợi ý từ danh sách này):\n${lines.join('\n')}`;
}

/**
 * Tìm đơn hàng cụ thể nếu user gõ mã đơn hàng
 */
async function findSpecificOrder(message) {
  // Tìm ID 8-24 ký tự hex có thể đi kèm VANA hoặc dấu #
  const orderIdMatch = message.match(/(?:vana)?#?([a-f0-9]{8,24})/i);
  if (!orderIdMatch) return null;
  
  const code = orderIdMatch[1].toLowerCase();
  try {
    if (code.length === 24) {
      return await Order.findById(code).populate('items.book', 'title').lean();
    } else if (code.length >= 8) {
      const orders = await Order.aggregate([
        { $addFields: { idString: { $toString: "$_id" } } },
        { $match: { idString: { $regex: `${code}$`, $options: 'i' } } }
      ]);
      if (orders.length > 0) {
         return await Order.findById(orders[0]._id).populate('items.book', 'title').lean();
      }
    }
  } catch (e) {
    console.error('Error finding specific order:', e);
  }
  return null;
}

/**
 * Lấy context từ user (lịch sử mua, sở thích)
 */
async function getUserContext(userId) {
  if (!userId) return { orderCtx: '', prefCtx: '' };
  try {
    const orders = await Order.find({ user: userId, status: { $ne: 'cancelled' } })
      .sort({ createdAt: -1 })
      .limit(10)
      .lean();

    if (!orders.length) {
      return { orderCtx: '', prefCtx: '' };
    }

    const statusMap = {
      pending:    'Chờ xử lý',
      processing: 'Đang xử lý',
      delivered:  'Đã giao hàng',
      completed:  'Hoàn thành',
      cancelled:  'Đã huỷ'
    };

    const orderLines = orders.slice(0, 2).map((o) =>
      `- #${o._id.toString().slice(-6).toUpperCase()}: ${o.items.map((i) => `${i.title} x${i.qty}`).join(', ')} | ${o.totalPrice.toLocaleString('vi-VN')}đ | ${statusMap[o.status] || 'N/A'} | ${new Date(o.createdAt).toLocaleDateString('vi-VN')}`
    );

    // Phân tích sở thích từ lịch sử mua
    const allBookIds = orders
      .flatMap((o) => o.items.map((i) => i.book))
      .filter(Boolean);

    let prefCtx = '';
    if (allBookIds.length) {
      const boughtBooks = await Book.find({ _id: { $in: allBookIds } })
        .populate('category', 'name')
        .lean();

      const freq = {};
      boughtBooks.forEach((b) => {
        const c = b.category?.name;
        if (c) freq[c] = (freq[c] || 0) + 1;
      });

      const topCats = Object.entries(freq)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 3)
        .map(([c]) => c);

      if (topCats.length) {
        prefCtx = `\n\nSở thích đọc (theo lịch sử mua): ${topCats.join(', ')}. Ưu tiên gợi ý các thể loại này.`;
      }
    }

    return {
      orderCtx: `\n\nĐơn hàng gần đây:\n${orderLines.join('\n')}`,
      prefCtx
    };
  } catch (error) {
    console.error('Error getting user context:', error);
    return { orderCtx: '', prefCtx: '' };
  }
}

/**
 * Validate message format
 */
function validateMessages(messages) {
  if (!Array.isArray(messages)) return false;
  return messages.every(
    (msg) => msg && typeof msg === 'object' && msg.role && msg.content && typeof msg.content === 'string'
  );
}

// ─── Chat handler ─────────────────────────────────────────────────────────────
exports.chat = async (req, res) => {
  try {
    const { messages = [], userId } = req.body;

    // Validate input
    if (!messages.length) {
      return res.status(400).json({
        success: false,
        message: 'Thiếu nội dung tin nhắn'
      });
    }

    if (!validateMessages(messages)) {
      return res.status(400).json({
        success: false,
        message: 'Format tin nhắn không hợp lệ'
      });
    }

    // Get last user message
    const lastUserMsg = [...messages].reverse().find((m) => m.role === 'user');
    const userText = lastUserMsg?.content || '';

    // Nếu user chỉ chào hỏi, không cần search sách
    const shouldSearchBooks = !isGreeting(userText);

    // Fetch relevant data in parallel
    const [relevantBooks, { orderCtx, prefCtx }, specificOrder] = await Promise.all([
      shouldSearchBooks ? findRelevantBooks(userText) : Promise.resolve([]),
      getUserContext(userId),
      findSpecificOrder(userText)
    ]);

    let finalOrderCtx = orderCtx || '';
    if (specificOrder) {
      const statusMap = { pending: 'Chờ xử lý', processing: 'Đang xử lý', delivered: 'Đã giao hàng', completed: 'Hoàn thành', cancelled: 'Đã huỷ' };
      const shortId = specificOrder._id.toString().slice(-8).toUpperCase();
      const itemsStr = specificOrder.items.map(i => `${i.title || 'Sản phẩm'} (x${i.qty})`).join(', ');
      const specOrderText = `\n\n[HỆ THỐNG TÌM THẤY ĐƠN HÀNG NGƯỜI DÙNG ĐANG HỎI]
Mã đơn: #${shortId} (hoặc VANA${specificOrder._id})
Trạng thái: ${statusMap[specificOrder.status] || specificOrder.status}
Ngày đặt: ${new Date(specificOrder.createdAt).toLocaleDateString('vi-VN')}
Sản phẩm: ${itemsStr}
Tổng thanh toán: ${specificOrder.totalPrice.toLocaleString('vi-VN')}đ
Hãy thông báo cho khách hàng thông tin đơn hàng này một cách thân thiện.`;
      finalOrderCtx = specOrderText + finalOrderCtx;
    }

    // Build system prompt with dynamic content
    const systemPrompt = BASE_SYSTEM
      .replace('{{PREFERENCE_CONTEXT}}', prefCtx || '')
      .replace('{{BOOK_CONTEXT}}', formatBooks(relevantBooks))
      .replace('{{ORDER_CONTEXT}}', finalOrderCtx);

    // Call Groq API
    const completion = await groq.chat.completions.create({
      model: 'llama-3.1-8b-instant',
      messages: [
        { role: 'system', content: systemPrompt },
        ...messages.slice(-10) // Keep last 10 messages for context
      ],
      max_tokens: 600,
      temperature: 0.7,
    });

    const reply = completion.choices[0]?.message?.content || 'Xin lỗi, tôi không thể trả lời lúc này.';

    // Strip the book context section from reply if AI echoes it back
    let cleanReply = reply.replace(/📚 Sách có sẵn.*$/s, '').trim();

    const showBooks = cleanReply.includes('[SHOW_BOOKS]');
    cleanReply = cleanReply.replace(/\[SHOW_BOOKS\]/g, '').trim();

    return res.status(200).json({
      success: true,
      data: {
        reply: cleanReply,
        books: showBooks ? relevantBooks.map(b => ({
          _id: b._id,
          title: b.title,
          author: b.author,
          price: b.price,
          originalPrice: b.originalPrice,
          rating: b.rating,
          coverImage: b.coverImage,
          isBestSeller: b.isBestSeller,
          isFlashSale: b.isFlashSale,
          category: b.category?.name || b.category,
        })) : []
      }
    });
  } catch (error) {
    console.error('Chat error:', error);

    // Handle rate limit
    if (error?.status === 429) {
      return res.status(429).json({
        success: false,
        message: 'Chatbot đang bận, vui lòng thử lại sau ít giây.'
      });
    }

    // Handle API errors
    if (error?.status === 401 || error?.status === 403) {
      return res.status(500).json({
        success: false,
        message: 'Lỗi xác thực API, vui lòng liên hệ admin.'
      });
    }

    return res.status(500).json({
      success: false,
      message: 'Chatbot tạm thời không khả dụng.'
    });
  }
};

// ─── Feedback handler ─────────────────────────────────────────────────────────
exports.feedback = async (req, res) => {
  try {
    const { userMessage, botReply, rating, userId, feedback } = req.body;

    // Validate input
    if (!userMessage || !botReply) {
      return res.status(400).json({
        success: false,
        message: 'Thiếu userMessage hoặc botReply'
      });
    }

    if (!['up', 'down'].includes(rating)) {
      return res.status(400).json({
        success: false,
        message: 'Rating phải là "up" hoặc "down"'
      });
    }

    // Save feedback
    await ChatFeedback.create({
      userMessage,
      botReply,
      rating,
      feedback: feedback || null,
      user: userId || null
    });

    return res.status(200).json({
      success: true,
      message: 'Cảm ơn bạn đã phản hồi!'
    });
  } catch (error) {
    console.error('Feedback error:', error);
    return res.status(500).json({
      success: false,
      message: 'Không thể lưu phản hồi, vui lòng thử lại.'
    });
  }
};
