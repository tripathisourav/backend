const hiddenWordModel = require('../models/hiddenWord.model');
const { ApiError } = require('../common/ApiError');
const { asyncHandler } = require('../common/asyncHandler');
const { sendSuccess } = require('../common/response');

/**
 * Add a hidden word for a user (or global word)
 */
const addHiddenWord = asyncHandler(async (req, res) => {
    const { word } = req.validated.body;
    const userId = req.user.id;

    if (!word || word.trim().length === 0) {
        throw ApiError.badRequest('Hidden word cannot be empty');
    }

    // Check if word already exists (user-specific or global)
    const existingWord = await hiddenWordModel.findOne({
        word: word.trim().toLowerCase(),
        ...(userId ? { user: userId } : { user: null, isGlobal: true }),
    });

    if (existingWord) {
        throw ApiError.badRequest('This hidden word already exists');
    }

    // Create the hidden word
    const hiddenWord = await hiddenWordModel.create({
        word: word.trim().toLowerCase(),
        user: userId,
        isGlobal: false,
    });

    await hiddenWord.populate('user', 'username profileImage');

    sendSuccess(res, { hiddenWord }, 201);
});

/**
 * Remove a hidden word
 */
const removeHiddenWord = asyncHandler(async (req, res) => {
    const { wordId } = req.params;
    const userId = req.user.id;

    const hiddenWord = await hiddenWordModel.findById(wordId);
    if (!hiddenWord) {
        throw ApiError.notFound('Hidden word not found');
    }

    // Check ownership: user can remove their own words, anyone can remove global words
    if (hiddenWord.user && hiddenWord.user.toString() !== userId && !hiddenWord.isGlobal) {
        throw ApiError.forbidden('Not authorized to remove this hidden word');
    }

    await hiddenWord.deleteOne({ _id: wordId });

    sendSuccess(res, { message: 'Hidden word removed successfully' });
});

/**
 * Get all hidden words for a user (user-specific + global)
 */
const getHiddenWords = asyncHandler(async (req, res) => {
    const userId = req.user.id;

    // Get user-specific words
    const userWords = await hiddenWordModel.find({ user: userId });

    // Get global words
    const globalWords = await hiddenWordModel.find({ user: null, isGlobal: true });

    // Combine results
    const allWords = [];

    userWords.forEach(w => {
        allWords.push({
            _id: w._id,
            word: w.word,
            isGlobal: w.isGlobal,
            triggerCount: w.triggerCount,
        });
    });

    globalWords.forEach(w => {
        // Only add global words not already in user-specific list
        if (!allWords.some(a => a.word === w.word)) {
            allWords.push({
                _id: w._id,
                word: w.word,
                isGlobal: w.isGlobal,
                triggerCount: w.triggerCount,
            });
        }
    });

    sendSuccess(res, { hiddenWords: allWords });
});

/**
 * Check if content contains hidden words
 */
const checkContent = asyncHandler(async (req, res) => {
    const { content } = req.validated.body;
    const userId = req.user.id;

    if (!content || typeof content !== 'string') {
        return sendSuccess(res, {
            containsHidden: false,
            foundWords: [],
            censoredContent: content,
        });
    }

    const result = await hiddenWordModel.checkContent(content, userId);

    // Censor the content by replacing hidden words with asterisks
    let censoredContent = content;
    result.foundWords.forEach(word => {
        const regex = new RegExp(word, 'gi');
        censoredContent = censoredContent.replace(regex, '*'.repeat(word.length));
    });

    sendSuccess(res, {
        containsHidden: result.containsHidden,
        foundWords: result.foundWords,
        censoredContent,
    });
});

module.exports = {
    addHiddenWord,
    removeHiddenWord,
    getHiddenWords,
    checkContent,
};