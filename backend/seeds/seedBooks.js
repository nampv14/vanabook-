const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.join(__dirname, '../.env') });

const Book = require('../src/models/Book');

const placeholderImages = [
  'https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=400&h=560&fit=crop',
  'https://images.unsplash.com/photo-1512820790803-83ca734da794?w=400&h=560&fit=crop',
  'https://images.unsplash.com/photo-1495446815901-a7297e633e8d?w=400&h=560&fit=crop',
  'https://images.unsplash.com/photo-1476275466078-4007374efbbe?w=400&h=560&fit=crop',
  'https://images.unsplash.com/photo-1481627834876-b7833e8f5570?w=400&h=560&fit=crop',
  'https://images.unsplash.com/photo-1589829085413-56de8ae18c73?w=400&h=560&fit=crop',
  'https://images.unsplash.com/photo-1524578271613-d550eacf6090?w=400&h=560&fit=crop',
  'https://images.unsplash.com/photo-1550399105-c4db5fb85c18?w=400&h=560&fit=crop',
  'https://images.unsplash.com/photo-1457369804613-52c61a468e7d?w=400&h=560&fit=crop',
  'https://images.unsplash.com/photo-1507842217343-583bb7270b66?w=400&h=560&fit=crop',
];

const img = (i) => placeholderImages[i % placeholderImages.length];

