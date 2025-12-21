const express = require('express');
const router = express.Router();

const auth = require('../middlewares/auth');
const validate = require('../middlewares/validate');
const {
  createTaskSchema,
  updateTaskSchema,
  queryTaskSchema
} = require('../validations/task.schema');

const {
  createTask,
  getTasks,
  getTaskById,
  updateTask,
  deleteTask,
  updateStatus
} = require('../controllers/task.controller');

// Bắt buộc đăng nhập cho toàn bộ API task
router.use(auth);

// Tạo mới công việc
router.post('/', validate(createTaskSchema), createTask);

// Lấy danh sách công việc (có filter, tìm kiếm, phân trang)
router.get('/', validate(queryTaskSchema, 'query'), getTasks);

// Xem chi tiết một công việc
router.get('/:id', getTaskById);

// Cập nhật nội dung công việc
// Task quá hạn sẽ bị chặn tại controller
router.patch('/:id', validate(updateTaskSchema), updateTask);

// Cập nhật nhanh trạng thái công việc
// Không cho đổi trạng thái nếu task đã quá hạn
router.patch('/:id/status', updateStatus);

// Xoá công việc
// Task quá hạn vẫn cho phép xoá
router.delete('/:id', deleteTask);

module.exports = router;
