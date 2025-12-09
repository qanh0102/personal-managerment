const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const nodemailer = require('nodemailer');
const fs = require("fs");
const path = require("path");
const User = require('../models/User');

// Tạo token đăng nhập
const generateToken = (user) => {
  return jwt.sign({ id: user._id }, process.env.JWT_SECRET, {
    expiresIn: '7d',
  });
};

// Cấu hình gửi mail
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

/* -------------------------------------------------------------
 * ĐĂNG KÝ
 * ------------------------------------------------------------- */
const register = async (req, res) => {
  try {
    const { email, password, name } = req.body;

    const exists = await User.findOne({ email });
    if (exists)
      return res.status(400).json({ message: 'Email đã tồn tại' });

    const user = new User({ email, password, name });
    await user.save();

    const token = generateToken(user);

    res
      .cookie('token', token, { httpOnly: true, sameSite: 'lax' })
      .status(201)
      .json({
        message: 'Đăng ký thành công',
        user: {
          id: user._id,
          email: user.email,
          name: user.name,
          avatarUrl: user.avatarUrl,
        },
      });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

/* -------------------------------------------------------------
 * ĐĂNG NHẬP
 * ------------------------------------------------------------- */
const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });
    if (!user || !(await user.comparePassword(password))) {
      return res.status(400).json({ message: 'Sai email hoặc mật khẩu' });
    }

    const token = generateToken(user);

    res
      .cookie('token', token, { httpOnly: true, sameSite: 'lax' })
      .json({
        message: 'Đăng nhập thành công',
        user: {
          id: user._id,
          email: user.email,
          name: user.name,
          avatarUrl: user.avatarUrl,
        },
      });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

/* -------------------------------------------------------------
 * ĐĂNG XUẤT
 * ------------------------------------------------------------- */
const logout = (req, res) => {
  res.clearCookie('token').json({ message: 'Đã đăng xuất' });
};

/* -------------------------------------------------------------
 * LẤY THÔNG TIN USER
 * ------------------------------------------------------------- */
const me = async (req, res) => {
  try {
    const user = await User.findById(req.userId).select('-password');
    if (!user)
      return res.status(404).json({ message: 'Không tìm thấy user' });

    res.json({ user });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

/* -------------------------------------------------------------
 * CẬP NHẬT TÊN HIỂN THỊ
 * ------------------------------------------------------------- */
const updateName = async (req, res) => {
  try {
    const { name } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({ message: 'Tên không hợp lệ' });
    }

    const user = await User.findById(req.userId);
    if (!user) return res.status(404).json({ message: 'Không tìm thấy user' });

    user.name = name.trim();
    await user.save();

    res.json({
      message: 'Cập nhật tên thành công',
      user: {
        id: user._id,
        email: user.email,
        name: user.name,
        avatarUrl: user.avatarUrl,
      },
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

/* -------------------------------------------------------------
 * ĐỔI MẬT KHẨU
 * ------------------------------------------------------------- */
const changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({
        message: 'Thiếu mật khẩu hiện tại hoặc mật khẩu mới',
      });
    }

    const user = await User.findById(req.userId);
    if (!user)
      return res.status(404).json({ message: 'Không tìm thấy user' });

    const isMatch = await user.comparePassword(currentPassword);
    if (!isMatch) {
      return res.status(400).json({ message: 'Mật khẩu hiện tại không đúng' });
    }

    user.password = newPassword;
    await user.save();

    res.json({ message: 'Đổi mật khẩu thành công' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

/* -------------------------------------------------------------
 * UPLOAD AVATAR
 * ------------------------------------------------------------- */
const updateAvatar = async (req, res) => {
  try {
    console.log('[UPLOAD] Received file:', req.file);

    if (!req.file) {
      return res.status(400).json({ message: 'Không có file avatar' });
    }

    const user = await User.findById(req.userId);
    if (!user)
      return res.status(404).json({ message: 'Không tìm thấy user' });

    // Xoá avatar cũ (nếu có)
    if (user.avatarUrl) {
      const oldPath = path.join(
        __dirname,
        '..',
        '..',
        'uploads',
        'avatars',
        path.basename(user.avatarUrl)
      );
      if (fs.existsSync(oldPath)) fs.unlinkSync(oldPath);
    }

    // Tạo absolute URL (ưu tiên SERVER_ORIGIN)
    const origin =
      process.env.SERVER_ORIGIN ||
      `${req.protocol}://${req.get('host')}`;
    const absoluteUrl = `${origin}/uploads/avatars/${req.file.filename}`;

    user.avatarUrl = absoluteUrl;
    await user.save();

    res.json({
      message: 'Cập nhật avatar thành công',
      user,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

/* -------------------------------------------------------------
 * XOÁ AVATAR
 * ------------------------------------------------------------- */
const deleteAvatar = async (req, res) => {
  try {
    const user = await User.findById(req.userId);
    if (!user)
      return res.status(404).json({ message: 'Không tìm thấy user' });

    if (user.avatarUrl) {
      const filePath = path.join(
        __dirname,
        '..',
        '..',
        'uploads',
        'avatars',
        path.basename(user.avatarUrl)
      );

      if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
    }

    user.avatarUrl = "";
    await user.save();

    res.json({
      message: 'Đã xoá avatar thành công',
      user,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

/* -------------------------------------------------------------
 * QUÊN MẬT KHẨU
 * ------------------------------------------------------------- */
const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;

    const user = await User.findOne({ email });
    if (!user)
      return res.status(404).json({ message: 'Không tìm thấy email' });

    const token = crypto.randomBytes(20).toString('hex');

    user.resetToken = token;
    user.resetTokenExp = Date.now() + 10 * 60 * 1000; // 10 phút
    await user.save();

    const resetLink = `${process.env.CLIENT_URL}/reset/${token}`;

    await transporter.sendMail({
      from: `"SmartFinance" <${process.env.EMAIL_USER}>`,
      to: email,
      subject: 'Đặt lại mật khẩu',
      html: `
        <h2>Xin chào ${user.name}</h2>
        <p>Bạn đã yêu cầu đặt lại mật khẩu.</p>
        <a href="${resetLink}">${resetLink}</a>
        <p>Link hết hạn sau 10 phút.</p>
      `,
    });

    res.json({ message: 'Đã gửi email đặt lại mật khẩu' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

/* -------------------------------------------------------------
 * RESET MẬT KHẨU
 * ------------------------------------------------------------- */
const resetPassword = async (req, res) => {
  try {
    const { token } = req.params;
    const { password } = req.body;

    const user = await User.findOne({
      resetToken: token,
      resetTokenExp: { $gt: Date.now() },
    });

    if (!user) {
      return res.status(400).json({
        message: 'Token không hợp lệ hoặc đã hết hạn',
      });
    }

    user.password = password;
    user.resetToken = undefined;
    user.resetTokenExp = undefined;

    await user.save();

    res.json({ message: 'Đặt lại mật khẩu thành công' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = {
  register,
  login,
  logout,
  me,
  forgotPassword,
  resetPassword,
  updateName,
  changePassword,
  updateAvatar,
  deleteAvatar,
};
