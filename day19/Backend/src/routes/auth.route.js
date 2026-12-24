const express = require('express');
const authController = require('../controllers/auth.controller');
const { identifyUser } = require('../middlewares/auth.middleware');
const { validate } = require('../middlewares/validate.middleware');
const { registerSchema, loginSchema } = require('../validations/auth.validation');

const authRouter = express.Router();

/**
 * @route POST /api/auth/register
 * @description Naya user banao, cookie me JWT set karo
 * @access Public
 */
authRouter.post('/register', validate({ body: registerSchema }), authController.registerController);

/**
 * @route POST /api/auth/login
 * @description email ya username + password se login
 * @access Public
 */
authRouter.post('/login', validate({ body: loginSchema }), authController.loginController);

/**
 * @route GET /api/auth/get-me
 * @description Frontend refresh par session restore karne ke liye current user ka data
 * @access Private
 */
authRouter.get('/get-me', identifyUser, authController.getMeController);

/**
 * @route POST /api/auth/refresh
 * @description Rotating refresh token se naya access + refresh token banao
 * @access Public (uses refresh token cookie)
 */
authRouter.post('/refresh', authController.refreshController);

/**
 * @route POST /api/auth/logout
 * @description Current session delete karo
 * @access Private
 */
authRouter.post('/logout', identifyUser, authController.logoutController);

/**
 * @route POST /api/auth/logout-all
 * @description Saare sessions delete karo (sab devices se logout)
 * @access Private
 */
authRouter.post('/logout-all', identifyUser, authController.logoutAllController);

module.exports = authRouter;