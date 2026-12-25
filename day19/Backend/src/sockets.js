const { Server } = require('socket.io');
const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');
const userModel = require('./models/user.model');
const sessionModel = require('./models/session.model');
const { AUTH_COOKIE_NAME } = require('./utils/cookies');
const { checkMessagePermission } = require('./services/message.service');
const { logger } = require('./config/logger');

let io;

function initSocket(server) {
    const allowedOrigins = (process.env.CLIENT_URL || 'http://localhost:5173')
        .split(',')
        .map((origin) => origin.trim());

    io = new Server(server, {
        cors: {
            origin: allowedOrigins,
            methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
            credentials: true,
        },
    });

    io.use(async (socket, next) => {
        try {
            const token = socket.handshake.auth.token || socket.handshake.headers.cookie;

            if (!token) {
                return next(new Error('Authentication error: No token provided'));
            }

            // Extract token from cookie string
            let tokenString = null;
            if (socket.handshake.auth.token) {
                tokenString = token;
            } else if (typeof token === 'string') {
                // Parse cookie string to find token
                const cookies = token.split(';').reduce((acc, cookie) => {
                    const [name, value] = cookie.trim().split('=');
                    acc[name.trim()] = value;
                    return acc;
                }, {});
                tokenString = cookies[AUTH_COOKIE_NAME];
            }

            if (!tokenString) {
                return next(new Error('Authentication error: No token found in cookie'));
            }

            const decoded = jwt.verify(tokenString, process.env.JWT_SECRET);

            if (
                !decoded ||
                typeof decoded.id !== 'string' ||
                typeof decoded.sid !== 'string' ||
                !mongoose.isValidObjectId(decoded.id) ||
                !mongoose.isValidObjectId(decoded.sid)
            ) {
                return next(new Error('Authentication error: Invalid token payload'));
            }

            const activeSession = await sessionModel.exists({
                _id: decoded.sid,
                user: decoded.id,
                expiresAt: { $gt: new Date() },
            });
            if (!activeSession) {
                return next(new Error('Authentication error: Session is no longer active'));
            }

            const user = await userModel.findById(decoded.id).select('username isPrivate');

            if (!user) {
                return next(new Error('Authentication error: User not found'));
            }

            socket.user = { id: decoded.id, username: user.username };
            next();
        } catch (error) {
            logger.warn({ err: error }, 'Socket authentication failed');
            next(new Error('Authentication error'));
        }
    });

    io.on('connection', (socket) => {
        const { id: userId } = socket.user;

        // Join user to their personal room
        socket.join(`user_${userId}`);

        // Join DM rooms based on user's following/follower status
        // This will be handled per-message when sending

        // Handle disconnect
        socket.on('disconnect', () => {
            // Leave rooms on disconnect
            socket.leave(`user_${userId}`);
        });

        // Handle joining a DM conversation room
        socket.on('join_dm', async (recipientId, callback) => {
            try {
                if (
                    typeof recipientId !== 'string' ||
                    !mongoose.isValidObjectId(recipientId) ||
                    recipientId === userId
                ) {
                    return callback?.({ success: false, message: 'Invalid conversation participant' });
                }

                const recipient = await userModel.findById(recipientId);
                if (!recipient) {
                    return callback?.({ success: false, message: 'Recipient not found' });
                }
                if (!(await checkMessagePermission(userId, recipientId))) {
                    return callback?.({ success: false, message: 'You are not allowed to message this user' });
                }

                // Leave previous DM room with this user if any
                socket.leave(`dm_${userId}_${recipientId}`);
                socket.leave(`dm_${recipientId}_${userId}`);

                // Join new DM rooms
                socket.join(`dm_${userId}_${recipientId}`);
                socket.join(`dm_${recipientId}_${userId}`);

                callback?.({ success: true });
            } catch (error) {
                logger.error({ err: error, userId, recipientId }, 'Could not authorize socket conversation');
                callback?.({ success: false, message: 'Could not join this conversation' });
            }
        });

        socket.on('typing', async (payload = {}, callback) => {
        const { recipientId, isTyping } = payload || {};
        try {
            if (
                typeof recipientId !== 'string' ||
                !mongoose.isValidObjectId(recipientId) ||
                recipientId === userId ||
                !(await checkMessagePermission(userId, recipientId))
            ) {
                callback?.({ success: false, message: 'Conversation is not available' });
                return;
            }
            socket.to(`dm_${userId}_${recipientId}`).emit('typing', {
                userId: socket.user.id,
                isTyping: Boolean(isTyping),
            });
            callback?.({ success: true });
        } catch (error) {
            logger.error({ err: error, userId, recipientId }, 'Could not authorize typing event');
            callback?.({ success: false, message: 'Could not verify conversation access' });
        }
        });

        socket.on('stopTyping', async (payload = {}, callback) => {
        const { recipientId } = payload || {};
        try {
            if (
                typeof recipientId !== 'string' ||
                !mongoose.isValidObjectId(recipientId) ||
                recipientId === userId ||
                !(await checkMessagePermission(userId, recipientId))
            ) {
                callback?.({ success: false, message: 'Conversation is not available' });
                return;
            }
            socket.to(`dm_${userId}_${recipientId}`).emit('stopTyping', { userId: socket.user.id });
            callback?.({ success: true });
        } catch (error) {
            logger.error({ err: error, userId, recipientId }, 'Could not authorize stop-typing event');
            callback?.({ success: false, message: 'Could not verify conversation access' });
        }
        });
    });
}

function getIO() {
    if (!io) {
        throw new Error('Socket.io not initialized. Call initSocket() first.');
    }
    return io;
}

module.exports = { initSocket, getIO };