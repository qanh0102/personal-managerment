const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const morgan = require('morgan');
const cookieParser = require('cookie-parser');
const compression = require('compression');
const { connectDB } = require('./db/connect');
const path = require('path');
const authRoutes = require('./routes/auth.routes');
const taskRoutes = require('./routes/task.routes');
const categoryRoutes = require('./routes/category.routes');
const budgetRoutes = require('./routes/budget.routes');
const reportRoutes = require('./routes/report.routes');
const recurringRoutes = require('./routes/recurring.routes');
const importRoutes = require('./routes/import.routes');
const transactionRoutes = require('./routes/transaction.routes');

const app = express();

app.use(helmet());
app.use(cors({ origin: (process.env.CLIENT_URL || '').split(','), credentials: true }));
app.use(express.json());
app.use(cookieParser());
app.use(morgan('dev'));
app.use(compression());
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/tasks', taskRoutes);
app.use('/api/v1/categories', categoryRoutes);
app.use('/api/v1/budgets', budgetRoutes);
app.use('/api/v1/reports', reportRoutes);
app.use('/api/v1/recurring', recurringRoutes);
app.use('/api/v1/import', importRoutes);
app.use('/api/v1/transactions', transactionRoutes);
app.use('/uploads', express.static(path.join(__dirname, '..', 'uploads')));

const uploadRoutes = require('./routes/upload.routes');
app.use('/api/v1/upload', uploadRoutes);

connectDB();

app.get('/health', (_, res) => res.json({ ok: true, time: new Date().toISOString() }));

app.use((err, req, res, next) => {
  console.error('[ERROR]', err);
  const status = err.status || 500;
  res.status(status).json({
    message: err.message || 'Internal Server Error',
  });
});

module.exports = app;
