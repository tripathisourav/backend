const express = require('express')
const router = express.Router()
const { identifyUser } = require('../middlewares/auth.middleware')
const { validate } = require('../middlewares/validate.middleware')
const {
    createCollection,
    getCollections,
    getCollectionById,
    addPostToCollection,
    removePostFromCollection,
    deleteCollection,
} = require('../services/collection.service.js')
const {
    createCollectionSchema,
    addPostSchema,
    removePostSchema,
    collectionIdParamsSchema,
    collectionsQuerySchema,
} = require('../validations/collection.validation')

// Protected routes - all require authentication
router.post('/', identifyUser, validate({ body: createCollectionSchema }), createCollection)
router.get('/', identifyUser, validate({ query: collectionsQuerySchema }), getCollections)
router.get('/:collectionId', identifyUser, validate({ params: collectionIdParamsSchema }), getCollectionById)
router.post('/:collectionId/posts', identifyUser, validate({ params: collectionIdParamsSchema, body: addPostSchema }), addPostToCollection)
router.delete('/:collectionId/posts', identifyUser, validate({ params: collectionIdParamsSchema, body: removePostSchema }), removePostFromCollection)
router.delete('/:collectionId', identifyUser, validate({ params: collectionIdParamsSchema }), deleteCollection)

module.exports = router