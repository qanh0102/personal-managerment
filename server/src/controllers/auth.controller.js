const jwt = require('jsonwebtoken');
const User = require('../models/User');

const generateToken = (user) => {
  return jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '7d' });
};

// Đăng ký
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
      .json({ message: 'Đăng ký thành công', user: { id: user._id, email, name } });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Đăng nhập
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
      .json({ message: 'Đăng nhập thành công', user: { id: user._id, email, name: user.name } });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Đăng xuất
const logout = (req, res) => {
  res.clearCookie('token').json({ message: 'Đã đăng xuất' });
};

// Lấy thông tin user từ token
const me = async (req, res) => {
  try {
    const user = await User.findById(req.userId).select('-password');
    if (!user) return res.status(404).json({ message: 'Không tìm thấy user' });
    res.json({ user });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { register, login, logout, me };
