const express = require('express');
const router = express.Router();
const auth = require('../middlewares/auth');
const multer = require('multer');
const { parse } = require('csv-parse/sync');
const Category = require('../models/Category');
const Transaction = require('../models/Transaction');


const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 5 * 1024 * 1024 } });

router.use(auth);

router.post('/expenses/preview', upload.single('file'), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ message: 'Thiếu file CSV' });

    const text = req.file.buffer.toString('utf-8');
    const records = parse(text, { columns: true, skip_empty_lines: true, trim: true });

    const rows = records.map((r, idx) => ({
      idx,
      date: r.date || '',
      amount: Number(r.amount || 0),
      type: (r.type || '').toLowerCase() === 'income' ? 'income' : 'expense',
      categoryName: r.category || '', 
      note: r.note || ''
    }));

    res.json({ data: rows, meta: { count: rows.length } });
  } catch (err) {
    res.status(400).json({ message: 'CSV parse error', detail: err.message });
  }
});

router.post('/expenses/commit', async (req, res) => {
  try {
    const { rows } = req.body;
    if (!Array.isArray(rows) || rows.length === 0) {
      return res.status(400).json({ message: 'rows empty' });
    }

    // Lấy danh sách category của user, phục vụ map tên -> id
    const cats = await Category.find({ userId: req.userId });
    const byKey = new Map(); 
    for (const c of cats) {
      byKey.set(`${c.kind}|${c.name.toLowerCase()}`, c._id.toString());
    }

    const docs = [];
    for (const r of rows) {
      const key = `${r.type}|${(r.categoryName || '').toLowerCase()}`;
      const categoryId = byKey.get(key);
      if (!categoryId) {
        continue;
      }
      const d = {
        userId: req.userId,
        type: r.type === 'income' ? 'income' : 'expense',
        amount: Number(r.amount || 0),
        categoryId,
        note: r.note || '',
        date: new Date(r.date)
      };
      if (!isNaN(d.date.getTime())) docs.push(d);
    }

    if (!docs.length) return res.status(400).json({ message: 'Không có dòng hợp lệ để insert' });

    const inserted = await Transaction.insertMany(docs, { ordered: false });
    res.json({ message: 'Imported', meta: { inserted: inserted.length } });
  } catch (err) {
    res.status(400).json({ message: 'Commit error', detail: err.message });
  }
});

module.exports = router;