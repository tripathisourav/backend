const pinoHttp = require('pino-http');
const { logger } = require('../config/logger');

// pino-http middleware for request/response logging
// Adds req.id (unique request ID) and logs each request
const requestLogger = pinoHttp({
    logger,
    // Custom request ID generation
    genReqId: (req) => req.headers['x-request-id'] || crypto.randomUUID(),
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
            query: req.query,
            params: req.params,
            // Don't log body for multipart (files) or large bodies
            body: req.is('multipart/form-data') ? undefined : req.body,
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