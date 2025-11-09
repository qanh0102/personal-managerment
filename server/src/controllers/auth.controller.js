const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const nodemailer = require('nodemailer');
const User = require('../models/User');

//Hàm tạo token đăng nhập
const generateToken = (user) => {
  return jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '7d' });
};

//Cấu hình gửi mail
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

//Đăng ký
const register = async (req, res) => {
  try {
    const { email, password, name } = req.body;
    const exists = await User.findOne({ email });
    if (exists) return res.status(400).json({ message: 'Email đã tồn tại' });

    const user = new User({ email, password, name });
    await user.save();

    const token = generateToken(user);
    res
      .cookie('token', token, { httpOnly: true, sameSite: 'lax' })
      .status(201)
      .json({
        message: 'Đăng ký thành công',
        user: { id: user._id, email, name },
      });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

//Đăng nhập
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
        user: { id: user._id, email, name: user.name },
      });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

//Đăng xuất
const logout = (req, res) => {
  res.clearCookie('token').json({ message: 'Đã đăng xuất' });
};

//Lấy thông tin user từ token
const me = async (req, res) => {
  try {
    const user = await User.findById(req.userId).select('-password');
    if (!user) return res.status(404).json({ message: 'Không tìm thấy user' });
    res.json({ user });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Quên mật khẩu 
const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;
    const user = await User.findOne({ email });
    if (!user) return res.status(404).json({ message: 'Không tìm thấy email' });

    const token = crypto.randomBytes(20).toString('hex');
    user.resetToken = token;
    user.resetTokenExp = Date.now() + 10 * 60 * 1000; // 10 phút
    await user.save();

    const resetLink = `${process.env.CLIENT_URL}/reset/${token}`;
    const mailOptions = {
      from: `"SmartFinance Support" <${process.env.EMAIL_USER}>`,
      to: email,
      subject: 'Đặt lại mật khẩu SmartFinance',
      html: `
        <div style="font-family: sans-serif; line-height: 1.6;">
          <h2>Xin chào ${user.name || ''}</h2>
          <p>Bạn vừa yêu cầu đặt lại mật khẩu cho tài khoản SmartFinance của mình.</p>
          <p>Nhấn vào liên kết dưới đây để đặt lại mật khẩu (liên kết có hiệu lực 10 phút):</p>
          <p><a href="${resetLink}" style="color:#1a73e8;">${resetLink}</a></p>
          <hr />
          <small>Nếu bạn không yêu cầu, hãy bỏ qua email này.</small>
        </div>
      `,
    };

    await transporter.sendMail(mailOptions);

    res.json({
      message:
        '✅ Đã gửi email đặt lại mật khẩu! Vui lòng kiểm tra hộp thư của bạn.',
    });
  } catch (err) {
    console.error('❌ Lỗi gửi mail:', err);
    res.status(500).json({ message: 'Không thể gửi email, vui lòng thử lại.' });
  }
};

// Đặt lại mật khẩu 
const resetPassword = async (req, res) => {
  try {
    const { token } = req.params;
    const { password } = req.body;

    const user = await User.findOne({
      resetToken: token,
      resetTokenExp: { $gt: Date.now() },
    });

    if (!user)
      return res
        .status(400)
        .json({ message: 'Token không hợp lệ hoặc đã hết hạn' });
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
};
