import express from 'express';
import cors from 'cors';
import { config } from './config/credentials';
import v1Routes from './routes/v1';
import { errorHandler } from './middleware';
import { API_PREFIX, HEALTH_CHECK_PATH } from './constants';

const app = express();

// Middleware
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:5173',
  credentials: true,
}));
app.use(express.json());

// API Routes - Versioned
app.use(API_PREFIX, v1Routes);

// Health check
app.get(HEALTH_CHECK_PATH, (req, res) => {
  res.json({
    status: 'ok',
    username: config.user.username,
    version: '1.0.0',
  });
});

// Error handling middleware (must be last)
app.use(errorHandler);

const PORT = config.server.port;
app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`👤 Username: ${config.user.username}`);
  console.log(`📡 API available at http://localhost:${PORT}${API_PREFIX}`);
});

