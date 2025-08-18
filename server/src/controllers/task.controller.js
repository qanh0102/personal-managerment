const Task = require('../models/Task');

/** Create */
const createTask = async (req, res) => {
  try {
    const { title, description, status, priority, dueDate, tags } = req.body;
    const task = await Task.create({
      userId: req.userId,
      title,
      description,
      status,
      priority,
      dueDate: dueDate ? new Date(dueDate) : undefined,
      tags
    });
    res.status(201).json({ data: task });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

/** List + filter + paginate */
const getTasks = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 10,
      status,
      priority,
      dueFrom,
      dueTo,
      q,
      tags,
      sort
    } = req.query;

    const filter = { userId: req.userId };
    if (status) filter.status = status;
    if (priority) filter.priority = priority;

    if (dueFrom || dueTo) {
      filter.dueDate = {};
      if (dueFrom) filter.dueDate.$gte = new Date(dueFrom);
      if (dueTo) filter.dueDate.$lte = new Date(dueTo);
    }

    if (tags) {
      const arr = tags.split(',').map(s => s.trim()).filter(Boolean);
      if (arr.length) filter.tags = { $all: arr };
    }

    let query = Task.find(filter);

    if (q && q.trim()) {
      // ưu tiên text search khi có index text
      query = Task.find({
        ...filter,
        $text: { $search: q.trim() }
      });
    }

    // sort: "-dueDate" hoặc "createdAt"
    const sortObj = {};
    if (sort) {
      const fields = sort.split(',').map(s => s.trim());
      for (const f of fields) {
        if (!f) continue;
        if (f.startsWith('-')) sortObj[f.slice(1)] = -1;
        else sortObj[f] = 1;
      }
    } else {
      sortObj.createdAt = -1;
    }

    const pageNum = Number(page) || 1;
    const limitNum = Math.min(Number(limit) || 10, 100);

    const [items, total] = await Promise.all([
      query.sort(sortObj).skip((pageNum - 1) * limitNum).limit(limitNum),
      Task.countDocuments(filter)
    ]);

    res.json({
      data: items,
      meta: {
        page: pageNum,
        limit: limitNum,
        total,
        totalPages: Math.ceil(total / limitNum)
      }
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

/** Get by id */
const getTaskById = async (req, res) => {
  try {
    const task = await Task.findOne({ _id: req.params.id, userId: req.userId });
    if (!task) return res.status(404).json({ message: 'Không tìm thấy task' });
    res.json({ data: task });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

/** Update */
const updateTask = async (req, res) => {
  try {
    const payload = { ...req.body };
    if (payload.dueDate) payload.dueDate = new Date(payload.dueDate);
    const task = await Task.findOneAndUpdate(
      { _id: req.params.id, userId: req.userId },
      { $set: payload },
      { new: true }
    );
    if (!task) return res.status(404).json({ message: 'Không tìm thấy task' });
    res.json({ data: task });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

/** Delete */
const deleteTask = async (req, res) => {
  try {
    const task = await Task.findOneAndDelete({ _id: req.params.id, userId: req.userId });
    if (!task) return res.status(404).json({ message: 'Không tìm thấy task' });
    res.json({ message: 'Đã xoá' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

/** Update status nhanh */
const updateStatus = async (req, res) => {
  try {
    const { status } = req.body;
    if (!['todo', 'doing', 'done'].includes(status)) {
      return res.status(400).json({ message: 'Trạng thái không hợp lệ' });
    }
    const task = await Task.findOneAndUpdate(
      { _id: req.params.id, userId: req.userId },
      { $set: { status } },
      { new: true }
    );
    if (!task) return res.status(404).json({ message: 'Không tìm thấy task' });
    res.json({ data: task });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = {
  createTask,
  getTasks,
  getTaskById,
  updateTask,
  deleteTask,
  updateStatus
};
