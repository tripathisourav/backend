const express = require('express');
const { identifyUser } = require('../middlewares/auth.middleware');
const { validate } = require('../middlewares/validate.middleware');
const { addHiddenWordSchema, removeHiddenWordSchema, getHiddenWordsSchema, checkContentSchema } = require('../validations/hiddenWord.validation');
const { addHiddenWord, removeHiddenWord, getHiddenWords, checkContent } = require('../services/hiddenWord.service');

const hiddenWordRouter = express.Router();

// POST /api/hidden-words - Add a new hidden word
hiddenWordRouter.post(
    '/',
    identifyUser,
    validate({ body: addHiddenWordSchema }),
    addHiddenWord
);

// DELETE /api/hidden-words/:wordId - Remove a hidden word
hiddenWordRouter.delete(
    '/:wordId',
    identifyUser,
    validate({ params: removeHiddenWordSchema }),
    removeHiddenWord
);

// GET /api/hidden-words - Get all hidden words for user
hiddenWordRouter.get(
    '/',
    identifyUser,
    validate({ query: getHiddenWordsSchema }),
    getHiddenWords
);

// POST /api/hidden-words/check - Check if content contains hidden words
hiddenWordRouter.post(
    '/check',
    identifyUser,
    validate({ body: checkContentSchema }),
    checkContent
);

module.exports = hiddenWordRouter;