const Task = require('../models/Task');

/** Create task */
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

/** List task + filter + paginate */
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

    // Lọc theo hạn công việc
    if (dueFrom || dueTo) {
      filter.dueDate = {};
      if (dueFrom) filter.dueDate.$gte = new Date(dueFrom);
      if (dueTo) filter.dueDate.$lte = new Date(dueTo);
    }

    // Lọc theo tag
    if (tags) {
      const arr = tags.split(',').map(s => s.trim()).filter(Boolean);
      if (arr.length) filter.tags = { $all: arr };
    }

    let query = Task.find(filter);

    // Tìm kiếm theo text
    if (q && q.trim()) {
      query = Task.find({
        ...filter,
        $text: { $search: q.trim() }
      });
    }

    // Sắp xếp kết quả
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

/** Get task by id */
const getTaskById = async (req, res) => {
  try {
    const task = await Task.findOne({
      _id: req.params.id,
      userId: req.userId
    });

    if (!task) {
      return res.status(404).json({ message: 'Không tìm thấy task' });
    }

    res.json({ data: task });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

/** Update task */
const updateTask = async (req, res) => {
  try {
    const task = await Task.findOne({
      _id: req.params.id,
      userId: req.userId
    });

    if (!task) {
      return res.status(404).json({ message: 'Không tìm thấy task' });
    }

    // Không cho chỉnh sửa task đã quá hạn
    if (task.status === 'overdue') {
      return res.status(403).json({
        message: 'Task đã quá hạn, không thể chỉnh sửa'
      });
    }

    const payload = { ...req.body };
    if (payload.dueDate) payload.dueDate = new Date(payload.dueDate);

    Object.assign(task, payload);
    await task.save();

    res.json({ data: task });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

/** Delete task */
const deleteTask = async (req, res) => {
  try {
    const task = await Task.findOneAndDelete({
      _id: req.params.id,
      userId: req.userId
    });

    if (!task) {
      return res.status(404).json({ message: 'Không tìm thấy task' });
    }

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

    const task = await Task.findOne({
      _id: req.params.id,
      userId: req.userId
    });

    if (!task) {
      return res.status(404).json({ message: 'Không tìm thấy task' });
    }

    // Không cho đổi trạng thái nếu task đã quá hạn
    if (task.status === 'overdue') {
      return res.status(403).json({
        message: 'Task đã quá hạn, không thể thay đổi trạng thái'
      });
    }

    // Không cho hoàn thành nếu đã quá hạn theo thời gian
    if (
      status === 'done' &&
      task.dueDate &&
      task.dueDate < new Date()
    ) {
      return res.status(403).json({
        message: 'Task đã quá hạn, không thể đánh dấu hoàn thành'
      });
    }

    task.status = status;
    await task.save();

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
