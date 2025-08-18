const express = require('express');
const router = express.Router();
const auth = require('../middlewares/auth');
const multer = require('multer');
const sharp = require('sharp');
const fs = require('fs');
const path = require('path');

const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 5 * 1024 * 1024 } }); // 5MB

router.use(auth);

// Đảm bảo thư mục uploads tồn tại
const UPLOAD_DIR = path.join(__dirname, '..', '..', 'uploads');
if (!fs.existsSync(UPLOAD_DIR)) fs.mkdirSync(UPLOAD_DIR);

// POST /api/v1/upload/receipt
router.post('/receipt', upload.single('file'), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ message: 'Thiếu file' });

    // Đặt tên file theo timestamp + random
    const basename = `receipt_${Date.now()}_${Math.floor(Math.random() * 1e6)}.jpg`;
    const filepath = path.join(UPLOAD_DIR, basename);

    // Nén ảnh: resize tối đa 1600px (giữ tỉ lệ), chất lượng ~80
    await sharp(req.file.buffer)
      .rotate()              // auto-rotate theo EXIF
      .resize(1600, 1600, { fit: 'inside', withoutEnlargement: true })
      .jpeg({ quality: 80 })
      .toFile(filepath);

    // Tạo URL tĩnh; bạn có thể mở static serve thư mục uploads trong app.js
    const url = `/uploads/${basename}`;
    res.status(201).json({ url });
  } catch (err) {
    res.status(400).json({ message: 'Upload error', detail: err.message });
  }
});

module.exports = router;