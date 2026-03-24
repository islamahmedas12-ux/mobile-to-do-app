import { app } from './app';
import { config } from './config/config';
import { logger } from './utils/logger';
import { databaseService } from './services/database.service';

// Handle uncaught exceptions
process.on('uncaughtException', (err: Error) => {
  logger.error('UNCAUGHT EXCEPTION! 💥 Shutting down...', err);
  process.exit(1);
});

// Handle unhandled promise rejections
process.on('unhandledRejection', (err: Error) => {
  logger.error('UNHANDLED REJECTION! 💥 Shutting down...', err);
  server.close(() => {
    process.exit(1);
  });
});

// Graceful shutdown
process.on('SIGTERM', () => {
  logger.info('👋 SIGTERM RECEIVED. Shutting down gracefully');
  server.close(() => {
    logger.info('💥 Process terminated!');
  });
});

process.on('SIGINT', () => {
  logger.info('👋 SIGINT RECEIVED. Shutting down gracefully');
  server.close(async () => {
    await databaseService.disconnect();
    logger.info('💥 Process terminated!');
    process.exit(0);
  });
});

// Start the server
async function startServer() {
  try {
    // Connect to database
    await databaseService.connect();
    logger.info('Database connected successfully');

    // Start the HTTP server
    const server = app.listen(config.port, () => {
      logger.info(`
🚀 Server running in ${config.env} mode
📡 Listening on port ${config.port}
🏠 API Base URL: http://localhost:${config.port}${config.apiPrefix}
📊 Health Check: http://localhost:${config.port}${config.apiPrefix}/health
      `);
    });

    // Set server timeout
    server.timeout = 120000; // 2 minutes

    return server;
  } catch (error) {
    logger.error('❌ Failed to start server:', error);
    process.exit(1);
  }
}

const server = startServer();

export { server };