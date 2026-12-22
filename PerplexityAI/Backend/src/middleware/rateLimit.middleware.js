import rateLimit, { ipKeyGenerator } from "express-rate-limit";

const tooManyRequests = (message) => (req, res) => {
    res.status(429).json({
        success: false,
        message,
        err: "Too many requests",
    });
};

const baseOptions = {
    windowMs: 15 * 60 * 1000,
    standardHeaders: true,
    legacyHeaders: false,
};

export const resendLimiter = rateLimit({
    ...baseOptions,
    limit: 5,
    handler: tooManyRequests("Too many resend requests. Try again after 15 minutes."),
});

export const forgotPasswordLimiter = rateLimit({
    ...baseOptions,
    limit: 5,
    handler: tooManyRequests("Too many password reset requests. Try again after 15 minutes."),
});

export const loginLimiter = rateLimit({
    ...baseOptions,
    limit: 10,
    handler: tooManyRequests("Too many login attempts. Try again after 15 minutes."),
});

export const registerLimiter = rateLimit({
    ...baseOptions,
    limit: 5,
    handler: tooManyRequests("Too many accounts created from this IP. Try again after 15 minutes."),
});

export const messageLimiter = rateLimit({
    windowMs: 60 * 1000,
    limit: 30,
    standardHeaders: true,
    legacyHeaders: false,
    keyGenerator: (req) => req.user?.userId || ipKeyGenerator(req.ip),
    handler: tooManyRequests("You're sending messages too fast. Slow down a little."),
});
