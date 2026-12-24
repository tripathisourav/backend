const { z } = require('zod');

// Add hidden word schema
const addHiddenWordSchema = z.object({
    word: z
        .string({ message: 'Hidden word is required' })
        .trim()
        .min(1, 'Hidden word cannot be empty')
        .max(50, 'Hidden word must be at most 50 characters')
        .regex(/^[a-zA-Z0-9가-힣_@#!$%^&*]+$/, 'Hidden word contains invalid characters')
        .transform(val => val.toLowerCase()),
});

// Remove hidden word schema
const removeHiddenWordSchema = z.object({
    wordId: z
        .string({ message: 'Hidden word ID is required' })
        .regex(/^[0-9a-fA-F]{24}$/, 'Invalid word ID format'),
});

// Get hidden words query schema
const getHiddenWordsSchema = z.object({
    onlyGlobal: z
        .boolean({ message: 'onlyGlobal must be a boolean' })
        .optional()
        .default(false),
});

// Check content schema
const checkContentSchema = z.object({
    content: z
        .string({ message: 'Content is required' })
        .trim()
        .min(1, 'Content cannot be empty')
        .max(10000, 'Content must be at most 10000 characters'),
});

module.exports = {
    addHiddenWordSchema,
    removeHiddenWordSchema,
    getHiddenWordsSchema,
    checkContentSchema,
};