const rawBooks = [
  // LỊCH SỬ
  { title: 'Sapiens: Lược Sử Loài Người', author: 'Yuval Noah Harari', price: 189000, originalPrice: 229000, category: 'Lịch sử', rating: 4.9, isBestSeller: true },
  { title: 'Homo Deus: Lược Sử Tương Lai', author: 'Yuval Noah Harari', price: 179000, originalPrice: 219000, category: 'Lịch sử', rating: 4.7, isBestSeller: false },
  { title: '21 Bài Học Cho Thế Kỷ 21', author: 'Yuval Noah Harari', price: 165000, originalPrice: 199000, category: 'Lịch sử', rating: 4.6, isBestSeller: false },
  { title: 'Lược Sử Thời Gian', author: 'Stephen Hawking', price: 149000, originalPrice: 185000, category: 'Lịch sử', rating: 4.8, isBestSeller: true },
  { title: 'Sự Sụp Đổ Của Đế Chế La Mã', author: 'Edward Gibbon', price: 245000, originalPrice: 295000, category: 'Lịch sử', rating: 4.5, isBestSeller: false },
  { title: 'Đại Chiến Thế Giới Thứ Nhất', author: 'John Keegan', price: 195000, originalPrice: 240000, category: 'Lịch sử', rating: 4.6, isBestSeller: false },
  { title: 'Việt Nam Sử Lược', author: 'Trần Trọng Kim', price: 135000, originalPrice: 160000, category: 'Lịch sử', rating: 4.7, isBestSeller: true },
  { title: 'Từ Thuở Hoang Sơ', author: 'Dương Trung Quốc', price: 125000, originalPrice: 155000, category: 'Lịch sử', rating: 4.4, isBestSeller: false },
  { title: 'Đại Việt Sử Ký Toàn Thư (bộ 3 tập)', author: 'Ngô Sĩ Liên', price: 380000, originalPrice: 450000, category: 'Lịch sử', rating: 4.8, isBestSeller: false },
  { title: 'Hà Nội – Đô Thị, Lịch Sử', author: 'William Logan', price: 158000, originalPrice: 195000, category: 'Lịch sử', rating: 4.3, isBestSeller: false },
  { title: 'Cách Mạng Công Nghiệp Lần Thứ Tư', author: 'Klaus Schwab', price: 145000, originalPrice: 179000, category: 'Lịch sử', rating: 4.5, isBestSeller: false },
  { title: 'Thế Giới Không Như Ta Nghĩ', author: 'Hans Rosling', price: 175000, originalPrice: 215000, category: 'Lịch sử', rating: 4.7, isBestSeller: true },
  { title: 'Người Thoát Khỏi Địa Ngục', author: 'Viktor Frankl', price: 128000, originalPrice: 159000, category: 'Lịch sử', rating: 4.9, isBestSeller: true },
  { title: 'Cuộc Chiến Văn Minh', author: 'Samuel Huntington', price: 195000, originalPrice: 239000, category: 'Lịch sử', rating: 4.4, isBestSeller: false },
  { title: 'Chiến Tranh và Hòa Bình (bộ 2 tập)', author: 'Leo Tolstoy', price: 299000, originalPrice: 360000, category: 'Lịch sử', rating: 4.8, isBestSeller: false },
  { title: 'Đế Quốc Mỹ Và Thế Giới', author: 'Noam Chomsky', price: 165000, originalPrice: 199000, category: 'Lịch sử', rating: 4.3, isBestSeller: false },
  { title: 'Nghệ Thuật Chiến Tranh', author: 'Tôn Tử', price: 89000, originalPrice: 119000, category: 'Lịch sử', rating: 4.6, isBestSeller: true },
  { title: 'Thế Giới Phẳng', author: 'Thomas L. Friedman', price: 175000, originalPrice: 215000, category: 'Lịch sử', rating: 4.5, isBestSeller: false },
  { title: 'Sông Đà', author: 'Nguyễn Tuân', price: 99000, originalPrice: 125000, category: 'Lịch sử', rating: 4.4, isBestSeller: false },
  { title: 'Đất Nước Đứng Dậy', author: 'Nguyên Ngọc', price: 115000, originalPrice: 145000, category: 'Lịch sử', rating: 4.5, isBestSeller: false },
  // KINH TẾ
  { title: 'Cha Giàu Cha Nghèo', author: 'Robert T. Kiyosaki', price: 159000, originalPrice: 199000, category: 'Kinh tế', rating: 4.8, isBestSeller: true },
  { title: 'Đắc Nhân Tâm', author: 'Dale Carnegie', price: 145000, originalPrice: 179000, category: 'Kinh tế', rating: 4.9, isBestSeller: true },
  { title: 'Nghĩ Giàu Làm Giàu', author: 'Napoleon Hill', price: 139000, originalPrice: 169000, category: 'Kinh tế', rating: 4.7, isBestSeller: true },
  { title: 'Dám Nghĩ Lớn', author: 'David J. Schwartz', price: 129000, originalPrice: 159000, category: 'Kinh tế', rating: 4.6, isBestSeller: false },
  { title: 'The Lean Startup', author: 'Eric Ries', price: 169000, originalPrice: 209000, category: 'Kinh tế', rating: 4.5, isBestSeller: false },
  { title: 'Zero to One', author: 'Peter Thiel', price: 155000, originalPrice: 189000, category: 'Kinh tế', rating: 4.7, isBestSeller: true },
  { title: 'Khởi Nghiệp Tinh Gọn', author: 'Eric Ries', price: 149000, originalPrice: 185000, category: 'Kinh tế', rating: 4.4, isBestSeller: false },
  { title: 'Quốc Gia Khởi Nghiệp', author: 'Dan Senor & Saul Singer', price: 165000, originalPrice: 199000, category: 'Kinh tế', rating: 4.5, isBestSeller: false },
  { title: 'Trí Tuệ Tài Chính', author: 'Karen Berman', price: 175000, originalPrice: 215000, category: 'Kinh tế', rating: 4.3, isBestSeller: false },
  { title: 'Thoát Bẫy Trung Bình', author: 'Keun Lee', price: 185000, originalPrice: 225000, category: 'Kinh tế', rating: 4.4, isBestSeller: false },
  { title: 'Giải Mã Thịnh Vượng', author: 'Daron Acemoglu', price: 215000, originalPrice: 259000, category: 'Kinh tế', rating: 4.6, isBestSeller: false },
  { title: 'Tự Do Hay Là Chết', author: 'Ha-Joon Chang', price: 145000, originalPrice: 179000, category: 'Kinh tế', rating: 4.5, isBestSeller: false },
  { title: 'Đầu Tư Thông Minh', author: 'Benjamin Graham', price: 195000, originalPrice: 239000, category: 'Kinh tế', rating: 4.7, isBestSeller: true },
  { title: 'Phân Tích Chứng Khoán', author: 'Benjamin Graham', price: 225000, originalPrice: 275000, category: 'Kinh tế', rating: 4.6, isBestSeller: false },
  { title: 'Marketing 4.0', author: 'Philip Kotler', price: 189000, originalPrice: 229000, category: 'Kinh tế', rating: 4.5, isBestSeller: false },
  { title: 'Khéo Ăn Nói Sẽ Có Được Thiên Hạ', author: 'Trác Nhã', price: 109000, originalPrice: 140000, category: 'Kinh tế', rating: 4.4, isBestSeller: false },
  { title: 'Bộ Não Triệu Đô', author: 'Andrew G. Marshall', price: 135000, originalPrice: 169000, category: 'Kinh tế', rating: 4.3, isBestSeller: false },
  { title: 'Tư Duy Nhanh Và Chậm', author: 'Daniel Kahneman', price: 179000, originalPrice: 219000, category: 'Kinh tế', rating: 4.8, isBestSeller: true },
  { title: 'Hiệu Ứng Chim Mồi', author: 'Richard Shotton', price: 149000, originalPrice: 185000, category: 'Kinh tế', rating: 4.4, isBestSeller: false },
  { title: 'Chiến Lược Đại Dương Xanh', author: 'W. Chan Kim', price: 169000, originalPrice: 205000, category: 'Kinh tế', rating: 4.6, isBestSeller: true },
  // TIỂU THUYẾT
  { title: 'Nhà Giả Kim', author: 'Paulo Coelho', price: 129000, originalPrice: 159000, category: 'Tiểu thuyết', rating: 4.9, isBestSeller: true },
  { title: 'Mắt Biếc', author: 'Nguyễn Nhật Ánh', price: 99000, originalPrice: 125000, category: 'Tiểu thuyết', rating: 4.8, isBestSeller: true },
  { title: 'Cho Tôi Xin Một Vé Đi Tuổi Thơ', author: 'Nguyễn Nhật Ánh', price: 89000, originalPrice: 115000, category: 'Tiểu thuyết', rating: 4.7, isBestSeller: false },
  { title: 'Tôi Thấy Hoa Vàng Trên Cỏ Xanh', author: 'Nguyễn Nhật Ánh', price: 99000, originalPrice: 129000, category: 'Tiểu thuyết', rating: 4.7, isBestSeller: false },
  { title: 'Đất Rừng Phương Nam', author: 'Đoàn Giỏi', price: 89000, originalPrice: 115000, category: 'Tiểu thuyết', rating: 4.7, isBestSeller: true },
  { title: 'Số Đỏ', author: 'Vũ Trọng Phụng', price: 95000, originalPrice: 120000, category: 'Tiểu thuyết', rating: 4.6, isBestSeller: false },
  { title: 'Chí Phèo', author: 'Nam Cao', price: 79000, originalPrice: 99000, category: 'Tiểu thuyết', rating: 4.8, isBestSeller: false },
  { title: '1984', author: 'George Orwell', price: 139000, originalPrice: 169000, category: 'Tiểu thuyết', rating: 4.9, isBestSeller: true },
  { title: 'Brave New World', author: 'Aldous Huxley', price: 135000, originalPrice: 165000, category: 'Tiểu thuyết', rating: 4.7, isBestSeller: false },
  { title: 'Kiêu Hãnh và Định Kiến', author: 'Jane Austen', price: 125000, originalPrice: 155000, category: 'Tiểu thuyết', rating: 4.8, isBestSeller: false },
  { title: 'Những Người Khốn Khổ (bộ 2 tập)', author: 'Victor Hugo', price: 275000, originalPrice: 329000, category: 'Tiểu thuyết', rating: 4.9, isBestSeller: true },
  { title: 'Bá Tước Monte Cristo (bộ 2 tập)', author: 'Alexandre Dumas', price: 295000, originalPrice: 360000, category: 'Tiểu thuyết', rating: 4.8, isBestSeller: false },
  { title: 'Rừng Na Uy', author: 'Haruki Murakami', price: 149000, originalPrice: 185000, category: 'Tiểu thuyết', rating: 4.7, isBestSeller: true },
  { title: 'Kafka Bên Bờ Biển', author: 'Haruki Murakami', price: 165000, originalPrice: 199000, category: 'Tiểu thuyết', rating: 4.6, isBestSeller: false },
  { title: 'Người Đua Diều', author: 'Khaled Hosseini', price: 155000, originalPrice: 189000, category: 'Tiểu thuyết', rating: 4.8, isBestSeller: true },
  { title: 'Ngàn Mặt Trời Rực Rỡ', author: 'Khaled Hosseini', price: 159000, originalPrice: 195000, category: 'Tiểu thuyết', rating: 4.8, isBestSeller: false },
  { title: 'Cô Gái Đến Từ Hôm Qua', author: 'Nguyễn Nhật Ánh', price: 95000, originalPrice: 120000, category: 'Tiểu thuyết', rating: 4.6, isBestSeller: false },
  { title: 'Nỗi Buồn Chiến Tranh', author: 'Bảo Ninh', price: 109000, originalPrice: 139000, category: 'Tiểu thuyết', rating: 4.7, isBestSeller: false },
  { title: 'Tắt Đèn', author: 'Ngô Tất Tố', price: 85000, originalPrice: 109000, category: 'Tiểu thuyết', rating: 4.5, isBestSeller: false },
  { title: 'Dế Mèn Phiêu Lưu Ký', author: 'Tô Hoài', price: 79000, originalPrice: 99000, category: 'Tiểu thuyết', rating: 4.7, isBestSeller: false },
  // KỸ NĂNG
  { title: 'Tâm Lý Học Tội Phạm', author: 'Stanton E. Samenow', price: 165000, originalPrice: 199000, category: 'Kỹ năng', rating: 4.8, isBestSeller: true },
  { title: 'Sức Mạnh Của Thói Quen', author: 'Charles Duhigg', price: 155000, originalPrice: 189000, category: 'Kỹ năng', rating: 4.7, isBestSeller: true },
  { title: 'Đời Ngắn Đừng Ngủ Dài', author: 'Robin Sharma', price: 95000, originalPrice: 125000, category: 'Kỹ năng', rating: 4.5, isBestSeller: false },
  { title: 'Nghệ Thuật Tinh Tế Của Việc Đếch Quan Tâm', author: 'Mark Manson', price: 135000, originalPrice: 165000, category: 'Kỹ năng', rating: 4.8, isBestSeller: true },
  { title: 'Thông Minh Cảm Xúc 2.0', author: 'Travis Bradberry', price: 145000, originalPrice: 179000, category: 'Kỹ năng', rating: 4.6, isBestSeller: false },
  { title: 'Đàn Ông Sao Hỏa Đàn Bà Sao Kim', author: 'John Gray', price: 159000, originalPrice: 190000, category: 'Kỹ năng', rating: 4.7, isBestSeller: false },
  { title: 'Sự Im Lặng Của Bầy Cừu', author: 'Thomas Harris', price: 145000, originalPrice: 175000, category: 'Kỹ năng', rating: 4.9, isBestSeller: true },
  { title: 'Thao Túng Tâm Lý', author: 'Shannon Thomas', price: 129000, originalPrice: 159000, category: 'Kỹ năng', rating: 4.5, isBestSeller: false },
  { title: 'Vươn Lên Từ Nghịch Cảnh', author: 'Sheryl Sandberg', price: 175000, originalPrice: 205000, category: 'Kỹ năng', rating: 4.4, isBestSeller: false },
  { title: 'Lấy Độc Trị Độc', author: 'Osho', price: 115000, originalPrice: 145000, category: 'Kỹ năng', rating: 4.3, isBestSeller: false },
  // KHOA HỌC
  { title: 'Vũ Trụ', author: 'Carl Sagan', price: 185000, originalPrice: 220000, category: 'Khoa học', rating: 4.9, isBestSeller: true },
  { title: 'Nguồn Gốc Các Loài', author: 'Charles Darwin', price: 195000, originalPrice: 235000, category: 'Khoa học', rating: 4.8, isBestSeller: false },
  { title: 'Bản Thiết Kế Vĩ Đại', author: 'Stephen Hawking', price: 155000, originalPrice: 185000, category: 'Khoa học', rating: 4.7, isBestSeller: false },
  { title: 'Lược Sử Y học', author: 'Clifford A. Pickover', price: 215000, originalPrice: 260000, category: 'Khoa học', rating: 4.6, isBestSeller: false },
  { title: 'Vật Lý Thiên Văn Cho Người Vội Vã', author: 'Neil deGrasse Tyson', price: 125000, originalPrice: 150000, category: 'Khoa học', rating: 4.7, isBestSeller: true },
  { title: 'Gen – Lịch Sử Và Tương Lai', author: 'Siddhartha Mukherjee', price: 245000, originalPrice: 295000, category: 'Khoa học', rating: 4.8, isBestSeller: false },
  { title: 'Vật chất tối, Năng lượng tối', author: 'Neil deGrasse Tyson', price: 145000, originalPrice: 175000, category: 'Khoa học', rating: 4.5, isBestSeller: false },
  { title: 'Phương pháp khoa học', author: 'Rene Descartes', price: 95000, originalPrice: 120000, category: 'Khoa học', rating: 4.4, isBestSeller: false },
];

const books = rawBooks.map((book, index) => ({
  ...book,
  coverImage: img(index),
  stock: Math.floor(Math.random() * 50) + 10,
  isFlashSale: index % 7 === 0, // một số sách flash sale
}));

async function seedBooks() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');

    const existingCount = await Book.countDocuments();
    if (existingCount > 0) {
      console.log(`⚠️  Đã có ${existingCount} sách trong DB. Xoá để seed lại? Dùng --force để bỏ qua kiểm tra.`);
      if (!process.argv.includes('--force')) {
        process.exit(0);
      }
      await Book.deleteMany({});
      console.log('🗑️  Đã xoá sách cũ.');
    }

    await Book.insertMany(books);
    console.log(`✅ Đã seed thành công ${books.length} cuốn sách vào MongoDB!`);
    process.exit(0);
  } catch (err) {
    console.error('❌ Lỗi khi seed sách:', err.message);
    process.exit(1);
  }
}

seedBooks();
