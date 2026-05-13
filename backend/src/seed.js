require('dotenv').config();
const mongoose = require('mongoose');
const https = require('https');
const Book = require('./models/Book');
const Category = require('./models/Category');

// ── Fallback images (dùng khi không tìm được ảnh thật) ───────────────────────
const fallbackImages = [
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

// ── Danh sách sách kèm ISBN (sách Việt không có ISBN để trống) ───────────────
const rawBooks = [
  { title: 'Sapiens: Lược Sử Loài Người', author: 'Yuval Noah Harari', price: 189000, originalPrice: 229000, category: 'Lịch sử', rating: 4.9, isBestSeller: true, isFlashSale: false, isbn: '9780062316110' },
  { title: 'Homo Deus: Lược Sử Tương Lai', author: 'Yuval Noah Harari', price: 179000, originalPrice: 219000, category: 'Lịch sử', rating: 4.7, isBestSeller: false, isFlashSale: false, isbn: '9780062464347' },
  { title: 'Lược Sử Thời Gian', author: 'Stephen Hawking', price: 149000, originalPrice: 185000, category: 'Lịch sử', rating: 4.8, isBestSeller: true, isFlashSale: false, isbn: '9780553380163' },
  { title: 'Việt Nam Sử Lược', author: 'Trần Trọng Kim', price: 135000, originalPrice: 160000, category: 'Lịch sử', rating: 4.9, isBestSeller: true, isFlashSale: false, isbn: '' },
  { title: 'Đại Việt Sử Ký Toàn Thư', author: 'Ngô Sĩ Liên', price: 380000, originalPrice: 450000, category: 'Lịch sử', rating: 4.8, isBestSeller: false, isFlashSale: true, isbn: '' },
  { title: 'Từ Thuở Hoang Sơ', author: 'Dương Trung Quốc', price: 125000, originalPrice: 155000, category: 'Lịch sử', rating: 4.4, isBestSeller: false, isFlashSale: false, isbn: '' },
  { title: 'Hà Nội - Đô Thị Lịch Sử', author: 'Nguyễn Lân', price: 158000, originalPrice: 195000, category: 'Lịch sử', rating: 4.3, isBestSeller: false, isFlashSale: false, isbn: '' },
  { title: 'Sông Đà', author: 'Nguyễn Tuân', price: 99000, originalPrice: 125000, category: 'Lịch sử', rating: 4.5, isBestSeller: false, isFlashSale: false, isbn: '' },
  { title: 'Đất Nước Đứng Dậy', author: 'Nguyên Ngọc', price: 115000, originalPrice: 145000, category: 'Lịch sử', rating: 4.6, isBestSeller: false, isFlashSale: false, isbn: '' },
  { title: 'Lịch Sử Kháng Chiến', author: 'Võ Nguyên Giáp', price: 195000, originalPrice: 240000, category: 'Lịch sử', rating: 4.9, isBestSeller: false, isFlashSale: false, isbn: '' },
  { title: 'Cha Giàu Cha Nghèo', author: 'Robert T. Kiyosaki', price: 159000, originalPrice: 199000, category: 'Kinh tế', rating: 4.8, isBestSeller: true, isFlashSale: false, isbn: '9781612680194' },
  { title: 'Tư Duy Nhanh Và Chậm', author: 'Daniel Kahneman', price: 179000, originalPrice: 219000, category: 'Kinh tế', rating: 4.8, isBestSeller: true, isFlashSale: false, isbn: '9780374533557' },
  { title: 'Khởi Nghiệp Bán Lẻ', author: 'Trần Thanh Phong', price: 169000, originalPrice: 205000, category: 'Kinh tế', rating: 4.6, isBestSeller: false, isFlashSale: false, isbn: '' },
  { title: 'Nghĩ Giàu Làm Giàu', author: 'Napoleon Hill', price: 139000, originalPrice: 169000, category: 'Kinh tế', rating: 4.7, isBestSeller: false, isFlashSale: false, isbn: '9781585424337' },
  { title: 'Chiến Lược Kinh Doanh Việt', author: 'Nguyễn Tiến', price: 125000, originalPrice: 155000, category: 'Kinh tế', rating: 4.4, isBestSeller: false, isFlashSale: false, isbn: '' },
  { title: 'Xây Dựng Thương Hiệu', author: 'Lê Đăng Doanh', price: 145000, originalPrice: 180000, category: 'Kinh tế', rating: 4.6, isBestSeller: false, isFlashSale: false, isbn: '' },
  { title: 'Bí Quyết BDS', author: 'Phạm Tuấn', price: 180000, originalPrice: 230000, category: 'Kinh tế', rating: 4.5, isBestSeller: false, isFlashSale: true, isbn: '' },
  { title: 'Quản Trị Khởi Nghiệp', author: 'Nguyễn Hải', price: 115000, originalPrice: 145000, category: 'Kinh tế', rating: 4.3, isBestSeller: false, isFlashSale: false, isbn: '' },
  { title: 'Thế Giới Không Phẳng', author: 'Trần Sơn', price: 165000, originalPrice: 195000, category: 'Kinh tế', rating: 4.7, isBestSeller: false, isFlashSale: false, isbn: '' },
  { title: 'Vượt Khủng Hoảng', author: 'Nhiều tác giả', price: 195000, originalPrice: 240000, category: 'Kinh tế', rating: 4.5, isBestSeller: false, isFlashSale: true, isbn: '' },
  { title: 'Nhà Giả Kim', author: 'Paulo Coelho', price: 129000, originalPrice: 159000, category: 'Tiểu thuyết', rating: 4.9, isBestSeller: true, isFlashSale: false, isbn: '9780062315007' },
  { title: '1984', author: 'George Orwell', price: 139000, originalPrice: 169000, category: 'Tiểu thuyết', rating: 4.9, isBestSeller: true, isFlashSale: false, isbn: '9780451524935' },
  { title: 'Rừng Na Uy', author: 'Haruki Murakami', price: 149000, originalPrice: 185000, category: 'Tiểu thuyết', rating: 4.7, isBestSeller: false, isFlashSale: false, isbn: '9780375704024' },
  { title: 'Mắt Biếc', author: 'Nguyễn Nhật Ánh', price: 99000, originalPrice: 125000, category: 'Tiểu thuyết', rating: 4.8, isBestSeller: true, isFlashSale: false, isbn: '' },
  { title: 'Cô Gái Đến Từ Hôm Qua', author: 'Nguyễn Nhật Ánh', price: 95000, originalPrice: 120000, category: 'Tiểu thuyết', rating: 4.6, isBestSeller: false, isFlashSale: true, isbn: '' },
  { title: 'Bến Không Chồng', author: 'Dương Hướng', price: 105000, originalPrice: 135000, category: 'Tiểu thuyết', rating: 4.7, isBestSeller: false, isFlashSale: false, isbn: '' },
  { title: 'Thời Xa Vắng', author: 'Lê Lựu', price: 95000, originalPrice: 125000, category: 'Tiểu thuyết', rating: 4.6, isBestSeller: false, isFlashSale: false, isbn: '' },
  { title: 'Mùa Lá Rụng Trong Vườn', author: 'Ma Văn Kháng', price: 110000, originalPrice: 140000, category: 'Tiểu thuyết', rating: 4.5, isBestSeller: false, isFlashSale: false, isbn: '' },
  { title: 'Đất Rừng Phương Nam', author: 'Đoàn Giỏi', price: 89000, originalPrice: 115000, category: 'Tiểu thuyết', rating: 4.7, isBestSeller: false, isFlashSale: false, isbn: '' },
  { title: 'Biển Gọi', author: 'Nguyễn Ngọc Huy', price: 85000, originalPrice: 110000, category: 'Tiểu thuyết', rating: 4.4, isBestSeller: false, isFlashSale: false, isbn: '' },
  { title: 'Số Đỏ', author: 'Vũ Trọng Phụng', price: 95000, originalPrice: 120000, category: 'Văn học Việt Nam', rating: 4.9, isBestSeller: true, isFlashSale: false, isbn: '' },
  { title: 'Chí Phèo', author: 'Nam Cao', price: 79000, originalPrice: 99000, category: 'Văn học Việt Nam', rating: 4.8, isBestSeller: false, isFlashSale: true, isbn: '' },
  { title: 'Nỗi Buồn Chiến Tranh', author: 'Bảo Ninh', price: 109000, originalPrice: 139000, category: 'Văn học Việt Nam', rating: 4.8, isBestSeller: false, isFlashSale: false, isbn: '9780749394363' },
  { title: 'Thương Nhớ Mười Hai', author: 'Vũ Bằng', price: 85000, originalPrice: 110000, category: 'Văn học Việt Nam', rating: 4.7, isBestSeller: false, isFlashSale: false, isbn: '' },
  { title: 'Vang Bóng Một Thời', author: 'Nguyễn Tuân', price: 92000, originalPrice: 120000, category: 'Văn học Việt Nam', rating: 4.8, isBestSeller: false, isFlashSale: false, isbn: '' },
  { title: 'Gió Lạnh Đầu Mùa', author: 'Thạch Lam', price: 75000, originalPrice: 95000, category: 'Văn học Việt Nam', rating: 4.6, isBestSeller: false, isFlashSale: false, isbn: '' },
  { title: 'Tướng Về Hưu', author: 'Nguyễn Huy Thiệp', price: 85000, originalPrice: 115000, category: 'Văn học Việt Nam', rating: 4.9, isBestSeller: false, isFlashSale: false, isbn: '' },
  { title: 'Cánh Đồng Bất Tận', author: 'Nguyễn Ngọc Tư', price: 89000, originalPrice: 115000, category: 'Văn học Việt Nam', rating: 4.8, isBestSeller: false, isFlashSale: false, isbn: '' },
  { title: 'Tắt Đèn', author: 'Ngô Tất Tố', price: 85000, originalPrice: 109000, category: 'Văn học Việt Nam', rating: 4.7, isBestSeller: false, isFlashSale: false, isbn: '' },
  { title: 'Đời Thừa', author: 'Nam Cao', price: 70000, originalPrice: 95000, category: 'Văn học Việt Nam', rating: 4.6, isBestSeller: false, isFlashSale: false, isbn: '' },
  { title: 'Dế Mèn Phiêu Lưu Ký', author: 'Tô Hoài', price: 79000, originalPrice: 99000, category: 'Thiếu nhi', rating: 4.8, isBestSeller: true, isFlashSale: false, isbn: '' },
  { title: 'Kính Vạn Hoa (Tập 1)', author: 'Nguyễn Nhật Ánh', price: 65000, originalPrice: 85000, category: 'Thiếu nhi', rating: 4.9, isBestSeller: true, isFlashSale: false, isbn: '' },
  { title: 'Góc Sân Và Khoảng Trời', author: 'Trần Đăng Khoa', price: 55000, originalPrice: 75000, category: 'Thiếu nhi', rating: 4.7, isBestSeller: false, isFlashSale: true, isbn: '' },
  { title: 'Búp Sen Xanh', author: 'Sơn Tùng', price: 95000, originalPrice: 125000, category: 'Thiếu nhi', rating: 4.8, isBestSeller: false, isFlashSale: false, isbn: '' },
  { title: 'Vừa Nhắm Mắt Vừa Mở Cửa Sổ', author: 'Nguyễn Ngọc Thuần', price: 85000, originalPrice: 110000, category: 'Thiếu nhi', rating: 4.7, isBestSeller: false, isFlashSale: false, isbn: '' },
  { title: 'Cho Tôi Xin Một Vé Đi Tuổi Thơ', author: 'Nguyễn Nhật Ánh', price: 89000, originalPrice: 115000, category: 'Thiếu nhi', rating: 4.8, isBestSeller: false, isFlashSale: false, isbn: '' },
  { title: 'Miền Xanh Thẳm', author: 'Trần Hoài Dương', price: 75000, originalPrice: 95000, category: 'Thiếu nhi', rating: 4.6, isBestSeller: false, isFlashSale: true, isbn: '' },
  { title: 'Quê Nội', author: 'Võ Quảng', price: 65000, originalPrice: 85000, category: 'Thiếu nhi', rating: 4.7, isBestSeller: false, isFlashSale: false, isbn: '' },
  { title: 'Cuộc Mưu Sinh Của Loài Chim', author: 'Tô Hoài', price: 70000, originalPrice: 90000, category: 'Thiếu nhi', rating: 4.5, isBestSeller: false, isFlashSale: false, isbn: '' },
  { title: 'Tôi Thấy Hoa Vàng Trên Cỏ Xanh', author: 'Nguyễn Nhật Ánh', price: 99000, originalPrice: 129000, category: 'Thiếu nhi', rating: 4.8, isBestSeller: false, isFlashSale: false, isbn: '' },
  { title: 'Hiểu Về Trái Tim', author: 'Minh Niệm', price: 135000, originalPrice: 165000, category: 'Tâm lý học', rating: 4.9, isBestSeller: true, isFlashSale: false, isbn: '' },
  { title: 'Bức Xúc Không Làm Ta Vô Can', author: 'Đặng Hoàng Giang', price: 125000, originalPrice: 155000, category: 'Tâm lý học', rating: 4.8, isBestSeller: false, isFlashSale: false, isbn: '' },
  { title: 'Điểm Đến Của Cuộc Đời', author: 'Đặng Hoàng Giang', price: 145000, originalPrice: 180000, category: 'Tâm lý học', rating: 4.7, isBestSeller: false, isFlashSale: true, isbn: '' },
  { title: 'Thiện Ác Và Smartphone', author: 'Đặng Hoàng Giang', price: 135000, originalPrice: 165000, category: 'Tâm lý học', rating: 4.8, isBestSeller: false, isFlashSale: false, isbn: '' },
  { title: 'Tâm Lý Học Người Việt', author: 'Vân Phương', price: 115000, originalPrice: 145000, category: 'Tâm lý học', rating: 4.6, isBestSeller: false, isFlashSale: false, isbn: '' },
  { title: 'Làm Chồng Xót Xa', author: 'Nhiều tác giả', price: 95000, originalPrice: 125000, category: 'Tâm lý học', rating: 4.5, isBestSeller: false, isFlashSale: false, isbn: '' },
  { title: 'Giận', author: 'Thích Nhất Hạnh', price: 85000, originalPrice: 115000, category: 'Tâm lý học', rating: 4.9, isBestSeller: true, isFlashSale: false, isbn: '' },
  { title: 'Kẻ Thù Của Tình Yêu', author: 'Nguyên Vũ', price: 90000, originalPrice: 120000, category: 'Tâm lý học', rating: 4.4, isBestSeller: false, isFlashSale: false, isbn: '' },
  { title: 'Tâm Lý Ứng Dụng', author: 'Trần Anh', price: 110000, originalPrice: 140000, category: 'Tâm lý học', rating: 4.6, isBestSeller: false, isFlashSale: false, isbn: '' },
  { title: 'Vượt Qua Khủng Hoảng Tuổi Đôi Mươi', author: 'Hồng Minh', price: 105000, originalPrice: 135000, category: 'Tâm lý học', rating: 4.5, isBestSeller: false, isFlashSale: false, isbn: '' },
  { title: 'Đắc Nhân Tâm', author: 'Dale Carnegie', price: 145000, originalPrice: 179000, category: 'Kỹ năng', rating: 4.9, isBestSeller: true, isFlashSale: false, isbn: '9780671027032' },
  { title: 'Sức Mạnh Của Thói Quen', author: 'Charles Duhigg', price: 155000, originalPrice: 189000, category: 'Kỹ năng', rating: 4.7, isBestSeller: false, isFlashSale: false, isbn: '9780812981605' },
  { title: 'Nghệ Thuật Tinh Tế Của Việc Đếch Quan Tâm', author: 'Mark Manson', price: 135000, originalPrice: 165000, category: 'Kỹ năng', rating: 4.8, isBestSeller: false, isFlashSale: false, isbn: '9780062457714' },
  { title: 'Đời Ngắn Đừng Ngủ Dài', author: 'Robin Sharma', price: 95000, originalPrice: 125000, category: 'Kỹ năng', rating: 4.5, isBestSeller: false, isFlashSale: true, isbn: '9781401952037' },
  { title: 'Kỹ Năng Mềm Của Người Việt Trẻ', author: 'Nguyễn Hữu Thái Hòa', price: 115000, originalPrice: 145000, category: 'Kỹ năng', rating: 4.6, isBestSeller: false, isFlashSale: false, isbn: '' },
  { title: 'Tự Tin Để Thành Công', author: 'Trần Đăng', price: 95000, originalPrice: 125000, category: 'Kỹ năng', rating: 4.4, isBestSeller: false, isFlashSale: false, isbn: '' },
  { title: 'Giao Tiếp Chân Thành', author: 'Cẩm Chi', price: 85000, originalPrice: 110000, category: 'Kỹ năng', rating: 4.5, isBestSeller: false, isFlashSale: false, isbn: '' },
  { title: 'Sức Mạnh Của Sự Tử Tế', author: 'Thái Trí', price: 105000, originalPrice: 135000, category: 'Kỹ năng', rating: 4.6, isBestSeller: false, isFlashSale: false, isbn: '' },
  { title: 'Quản Lý Thời Gian Bằng Cà Chua', author: 'Trần Bình', price: 79000, originalPrice: 99000, category: 'Kỹ năng', rating: 4.7, isBestSeller: false, isFlashSale: false, isbn: '' },
  { title: 'Sống Trách Nhiệm', author: 'Phạm Lữ', price: 89000, originalPrice: 115000, category: 'Kỹ năng', rating: 4.4, isBestSeller: false, isFlashSale: false, isbn: '' },
  { title: 'Vũ Trụ', author: 'Carl Sagan', price: 185000, originalPrice: 220000, category: 'Khoa học', rating: 4.9, isBestSeller: true, isFlashSale: false, isbn: '9780345539434' },
  { title: 'Bản Thiết Kế Vĩ Đại', author: 'Stephen Hawking', price: 155000, originalPrice: 185000, category: 'Khoa học', rating: 4.7, isBestSeller: false, isFlashSale: false, isbn: '9780553384666' },
  { title: 'Toán Học Và Bầu Trời', author: 'Lê Cường', price: 215000, originalPrice: 260000, category: 'Khoa học', rating: 4.6, isBestSeller: false, isFlashSale: true, isbn: '' },
  { title: 'Vật Lý Thiên Văn Cho Người Vội Vã', author: 'Neil deGrasse Tyson', price: 125000, originalPrice: 150000, category: 'Khoa học', rating: 4.7, isBestSeller: true, isFlashSale: false, isbn: '9780393609394' },
  { title: 'Khoa Học Khám Phá', author: 'Trần Thanh', price: 95000, originalPrice: 125000, category: 'Khoa học', rating: 4.5, isBestSeller: false, isFlashSale: false, isbn: '' },
  { title: 'Thiên Văn Học Cho Mọi Người', author: 'Nguyễn Hữu', price: 145000, originalPrice: 180000, category: 'Khoa học', rating: 4.6, isBestSeller: false, isFlashSale: false, isbn: '' },
  { title: 'Vũ Trụ Và Nhịp Điệu', author: 'Lương Hoài', price: 115000, originalPrice: 145000, category: 'Khoa học', rating: 4.4, isBestSeller: false, isFlashSale: false, isbn: '' },
  { title: 'Bầu Trời Đêm Đầu Tiên', author: 'Phạm Ngọc Thạch', price: 105000, originalPrice: 135000, category: 'Khoa học', rating: 4.5, isBestSeller: false, isFlashSale: false, isbn: '' },
  { title: 'Lịch Sử Khoa Học Việt Nam', author: 'Nhiều tác giả', price: 165000, originalPrice: 195000, category: 'Khoa học', rating: 4.3, isBestSeller: false, isFlashSale: false, isbn: '' },
  { title: 'Di Truyền Học Hiện Đại', author: 'Hồ Thanh', price: 135000, originalPrice: 165000, category: 'Khoa học', rating: 4.8, isBestSeller: false, isFlashSale: false, isbn: '' }
];

// ── Hàm kiểm tra URL ảnh có hợp lệ không (không trả về ảnh trắng 1x1) ───────
function checkImageExists(url) {
  return new Promise((resolve) => {
    const req = https.get(url, (res) => {
      const contentLength = parseInt(res.headers['content-length'] || '0', 10);
      // Open Library trả về ảnh trắng 1x1 (~807 bytes) nếu không tìm thấy
      if (res.statusCode === 200 && contentLength > 1000) {
        resolve(true);
      } else if (res.statusCode === 302 || res.statusCode === 301) {
        if (res.headers && res.headers.location && res.headers.location.includes('archive.org')) {
          resolve(true);
        } else {
          resolve(false); // redirect về ảnh default
        }
      } else {
        resolve(contentLength > 1000);
      }
      res.resume();
    });
    req.on('error', () => resolve(false));
    req.setTimeout(5000, () => { req.destroy(); resolve(false); });
  });
}

// ── Lấy cover URL cho 1 cuốn sách ───────────────────────────────────────────
async function getCoverImage(book, fallbackIndex) {
  if (book.isbn) {
    const url = `https://covers.openlibrary.org/b/isbn/${book.isbn}-M.jpg`;
    const exists = await checkImageExists(url);
    if (exists) return url;
  }
  return fallbackImages[fallbackIndex % fallbackImages.length];
}

// ── Seed ─────────────────────────────────────────────────────────────────────
async function seed() {
  await mongoose.connect(process.env.MONGODB_URI || process.env.MONGO_URI);

  await Book.deleteMany({});
  await Category.deleteMany({});

  const cats = await Category.insertMany([
    { name: 'Lịch sử' },
    { name: 'Kinh tế' },
    { name: 'Tiểu thuyết' },
    { name: 'Kỹ năng' },
    { name: 'Khoa học' },
    { name: 'Văn học Việt Nam' },
    { name: 'Thiếu nhi' },
    { name: 'Tâm lý học' },
  ]);

  const catMap = {};
  cats.forEach(c => { catMap[c.name] = c._id; });

  console.log('🔍 Đang lấy ảnh bìa thật...');
  const booksToInsert = [];
  for (let i = 0; i < rawBooks.length; i++) {
    const book = rawBooks[i];
    const coverImage = await getCoverImage(book, i);
    const source = book.isbn && coverImage.includes('openlibrary') ? '📚' : '🖼️';
    console.log(`  ${source} [${i + 1}/${rawBooks.length}] ${book.title}`);
    const { isbn, ...bookData } = book;
    booksToInsert.push({
      ...bookData,
      category: catMap[book.category],
      stock: Math.floor(Math.random() * 91) + 10,
      coverImage,
      description: `Cuốn sách "${book.title}" của tác giả ${book.author}.`,
    });
  }

  await Book.insertMany(booksToInsert);

  const realCount = booksToInsert.filter(b => b.coverImage.includes('openlibrary')).length;
  console.log(`
✅ Seeded ${cats.length} categories, ${booksToInsert.length} books`);
  console.log(`   📚 Ảnh thật (Open Library): ${realCount} cuốn`);
  console.log(`   🖼️  Ảnh placeholder: ${booksToInsert.length - realCount} cuốn`);
  await mongoose.disconnect();
  process.exit(0);
}

seed().catch(err => { console.error(err); process.exit(1); });
