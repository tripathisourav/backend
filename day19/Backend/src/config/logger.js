const pino = require('pino');

// Logger configuration
const isProduction = process.env.NODE_ENV === 'production';

const logger = pino({
    level: process.env.LOG_LEVEL || (isProduction ? 'info' : 'debug'),
    transport: isProduction
        ? undefined
        : {
              target: 'pino-pretty',
              options: {
                  colorize: true,
                  translateTime: 'HH:MM:ss Z',
                  ignore: 'pid,hostname',
              },
          },
    // Add request ID to all logs
    formatters: {
        level: (label) => {
            return { level: label };
        },
    },
    // Redact sensitive fields
    redact: {
        paths: [
            'req.headers.authorization',
            'req.headers.cookie',
            'req.body.password',
            'req.body.refreshToken',
            'req.validated.body.password',
            '*.password',
            '*.token',
            '*.refreshToken',
        ],
        censor: '[REDACTED]',
    },
});

module.exports = { logger };