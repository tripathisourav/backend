const mongoose = require('mongoose');
const { ApiError } = require('../common/ApiError');

// Cursor = createdAt + _id ka base64url string.
// Isse pagination stable rehti hai: beech me naya post aane par bhi page skip/duplicate nahi hota
// (jo skip/offset pagination me hota hai).

function encodeCursor(doc) {
    const payload = { createdAt: new Date(doc.createdAt).toISOString(), id: String(doc._id) };
    return Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
}

function decodeCursor(cursor) {
    try {
        const parsed = JSON.parse(Buffer.from(cursor, 'base64url').toString('utf8'));
        const createdAt = new Date(parsed?.createdAt);
        const isValidId = typeof parsed?.id === 'string' && mongoose.isValidObjectId(parsed.id);

        if (Number.isNaN(createdAt.getTime()) || !isValidId) {
            throw new Error('Invalid cursor payload');
        }

        return { createdAt, _id: new mongoose.Types.ObjectId(parsed.id) };
    } catch {
        throw ApiError.badRequest('Invalid cursor');
    }
}

module.exports = { encodeCursor, decodeCursor };
