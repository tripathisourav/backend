import { Router } from "express";
import {
    forgotPassword,
    getMe,
    login,
    logout,
    register,
    resend,
    resetPassword,
    verifyEmail,
} from "../controllers/auth.controllers.js";
import {
    forgotPasswordValidator,
    loginValidator,
    registerValidator,
    resendEmailValidator,
    resetPasswordValidator,
} from "../validators/auth.validator.js";
import { authUser } from "../middleware/auth.middleware.js";
import {
    forgotPasswordLimiter,
    loginLimiter,
    registerLimiter,
    resendLimiter,
} from "../middleware/rateLimit.middleware.js";

const authRouter = Router();

/** Public auth endpoints */
authRouter.post("/register", registerLimiter, registerValidator, register);
authRouter.post("/login", loginLimiter, loginValidator, login);
authRouter.post("/logout", logout);
authRouter.post("/resend-email", resendLimiter, resendEmailValidator, resend);
authRouter.post("/forgot-password", forgotPasswordLimiter, forgotPasswordValidator, forgotPassword);
authRouter.post("/reset-password", forgotPasswordLimiter, resetPasswordValidator, resetPassword);
authRouter.get("/verify-email", verifyEmail);

/** Private auth endpoints */
authRouter.get("/get-me", authUser, getMe);

export default authRouter;
