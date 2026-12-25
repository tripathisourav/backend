const pinoHttp = require('pino-http');
const { randomUUID } = require('node:crypto');
const { logger } = require('../config/logger');

// pino-http middleware for request/response logging
// Adds req.id (unique request ID) and logs each request
const requestLogger = pinoHttp({
    logger,
    // Custom request ID generation
    genReqId: (req) => req.headers['x-request-id'] || randomUUID(),
    // Custom log level based on status code
    customLogLevel: (res, err) => {
        if (res.statusCode >= 500 || err) return 'error';
        if (res.statusCode >= 400) return 'warn';
        return 'info';
    },
    // Skip logging for health checks
    autoLogging: {
        ignore: (req) => req.path === '/health' || req.path === '/favicon.ico',
    },
    // Serializers for request/response
    serializers: {
        req: (req) => ({
            id: req.id,
            method: req.method,
            url: req.url,
            headers: {
                'user-agent': req.headers['user-agent'],
                referer: req.headers.referer,
            },
        }),
        res: (res) => ({
            statusCode: res.statusCode,
        }),
    },
});

module.exports = { requestLogger };