const mongoose = require('mongoose');

const TaskSchema = new mongoose.Schema(
  {
    // Người sở hữu task
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true
    },

    // Tiêu đề công việc
    title: {
      type: String,
      required: true,
      trim: true
    },

    // Mô tả chi tiết
    description: {
      type: String,
      default: ''
    },

    // Trạng thái công việc
    // overdue: công việc đã quá hạn
    status: {
      type: String,
      enum: ['todo', 'doing', 'done', 'overdue'],
      default: 'todo',
      index: true
    },

    // Mức độ ưu tiên
    priority: {
      type: String,
      enum: ['low', 'medium', 'high'],
      default: 'medium',
      index: true
    },

    // Thời hạn hoàn thành
    dueDate: {
      type: Date
    },

    // Thẻ gắn nhãn
    tags: {
      type: [String],
      default: []
    },

    // 🔹 CHÚ THÍCH:
    // Lưu các mốc (số ngày trước hạn) đã gửi email nhắc việc
    // Ví dụ: [1, 3] nghĩa là đã gửi mail trước hạn 1 ngày và 3 ngày
    reminderSent: {
      type: [Number],
      default: []
    }
  },
  { timestamps: true }
);

// Tìm kiếm theo tiêu đề và mô tả
TaskSchema.index({ title: 'text', description: 'text' });

/**
 * Tự động chuyển task sang quá hạn nếu đã hết thời gian
 * Áp dụng khi lưu hoặc cập nhật task
 */
TaskSchema.pre('save', function (next) {
  if (
    this.dueDate &&
    this.dueDate < new Date() &&
    this.status !== 'done'
  ) {
    this.status = 'overdue';
  }
  next();
});

module.exports = mongoose.model('Task', TaskSchema);
