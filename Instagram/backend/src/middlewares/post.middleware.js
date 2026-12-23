const jwt = require('jsonwebtoken')


const identifyUser = async (req, res, next) => {
    const token = req.cookies.token

    if(!token){
        return res.status(401).json({
            message: 'Token not provided Unauthorized access'
        })
    }

    let decoded = null

    try{
        decoded = jwt.verify(token, process.env.JWT_SECRET)
    } catch(err){
        return res.status(401).json({
            message: "user Unauthorized"
        })
    }

    req.user = decoded
    next()
}

module.exports = identifyUser