const express = require('express');
const multer = require('multer'); // multipart/form-data padhne ke liye (express.json files nahi padh sakta)
const postController = require('../controllers/post.controller');
const { identifyUser } = require('../middlewares/auth.middleware');
const { validate } = require('../middlewares/validate.middleware');
const { postIdParamsSchema, createPostBodySchema, paginationQuerySchema, feedQuerySchema } = require('../validations/post.validation');
const { ApiError } = require('../common/ApiError');
const mediaAuthRouter = require('./media.auth.route');

const postRouter = express.Router();

// Section 5 limits: image max 10 MB, sirf image types. Pehle koi limit/type check nahi tha.
const MAX_MEDIA_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB per media item
const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/avif'];
const ALLOWED_VIDEO_TYPES = ['video/mp4', 'video/quicktime', 'video/webm'];

// memoryStorage: file server par save nahi hoti, seedha ImageKit par upload hoti hai
// 10 files tak support karte hain (spec: 1-10 media items)
const upload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: MAX_MEDIA_SIZE_BYTES, files: 10, fields: 10 },
    fileFilter: (req, file, cb) => {
        const allowedTypes = [...ALLOWED_IMAGE_TYPES, ...ALLOWED_VIDEO_TYPES];
        if (!allowedTypes.includes(file.mimetype)) {
            return cb(ApiError.badRequest('Only JPEG, PNG, WebP, GIF, AVIF images and MP4/MOV/WebM videos are allowed', { Img: 'Unsupported media type' }));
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
 * GET /api/media/auth [protected]
 * @description Get signed ImageKit upload credentials for direct client-to-ImageKit upload
 * @access Private
 * - Returns short-lived credentials: publicKey, signature (HMAC), expire, folder, mimeTypes, maxSize, maxDuration
 * - Private key never exposed to client; signature signed server-side using ImageKit private key
 * - Credentials expire in 10 minutes; rate-limited to 10 requests per 30s per user
 * - Mounted at /api/media/auth via the mediaAuthRouter
 */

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

/*
 * Include media authentication routes for direct client-to-ImageKit upload
 * The mediaAuthRouter defines GET /auth which is mounted at /api/media/auth
 */
postRouter.use('/media', mediaAuthRouter);

/*
 * GET /api/post/feed [protected]
 * @description Apni + following ki posts, cursor paginated (max limit 30)
 * @access Private
 */
postRouter.get('/feed', identifyUser, validate({ query: feedQuerySchema }), postController.getFeedController);

module.exports = postRouter;