const Contact = require('../models/Contact');
const mongoose = require('mongoose');

// POST /api/contacts - Người dùng gửi liên hệ
exports.createContact = async (req, res, next) => {
  try {
    const { name, email, phone, topic, message } = req.body;

    if (!name || !email || !message) {
      return res.status(400).json({ success: false, message: 'Vui lòng cung cấp đủ thông tin bắt buộc' });
    }

    const contact = await Contact.create({
      name,
      email,
      phone,
      topic,
      message,
      userId: req.user ? req.user.id : null
    });

    res.status(201).json({
      success: true,
      message: 'Đã gửi liên hệ thành công',
      data: contact
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/contacts - Admin lấy danh sách liên hệ
exports.getContacts = async (req, res, next) => {
  try {
    const contacts = await Contact.find().sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: contacts.length,
      data: contacts
    });
  } catch (error) {
    next(error);
  }
};

// PUT /api/contacts/:id/status - Admin cập nhật trạng thái đã xử lý
exports.updateContactStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    
    if (!['pending', 'resolved'].includes(status)) {
      return res.status(400).json({ success: false, message: 'Trạng thái không hợp lệ' });
    }

    const contact = await Contact.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true, runValidators: true }
    );

    if (!contact) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy liên hệ' });
    }

    res.status(200).json({
      success: true,
      data: contact
    });
  } catch (error) {
    next(error);
  }
};

// DELETE /api/contacts/:id - Admin xóa liên hệ
exports.deleteContact = async (req, res, next) => {
  try {
    const contact = await Contact.findByIdAndDelete(req.params.id);

    if (!contact) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy liên hệ' });
    }

    res.status(200).json({
      success: true,
      message: 'Xóa liên hệ thành công'
    });
  } catch (error) {
    next(error);
  }
};

// PUT /api/contacts/:id/reply - Admin trả lời liên hệ
exports.replyContact = async (req, res, next) => {
  try {
    const { adminReply } = req.body;

    if (!adminReply || !adminReply.trim()) {
      return res.status(400).json({ success: false, message: 'Nội dung trả lời không được để trống' });
    }

    const contact = await Contact.findByIdAndUpdate(
      req.params.id,
      { adminReply: adminReply.trim(), repliedAt: new Date(), status: 'resolved' },
      { new: true, runValidators: true }
    );

    if (!contact) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy liên hệ' });
    }

    res.status(200).json({
      success: true,
      message: 'Đã gửi phản hồi thành công',
      data: contact
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/contacts/my - User xem tin nhắn của mình
exports.getMyContacts = async (req, res, next) => {
  try {
    const contacts = await Contact.find({ userId: req.user.id }).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: contacts.length,
      data: contacts
    });
  } catch (error) {
    next(error);
  }
};
