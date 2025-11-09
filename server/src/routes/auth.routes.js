const express = require('express');
const router = express.Router();

const {
  register,
  login,
  logout,
  me,
  forgotPassword,
  resetPassword,
} = require('../controllers/auth.controller');

const authMiddleware = require('../middlewares/auth');

router.post('/register', register);
router.post('/login', login);
router.post('/logout', logout);
router.get('/me', authMiddleware, me);

// quên mật khẩu
router.post('/forgot-password', forgotPassword);
router.post('/reset-password/:token', resetPassword);

module.exports = router;
