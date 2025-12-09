const express = require('express');
const router = express.Router();

const {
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
} = require('../controllers/auth.controller');

const authMiddleware = require('../middlewares/auth');
const uploadAvatar = require('../middlewares/uploadAvatar');

/* -------------------------------------------------------------
 * AUTH BASIC
 * ------------------------------------------------------------- */
router.post('/register', register);
router.post('/login', login);
router.post('/logout', logout);

/* -------------------------------------------------------------
 * USER INFO
 * ------------------------------------------------------------- */
router.get('/me', authMiddleware, me);

/* -------------------------------------------------------------
 * PROFILE UPDATE
 * ------------------------------------------------------------- */
router.put('/update-name', authMiddleware, updateName);
router.put('/change-password', authMiddleware, changePassword);

/* -------------------------------------------------------------
 * AVATAR UPLOAD & DELETE
 * ------------------------------------------------------------- */
router.post(
  '/upload-avatar',
  authMiddleware,
  uploadAvatar.single('avatar'),
  updateAvatar
);

// NEW — delete avatar
router.delete('/delete-avatar', authMiddleware, deleteAvatar);

/* -------------------------------------------------------------
 * FORGOT / RESET PASSWORD
 * ------------------------------------------------------------- */
router.post('/forgot-password', forgotPassword);
router.post('/reset-password/:token', resetPassword);

/* ------------------------------------------------------------- */
module.exports = router;
