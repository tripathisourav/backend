const express = require('express')
const multer = require('multer')
const jwt = require('jsonwebtoken')
const userModel = require('../models/user.model')
const postModel = require('../models/post.model')

const storage = multer.memoryStorage()
const upload = multer({ storage: storage })

const postRouter = express.Router()
const { identifyUser } = require('../middlewares/post.middleware')
const allPostsController = require('../controllers/post.controller')






postRouter.post('/', identifyUser, upload.single('userImg'), allPostsController.createPost)


postRouter.get('/', identifyUser, allPostsController.getPostController)


postRouter.get('/details/:postid', allPostsController.getPostDetailsController)


postRouter.post('/like/:postid', allPostsController.likePostsController)


postRouter.post('/unlike/:postId', identifyUser, allPostsController.unlikePostController)





module.exports = postRouter;