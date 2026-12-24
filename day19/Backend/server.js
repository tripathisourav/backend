require('dotenv').config();

const mongoose = require('mongoose');
const app = require('./src/app');
const connectToDB = require('./src/config/database');
const { logger } = require('./src/config/logger');

const PORT = process.env.PORT || 3000;

let server;

// Pehle DB connect karo, phir listen karo - warna requests DB ke bina hi aa jati hain
async function startServer() {
    await connectToDB();

    server = app.listen(PORT, () => {
        logger.info({ port: PORT, env: process.env.NODE_ENV }, `Server running on port ${PORT}`);
    });

    // Graceful shutdown handlers
    const shutdown = async (signal) => {
        logger.info({ signal }, 'Shutdown signal received');

        // Stop accepting new connections
        server.close(async () => {
            logger.info('HTTP server closed');

            try {
                // Close database connection
                await mongoose.connection.close(false);
                logger.info('Database connection closed');
                process.exit(0);
            } catch (err) {
                logger.error({ err }, 'Error during shutdown');
                process.exit(1);
            }
        });

        // Force close after 10 seconds
        setTimeout(() => {
            logger.error('Forced shutdown after timeout');
            process.exit(1);
        }, 10000);
    };

    process.on('SIGTERM', () => shutdown('SIGTERM'));
    process.on('SIGINT', () => shutdown('SIGINT'));

    // Handle unhandled promise rejections
    process.on('unhandledRejection', (reason, promise) => {
        logger.error({ reason, promise }, 'Unhandled Rejection');
    });

    // Handle uncaught exceptions
    process.on('uncaughtException', (err) => {
        logger.error({ err }, 'Uncaught Exception');
        process.exit(1);
    });
}

startServer().catch((err) => {
    logger.error({ err }, 'Failed to start server');
    process.exit(1);
});