const express = require('express');
const multer = require('multer'); // multipart/form-data padhne ke liye (express.json files nahi padh sakta)
const postController = require('../controllers/post.controller');
const { identifyUser } = require('../middlewares/auth.middleware');
const { validate } = require('../middlewares/validate.middleware');
const { postIdParamsSchema, createPostBodySchema, paginationQuerySchema, feedQuerySchema } = require('../validations/post.validation');
const { ApiError } = require('../common/ApiError');

const postRouter = express.Router();

// Section 5 limits: image max 10 MB, sirf image types. Pehle koi limit/type check nahi tha.
const MAX_IMAGE_SIZE_BYTES = 10 * 1024 * 1024;
const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/avif'];

// memoryStorage: file server par save nahi hoti, seedha ImageKit par upload hoti hai
const upload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: MAX_IMAGE_SIZE_BYTES, files: 1, fields: 10 },
    fileFilter: (req, file, cb) => {
        if (!ALLOWED_IMAGE_TYPES.includes(file.mimetype)) {
            return cb(ApiError.badRequest('Only JPEG, PNG, WebP, GIF or AVIF images are allowed', { Img: 'Unsupported image type' }));
        }
        cb(null, true);
    },
});

/*
 * POST /api/post [protected]
 * - req.body = { caption, Img: image-file }
 * - multer pehle body parse karta hai, isliye validate uske baad lagta hai
 */
postRouter.post(
    '/',
    identifyUser,
    upload.single('Img'), // frontend isi field name se file bhejta hai
    validate({ body: createPostBodySchema }),
    postController.createPostController
);

/*
 * GET /api/post [protected]
 * @description Logged in user ki apni posts (cursor paginated)
 */
postRouter.get('/', identifyUser, validate({ query: paginationQuerySchema }), postController.getPostController);

/*
 * GET /api/post/details/:postId [protected]
 * @description Ek post ki details, sirf owner ke liye
 */
postRouter.get('/details/:postId', identifyUser, validate({ params: postIdParamsSchema }), postController.getPostDetailsController);

/**
 * @route POST /api/post/like/:postId
 * @description Post like (idempotent)
 * @access Private
 */
postRouter.post('/like/:postId', identifyUser, validate({ params: postIdParamsSchema }), postController.likePostController);

/**
 * @route POST /api/post/unlike/:postId
 * @description Post unlike (idempotent)
 * @access Private
 */
postRouter.post('/unlike/:postId', identifyUser, validate({ params: postIdParamsSchema }), postController.unlikePostController);

/**
 * @route GET /api/post/feed
 * @description Apni + following ki posts, cursor paginated (max limit 30)
 * @access Private
 */
postRouter.get('/feed', identifyUser, validate({ query: feedQuerySchema }), postController.getFeedController);

module.exports = postRouter;
