const express = require('express');
const router = express.Router();
const auth = require('../middlewares/auth');
const validate = require('../middlewares/validate');
const { createTaskSchema, updateTaskSchema, queryTaskSchema } = require('../validations/task.schema');
const {
  createTask, getTasks, getTaskById, updateTask, deleteTask, updateStatus
} = require('../controllers/task.controller');

router.use(auth);

// Tạo task
router.post('/', validate(createTaskSchema), createTask);

// Danh sách + filter
router.get('/', validate(queryTaskSchema, 'query'), getTasks);

// Chi tiết
router.get('/:id', getTaskById);

// Cập nhật toàn phần/phần
router.patch('/:id', validate(updateTaskSchema), updateTask);

// Cập nhật trạng thái nhanh
router.patch('/:id/status', updateStatus);

// Xoá
router.delete('/:id', deleteTask);

module.exports = router;
