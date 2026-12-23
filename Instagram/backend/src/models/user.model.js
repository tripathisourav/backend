const mongoose = require('mongoose')

const userSchema = mongoose.Schema({
    username:{
        type:String,
        unique: [true, "user already exists with this username"],
        required: [true, "username is required"]
    },
    email:{
        type:String,
        unique: [true, "email already exists"],
        required: [true, "email is required"]
    },
    password:{
        type:String,
        required: [true, "password is required"]
    },
    bio: String,
    profileImage:{
        type: String,
        default: "https://ik.imagekit.io/yotm0kiwn/defaultUser.webp"
    }
})


const userModel = mongoose.model('users', userSchema);

module.exports = userModel