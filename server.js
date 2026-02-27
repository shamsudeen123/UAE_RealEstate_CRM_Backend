require('dotenv').config();
const express = require('express');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const morgan = require('morgan');
const connectDB = require('./config/db');
const errorHandler = require('./middleware/errorHandler');

// Route imports
const authRoutes = require('./routes/auth');
const propertyRoutes = require('./routes/properties');
const clientRoutes = require('./routes/clients');
const leadRoutes = require('./routes/leads');
const dealRoutes = require('./routes/deals');
const viewingRoutes = require('./routes/viewings');
const expenseRoutes = require('./routes/expenses');
const invoiceRoutes = require('./routes/invoices');
const dashboardRoutes = require('./routes/dashboard');
const notificationRoutes = require('./routes/notifications');
const reminderRoutes = require('./routes/reminders');
const { startReminderScheduler } = require('./jobs/reminderScheduler');

// Connect to DB
connectDB();

const app = express();

// Allowed frontend origins
const allowedOrigins = (process.env.FRONTEND_URLS || 'http://localhost:5174')
  .split(',')
  .map((o) => o.trim());

const corsOriginFn = (origin, callback) => {
  if (!origin) return callback(null, true);
  if (allowedOrigins.includes(origin)) return callback(null, true);
  if (/^https:\/\/[a-z0-9-]+(\.vercel\.app)$/.test(origin)) return callback(null, true);
  callback(new Error(`CORS: origin ${origin} not allowed`));
};

// Middleware
app.use(cors({ origin: corsOriginFn, credentials: true }));
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(cookieParser());

if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
}

// Health check
app.get('/api/health', (req, res) =>
  res.json({ status: 'OK', project: 'UAE Real Estate CRM', timestamp: new Date().toISOString() })
);

// Mount routes
app.use('/api/auth', authRoutes);
app.use('/api/properties', propertyRoutes);
app.use('/api/clients', clientRoutes);
app.use('/api/leads', leadRoutes);
app.use('/api/deals', dealRoutes);
app.use('/api/viewings', viewingRoutes);
app.use('/api/expenses', expenseRoutes);
app.use('/api/invoices', invoiceRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/reminders', reminderRoutes);

// 404 handler
app.use((req, res) => {
  res.status(404).json({ success: false, message: 'Route not found' });
});

// Global error handler
app.use(errorHandler);

const PORT = process.env.PORT || 5002;
app.listen(PORT, () => {
  console.log(`UAE Real Estate CRM server running in ${process.env.NODE_ENV} mode on port ${PORT}`);
  startReminderScheduler();
});

const shutdown = () => process.exit(0);
process.on('SIGTERM', shutdown);
process.on('SIGINT', shutdown);

module.exports = app;
