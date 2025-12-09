const express = require('express');
const router = express.Router();

const uploadAvatar = require('../middlewares/uploadAvatar');

// Debug upload endpoint (no auth) - temporary for troubleshooting
router.post('/upload', uploadAvatar.single('avatar'), (req, res) => {
  console.log('[debug-upload] content-type:', req.headers['content-type']);
  console.log('[debug-upload] file:', req.file);

  if (!req.file) {
    return res.status(400).json({ message: 'No file received' });
  }

  res.json({
    message: 'Received file (debug)',
    file: {
      originalname: req.file.originalname,
      mimetype: req.file.mimetype,
      size: req.file.size,
      filename: req.file.filename,
      path: req.file.path,
    },
  });
});

module.exports = router;
