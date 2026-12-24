// Success response ka ek hi shape: { success:true, data, nextCursor? }
// List endpoints me nextCursor top-level par bhejte hain (section 3 ka response shape).

function sendSuccess(res, data = null, statusCode = 200, extra = {}) {
    return res.status(statusCode).json({ success: true, data, ...extra });
}

module.exports = { sendSuccess };
