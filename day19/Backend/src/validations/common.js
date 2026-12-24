const { z } = require('zod');

// MongoDB ObjectId ka 24 hex characters wala format.
// String check zaroori hai warna {$ne: null} jaise raw objects query me ghus sakte hain.
const objectIdSchema = z
    .string({ message: 'Invalid id' })
    .trim()
    .regex(/^[0-9a-fA-F]{24}$/, 'Invalid id');

module.exports = { objectIdSchema };
