



import ImageKit, { toFile } from '@imagekit/nodejs';
import likeModel from '../models/like.model'

const imagekit = new ImageKit({
    privateKey: process.env.IMAGEKIT_PRIVATE_KEY
})



async function createPost(req, res) {

    const file = await imagekit.files.upload({
        file: await toFile(Buffer.from(req.file.buffer), 'file'),
        fileName: "Test",
        folder: "cohort2-instaClone-posts"
    })

    const post = await postModel.create({
        caption: req.body.caption,
        imgUrl: file.url,
        user: req.user.id
    })

    res.status(201).json({
        message: "Post created successfully.",
        post
    })

}


async function getPostController (req, res) {

    const posts = await postModel.find({
        user: req.user.id
    })

    res.status(200).json({
        message: "Posts fetched successfully.",
        posts
    })
}



const getPostDetailsController =  async (req, res) => {

    const userId = req.user.id
    const postId = req.params.postid

    const post = await postModel.findById(postId)

    if (!post) {
        return res.status(404).json({
            message: "Post not found with the given id"
        })
    }

    if (post.user.toString() !== userId) {
        return res.status(403).json({
            message: "You are not authorized to access this post"
        })
    }

    return res.status(200).json({
        message: "post fetched Successfully",
        post
    })
}



async function likePostsController (req, res) {


    const userId = req.user.id
    const postId = req.params.postid

    const post = await postModel.findById(postId)

    if (!post) {
        return res.status(404).json({
            message: "Post not found with the given id"
        })
    }

    if (post.user.toString() === userId) {
        return res.status(403).json({
            message: "You cannot like your own post"
        })
    }



    const isAlreadyLiked = await likeModel.findOne({ post: postId, user: userId })

    if(isAlreadyLiked){
        return res.status(409).json({
            message: "user already liked this post",
            like: isAlreadyLiked
        })
    }


    const like = await likeModel.create({
        post: postId,
        user: userId
    })

    return res.status(201).json({
        message: "Post liked successfully.",
        like
    })

}



async function unlikePostController (req, res) {

    const userId = req.user.id
    const postId = req.params.postid

    const post = await postModel.findById(postId)

    if (!post) {
        return res.status(404).json({
            message: "Post not found with the given id"
        })
    }

    if (post.user.toString() === userId) {
        return res.status(403).json({
            message: "You cannot unlike your own post"
        })
    }



    const isLiked = await likeModel.findOne({ post: postId, user: userId })

    if(!isLiked){
        return res.status(409).json({
            message: "post can't be unliked as it isn't liked yet",
        })
    }


    await likeModel.findOneAndDelete({
        post: postId,
        user: userId
    })

    return res.status(201).json({
        message: "Post unliked successfully."
    })

}



module.exports = {
    createPost,
    getPostController,
    getPostDetailsController,
    likePostsController,
    unlikePostController
}