const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const helmet = require('helmet');
const compression = require('compression');
const mongoSanitize = require('express-mongo-sanitize');
const http = require('http');
require('dotenv').config();

const connectDB = require('./src/config/database');
const logger = require('./src/utils/logger');
const errorHandler = require('./src/middleware/errorHandler');
const { setupSocketIO } = require('./src/config/socket');

const app = express();

/* -------------------- App & Middleware -------------------- */

// Trust proxy
app.set('trust proxy', 1);

// Security
app.use(helmet({
  crossOriginResourcePolicy: false,
  crossOriginEmbedderPolicy: false
}));

app.use(cors({
  origin: ['http://localhost:3000', 'http://localhost:3001'],
  credentials: true
}));

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(mongoSanitize());
app.use(compression());

// Request tracing & response handler
app.use(require('./src/middleware/requestTracing'));
app.use(require('./src/middleware/responseHandler'));

// Logging
if (process.env.NODE_ENV !== 'test') {
  const morgan = require('morgan');
  app.use(morgan('combined', {
    stream: { write: msg => logger.info(msg.trim()) }
  }));
}

// Health check
app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    uptime: process.uptime(),
    timestamp: new Date().toISOString()
  });
});

// Routes
const { defaultLimiter } = require('./src/middleware/rateLimiter');
app.use('/api/v1', defaultLimiter, require('./src/routes'));

// Swagger
if (process.env.NODE_ENV !== 'production') {
  const swaggerUi = require('swagger-ui-express');
  const swaggerSpec = require('./src/config/swagger');
  app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));
}

// 404
app.use((req, res) => {
  res.status(404).json({ success: false, message: 'Route not found' });
});

// Error handler (LAST)
app.use(errorHandler);

/* -------------------- Server Bootstrap -------------------- */

const PORT = process.env.PORT || 5001;
const server = http.createServer(app);

const startServer = async () => {
  try {
    await connectDB();
    logger.info('MongoDB connected');

    // Socket.IO (ATTACH ONLY – no listen here)
    setupSocketIO(server);

    server.listen(PORT, () => {
      logger.info(`🚀 Server running on port ${PORT}`);
    });

    setupGracefulShutdown();

  } catch (err) {
    logger.error('Server startup failed:', err);
    process.exit(1);
  }
};

/* -------------------- Graceful Shutdown -------------------- */

const setupGracefulShutdown = () => {
  const shutdown = async (signal) => {
    logger.info(`${signal} received. Shutting down...`);

    server.close(() => logger.info('HTTP server closed'));

    try {
      await mongoose.connection.close();
      logger.info('MongoDB connection closed');
    } catch (e) {
      logger.error('Mongo close error:', e);
    }

    process.exit(0);
  };

  ['SIGINT', 'SIGTERM', 'uncaughtException', 'unhandledRejection']
    .forEach(sig => process.on(sig, shutdown));
};

// Start only if main module
if (require.main === module) {
  startServer();
}

module.exports = app;