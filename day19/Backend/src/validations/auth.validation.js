const { z } = require('zod');

// Username hamesha lowercase + trimmed store hota hai (model me bhi wahi setter hai).
const usernameSchema = z
    .string({ message: 'Username is required' })
    .toLowerCase()
    .trim()
    .min(3, 'Username must be at least 3 characters')
    .max(30, 'Username must be at most 30 characters')
    .regex(/^[a-z0-9._]+$/, 'Use only letters, numbers, dots and underscores');

// Pehle trim/lowercase, phir email format check (zod v4 me transforms order me chalte hain).
const emailSchema = z
    .string({ message: 'Email is required' })
    .trim()
    .toLowerCase()
    .pipe(z.email('Enter a valid email address'));

// Login me email ya username dono chalte hain, isliye ek hi field hai.
const identifierSchema = z
    .string({ message: 'Email or username is required' })
    .trim()
    .min(1, 'Email or username is required')
    .max(254, 'Email or username is too long');

const registerSchema = z.object({
    username: usernameSchema,
    email: emailSchema,
    password: z
        .string({ message: 'Password is required' })
        .min(8, 'Password must be at least 8 characters')
        .max(72, 'Password must be at most 72 characters'),
    bio: z.string().trim().max(150, 'Bio must be at most 150 characters').optional(),
});

// identifier naya field hai; username/email purane clients ke liye accept karte hain.
// Password par min(8) nahi lagaya taki pehle banaye accounts lock na ho jayein.
const loginSchema = z
    .object({
        identifier: identifierSchema.optional(),
        username: identifierSchema.optional(),
        email: identifierSchema.optional(),
        password: z
            .string({ message: 'Password is required' })
            .min(1, 'Password is required')
            .max(72, 'Password is too long'),
    })
    .refine((data) => Boolean(data.identifier || data.username || data.email), {
        message: 'Email or username is required',
        path: ['identifier'],
    });

module.exports = { registerSchema, loginSchema };
