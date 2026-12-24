const { z } = require('zod');

// Add user to close friends schema
const addCloseFriendSchema = z.object({
    userId: z.string().trim().regex(/^[0-9a-fA-F]{24}$/, 'Invalid user ID format'),
});

// Remove user from close friends schema
const removeCloseFriendSchema = z.object({
    userId: z.string().trim().regex(/^[0-9a-fA-F]{24}$/, 'Invalid user ID format'),
});

// Get close friends schema (no input needed, just query params optional)
const getCloseFriendsSchema = z.object({
    // No parameters needed for getting close friends list
});

module.exports = {
    addCloseFriendSchema,
    removeCloseFriendSchema,
    getCloseFriendsSchema,
};