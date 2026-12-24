const http = require('http');
const { Server } = require('socket.io');
const jwt = require('jsonwebtoken');
const userModel = require('./models/user.model');

let io;

function initSocket(server) {
    io = new Server(server, {
        cors: {
            origin: process.env.CLIENT_URL || 'http://localhost:5173',
            methods: ['GET', 'POST'],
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
                tokenString = cookies.token;
            }

            if (!tokenString) {
                return next(new Error('Authentication error: No token found in cookie'));
            }

            const decoded = jwt.verify(tokenString, process.env.JWT_SECRET);

            if (!decoded || typeof decoded.id !== 'string') {
                return next(new Error('Authentication error: Invalid token payload'));
            }

            const user = await userModel.findById(decoded.id).select('username isPrivate');

            if (!user) {
                return next(new Error('Authentication error: User not found'));
            }

            socket.user = { id: decoded.id, username: user.username };
            next();
        } catch (error) {
            next(new Error('Authentication error: ' + error.message));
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
                const recipient = await userModel.findById(recipientId);
                if (!recipient) {
                    return callback ? callback({ success: false, message: 'Recipient not found' }) : null;
                }

                // Leave previous DM room with this user if any
                socket.leave(`dm_${userId}_${recipientId}`);
                socket.leave(`dm_${recipientId}_${userId}`);

                // Join new DM rooms
                socket.join(`dm_${userId}_${recipientId}`);
                socket.join(`dm_${recipientId}_${userId}`);

                callback ? callback({ success: true }) : null;
            } catch (error) {
                callback ? callback({ success: false, message: error.message }) : null;
            }
        });

        // Handle typing indicator
        socket.on('typing', ({ recipientId, isTyping }) => {
            socket.to(`dm_${userId}_${recipientId}`).emit('typing', { userId: socket.user.id, isTyping });
        });

        socket.on('stopTyping', ({ recipientId }) => {
            socket.to(`dm_${userId}_${recipientId}`).emit('stopTyping', { userId: socket.user.id });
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