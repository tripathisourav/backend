const userModel = require('../models/user.model')

const jwt = require('jsonwebtoken')
const bcrypt = require('bcryptjs')

// async function registerController(req, res) {
//     const { username, profileImage, bio, email, password } = req.body

//     const isUserAlreadyExists = await userModel.findOne({
//         $or: [
//             { email },
//             { username }
//         ]
//     })


//     if (isUserAlreadyExists) {
//         return res.status.json(409)({
//             message: `user already exists with this ${isUserAlreadyExists.email === email ? 'email' : 'username'}`
//         })
//     }

//     const user = userModel.create({
//         username,
//         profileImage,
//         bio,
//         email,
//         password: await bcrypt.hash(password, 10)
//     })

//     const token = jwt.sign(
//         {
//             id: user._id
//         },
//         process.env.JWT_SECRET, { expiresIn: '1d' }
//     )

//     res.cookie('token', token)

//     res.status(200).json({
//         message: "user registered successfully",
//         user: {
//             username: user.username,
//             profileImage: user.profileImage,
//             bio: user.bio,
//             email: user.email
//         }
//     })
// }


async function registerController(req, res) {
    const { username, email, password, profileImage, bio } = req.body;

    const isUserAlreadyExists = await userModel.findOne({
        $or: [
            { email },
            { username }
        ]
    })

    if (isUserAlreadyExists) {
        return res.status(409).json({
            message: `User already exists with this ${isUserAlreadyExists.email == email ? 'email' : 'Username'}`
        })
    }

    const user = await userModel.create({
        username,
        email,
        profileImage,
        bio,
        password: bcrypt.hash(password, 10)
    })


    const token = jwt.sign(
        {
            id: user._id,
        },
        process.env.JWT_SECRET
    )

    res.token('token', token)

    return res.status(201).json({
        message: "User registered successfully",
        user: {
            username: user.username,
            profileImage: user.profileImage,
            bio: user.bio,
            email: user.email
        }
    })

}


async function loginController(req, res) {
    const { username, email, password } = req.body

    const user = await userModel.findOne({
        $or: [
            { email },
            { username }
        ]
    })


    if (!user) {
        return res.status(404).json({
            message: "user not found"
        })
    }

    const isPasswordValid = bcrypt.compare(password, user.password)


    if (!isPasswordValid) {
        return res.status(401).json({
            message: "password invalid"
        })
    }


    const token = jwt.sign(
        {
            id: user._id
        },
        process.env.JWT_SECRET, { expiresIn: '1d' }
    )

    res.cookie('token', token)

    res.status(200).json({
        message: "user loggedIn successfully",
        user: {
            username: user.username,
            profileImage: user.profileImage,
            bio: user.bio,
            email: user.email
        }
    })
}



module.exports = { registerController, loginController };