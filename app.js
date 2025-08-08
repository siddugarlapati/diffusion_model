import express from 'express';
import bodyParser from 'body-parser';
import cors from 'cors';
import dotenv from 'dotenv';
import apiRoutes from './routes/api.js';
import { initializeServices } from './services/initService.js';
import { getDatabaseStats, getPerformanceMetrics, clearExpiredCache } from './services/dbService.js';
import { getCacheStats } from './services/pointEService.js';

dotenv.config();

const app = express();

// Enhanced middleware for scalability
app.use(cors({
  origin: process.env.ALLOWED_ORIGINS?.split(',') || '*',
  credentials: true
}));

app.use(bodyParser.json({ 
  limit: '50mb',
  verify: (req, res, buf) => {
    req.rawBody = buf;
  }
}));
app.use(bodyParser.urlencoded({ 
  extended: true, 
  limit: '50mb' 
}));

// Request logging for monitoring
app.use((req, res, next) => {
  const start = Date.now();
  res.on('finish', () => {
    const duration = Date.now() - start;
    console.log(`${req.method} ${req.path} - ${res.statusCode} - ${duration}ms`);
  });
  next();
});

// Enhanced health check endpoint
app.get('/health', (req, res) => {
  const health = {
    status: 'OK',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    memory: process.memoryUsage(),
    version: process.env.npm_package_version || '1.0.0'
  };
  
  res.json(health);
});

// Scalability monitoring endpoint
app.get('/metrics', async (req, res) => {
  try {
    const dbStats = getDatabaseStats();
    const cacheStats = getCacheStats();
    const performanceMetrics = getPerformanceMetrics();
    
    const metrics = {
      database: dbStats,
      cache: cacheStats,
      performance: performanceMetrics,
      system: {
        memory: process.memoryUsage(),
        cpu: process.cpuUsage(),
        uptime: process.uptime()
      }
    };
    
    res.json(metrics);
  } catch (error) {
    res.status(500).json({ error: 'Failed to get metrics' });
  }
});

// Cache management endpoint
app.post('/cache/clear', async (req, res) => {
  try {
    const clearedCount = clearExpiredCache();
    res.json({ 
      success: true, 
      message: `Cleared ${clearedCount} expired cache entries` 
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to clear cache' });
  }
});

// Load balancer health check
app.get('/lb-health', (req, res) => {
  res.status(200).send('OK');
});

// API routes
app.use('/api', apiRoutes);

// Enhanced error handling middleware
app.use((err, req, res, next) => {
  console.error('Error:', err);
  
  // Log error details for monitoring
  const errorLog = {
    timestamp: new Date().toISOString(),
    method: req.method,
    path: req.path,
    error: err.message,
    stack: process.env.NODE_ENV === 'development' ? err.stack : undefined
  };
  
  console.error('Error Log:', errorLog);
  
  res.status(err.status || 500).json({
    success: false,
    error: process.env.NODE_ENV === 'production' ? 'Something went wrong!' : err.message,
    timestamp: new Date().toISOString()
  });
});

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({
    success: false,
    error: 'Route not found',
    availableRoutes: [
      '/health',
      '/metrics',
      '/cache/clear',
      '/lb-health',
      '/api/*'
    ]
  });
});

const PORT = process.env.PORT || 3000;

// Enhanced server startup with scalability features
const startServer = async () => {
  try {
    // Initialize services
    await initializeServices();
    
    // Start server
    const server = app.listen(PORT, () => {
      console.log(`🚀 Backend Loomy running on port ${PORT}`);
      console.log(`📚 Point-E 3D Model Generation: Ready`);
      console.log(`🤖 AI/ML Services: Initialized`);
      console.log(`🗄️  Database: Connected`);
      console.log(`⚡ Scalability Features: Active`);
      console.log(`📊 Monitoring: Available at /metrics`);
      console.log(`🔧 Health Check: Available at /health`);
    });
    
    // Graceful shutdown handling
    process.on('SIGTERM', () => {
      console.log('🛑 SIGTERM received, shutting down gracefully');
      server.close(() => {
        console.log('✅ Server closed');
        process.exit(0);
      });
    });
    
    process.on('SIGINT', () => {
      console.log('🛑 SIGINT received, shutting down gracefully');
      server.close(() => {
        console.log('✅ Server closed');
        process.exit(0);
      });
    });
    
    // Periodic cache cleanup
    setInterval(() => {
      try {
        clearExpiredCache();
      } catch (error) {
        console.error('Cache cleanup error:', error);
      }
    }, 300000); // Every 5 minutes
    
    // Performance monitoring
    setInterval(() => {
      try {
        const metrics = getPerformanceMetrics();
        if (metrics.connectionUtilization > 80) {
          console.warn('⚠️ High connection utilization detected');
        }
      } catch (error) {
        console.error('Performance monitoring error:', error);
      }
    }, 60000); // Every minute
    
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
};

// Start the server
startServer();

export default app;
