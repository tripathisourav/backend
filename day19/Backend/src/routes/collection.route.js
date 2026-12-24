const express = require('express')
const router = express.Router()
const {
    createCollection,
    getCollections,
    getCollectionById,
    addPostToCollection,
    removePostFromCollection,
    deleteCollection,
} = require('../services/collection.service.js')
const { validate } = require('../middlewares/validate.middleware.js')
const { collectionValidation } = require('../validations/collection.validation.js')

// Protected routes - all require authentication
router.post('/', validate(collectionValidation.create), createCollection)
router.get('/', getCollections)
router.get('/:collectionId', getCollectionById)
router.post('/:collectionId/posts', validate(collectionValidation.addPost), addPostToCollection)
router.delete('/:collectionId/posts', validate(collectionValidation.removePost), removePostFromCollection)
router.delete('/:collectionId', deleteCollection)

module.exports = router