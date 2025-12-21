const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const morgan = require('morgan');
const cookieParser = require('cookie-parser');
const compression = require('compression');
const path = require('path');
const { connectDB } = require('./db/connect');

const authRoutes = require('./routes/auth.routes');
const taskRoutes = require('./routes/task.routes');
const categoryRoutes = require('./routes/category.routes');
const budgetRoutes = require('./routes/budget.routes');
const reportRoutes = require('./routes/report.routes');
const recurringRoutes = require('./routes/recurring.routes');
const importRoutes = require('./routes/import.routes');
const transactionRoutes = require('./routes/transaction.routes');

const app = express();

// Security
app.use(helmet());

// CORs – FIXED
const allowedOrigins = process.env.CLIENT_URL
  ? process.env.CLIENT_URL.split(',')
  : ["http://localhost:3000"];

app.use(cors({
  origin: allowedOrigins,
  credentials: true,
}));

app.use(express.json());
app.use(cookieParser());
app.use(morgan('dev'));
app.use(compression());

// ROUTES
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/tasks', taskRoutes);
app.use('/api/v1/categories', categoryRoutes);
app.use('/api/v1/budgets', budgetRoutes);
app.use('/api/v1/reports', reportRoutes);
app.use('/api/v1/recurring', recurringRoutes);
app.use('/api/v1/import', importRoutes);
app.use('/api/v1/transactions', transactionRoutes);

// STATIC FILE SERVE
app.use('/uploads', express.static(path.join(__dirname, '..', 'uploads')));

// DB
connectDB();

// Health
app.get('/health', (_, res) => res.json({ ok: true, time: new Date().toISOString() }));

// Error Handler
app.use((err, req, res, next) => {
  console.error('[ERROR]', err);
  const status = err.status || 500;
  res.status(status).json({ message: err.message || 'Internal Server Error' });
});

app.use(express.static("public"));

app.use("/debts", require("./routes/debt.routes"));


module.exports = app;
