const express = require('express');
const cookieParser = require('cookie-parser');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');

const { notFoundHandler, errorHandler } = require('./middlewares/error.middleware');
const { requestLogger } = require('./middlewares/requestLogger.middleware');

const app = express();

// Trust proxy for correct IP behind reverse proxy (nginx, Vercel, etc.)
app.set('trust proxy', 1);

// Security headers with Helmet
app.use(helmet({
    // Content Security Policy - adjust for your frontend domain
    contentSecurityPolicy: false, // We'll configure CSP properly in production
    crossOriginEmbedderPolicy: false,
    // HSTS - enable in production
    hsts: process.env.NODE_ENV === 'production' ? {
        maxAge: 31536000,
        includeSubDomains: true,
        preload: true,
    } : false,
}));

// Request logging (must be early to catch all requests)
app.use(requestLogger);

// Body parsing with size limits
app.use(express.json({ limit: '100kb' }));
app.use(express.urlencoded({ extended: true, limit: '100kb' }));

// Cookie parsing
app.use(cookieParser());

// CORS configuration
const allowedOrigins = (process.env.CLIENT_URL || 'http://localhost:5173').split(',').map(o => o.trim());
app.use(cors({
    origin: (origin, callback) => {
        // Allow requests with no origin (mobile apps, curl, etc.)
        if (!origin) return callback(null, true);
        if (allowedOrigins.includes(origin)) return callback(null, true);
        return callback(new Error('Not allowed by CORS'));
    },
    credentials: true, // Allow cookies
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Request-ID'],
}));

// Global rate limiter (applies to all routes)
const globalLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 300, // 300 requests per window
    message: { success: false, error: { code: 'RATE_LIMITED', message: 'Too many requests, please try again later' } },
    standardHeaders: true,
    legacyHeaders: false,
    // Skip successful health checks
    skip: (req, res) => req.path === '/health' && res.statusCode === 200,
});
app.use(globalLimiter);

// Stricter rate limiter for auth routes
const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 20, // 20 auth attempts per window
    message: { success: false, error: { code: 'RATE_LIMITED', message: 'Too many login attempts, please try again later' } },
    standardHeaders: true,
    legacyHeaders: false,
});

// Routes
const authRouter = require('./routes/auth.route');
const postRouter = require('./routes/post.route');
const userRouter = require('./routes/follow.route');
const profileRouter = require('./routes/profile.route');
const commentRouter = require('./routes/comment.route');
const collectionRouter = require('./routes/collection.route');
const reelRouter = require('./routes/reel.route');
const storyRouter = require('./routes/story.route');
const searchRouter = require('./routes/search.route');
const notificationRouter = require('./routes/notification.route');
const messageRouter = require('./routes/message.route');
const hiddenWordRouter = require('./routes/hiddenWord.route');

app.use('/api/auth', authLimiter, authRouter);
app.use('/api/post', postRouter);
app.use('/api/users', userRouter);
app.use('/api/profile', profileRouter);
app.use('/api/comments', commentRouter);
app.use('/api/collections', collectionRouter);
app.use('/api/reels', reelRouter);
app.use('/api/stories', storyRouter);
app.use('/api/notifications', notificationRouter);
app.use('/api/messages', messageRouter);
app.use('/api/search', searchRouter);
app.use('/api/hidden-words', hiddenWordRouter);

// Keep the legacy API available while exposing the versioned contract used by clients.
app.use('/api/v1/auth', authLimiter, authRouter);
app.use('/api/v1/post', postRouter);
app.use('/api/v1/users', userRouter);
app.use('/api/v1/profile', profileRouter);
app.use('/api/v1/comments', commentRouter);
app.use('/api/v1/collections', collectionRouter);
app.use('/api/v1/reels', reelRouter);
app.use('/api/v1/stories', storyRouter);
app.use('/api/v1/notifications', notificationRouter);
app.use('/api/v1/messages', messageRouter);
app.use('/api/v1/search', searchRouter);
app.use('/api/v1/hidden-words', hiddenWordRouter);

// Health check endpoint (no rate limit, no auth)
app.get('/health', (_req, res) => {
    res.json({
        success: true,
        data: {
            status: 'ok',
            timestamp: new Date().toISOString(),
            uptime: process.uptime(),
            environment: process.env.NODE_ENV || 'development',
        },
    });
});

// Unknown route -> 404 envelope
app.use(notFoundHandler);

// Central error handler (must be last, 4 args)
app.use(errorHandler);

module.exports = app;