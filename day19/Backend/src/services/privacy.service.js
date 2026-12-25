const blockModel = require('../models/block.model');

async function hasBlockBetween(firstUserId, secondUserId) {
    return Boolean(await blockModel.exists({
        $or: [
            { blocker: firstUserId, blocked: secondUserId },
            { blocker: secondUserId, blocked: firstUserId },
        ],
    }));
}

async function getBlockedUserIds(userId) {
    const blocks = await blockModel.find({
        $or: [{ blocker: userId }, { blocked: userId }],
    }).select('blocker blocked').lean();

    return blocks.map((block) => (
        String(block.blocker) === String(userId) ? block.blocked : block.blocker
    ));
}

module.exports = { hasBlockBetween, getBlockedUserIds };
