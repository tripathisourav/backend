import crypto from "crypto";
import jwt from "jsonwebtoken";
import userModel from "../models/user.model.js";
import { sendEmail } from "../services/mail.service.js";
import { normalizeEmail } from "../validators/auth.validator.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/ApiError.js";

const AUTH_TOKEN_TTL = "7d";
const EMAIL_TOKEN_TTL = "24h";
const RESET_TOKEN_TTL_MS = 60 * 60 * 1000; // 1 hour
const AUTH_COOKIE_MAX_AGE = 7 * 24 * 60 * 60 * 1000;

const isProduction = () => process.env.NODE_ENV === "production";

export function cookieOptions(maxAge = AUTH_COOKIE_MAX_AGE) {
    return {
        httpOnly: true,
        sameSite: isProduction() ? "none" : "lax",
        secure: isProduction(),
        path: "/",
        maxAge,
    };
}

export function publicUser(user) {
    return {
        id: user._id,
        username: user.username,
        email: user.email,
        verified: user.verified,
    };
}

function signAuthToken(userId) {
    return jwt.sign({ userId }, process.env.JWT_SECRET, { expiresIn: AUTH_TOKEN_TTL });
}

function signEmailToken(email) {
    return jwt.sign(
        { email, purpose: "email-verification" },
        process.env.JWT_SECRET,
        { expiresIn: EMAIL_TOKEN_TTL }
    );
}

function verificationLink(token) {
    return `${process.env.SERVER_URL}/api/auth/verify-email?token=${token}`;
}

function resetLink(token) {
    return `${process.env.CLIENT_URL}/reset-password?token=${token}`;
}

function verificationEmailHtml(username, link) {
    return `
        <p>Hi ${username},</p>
        <p>Welcome to <strong>Oi</strong>. Verify your email address to activate your account:</p>
        <p><a href="${link}">Verify Email</a></p>
        <p>If you did not create this account, you can ignore this email.</p>
        <p>Best regards,<br>The Oi Team</p>
    `;
}

function resetEmailHtml(username, link) {
    return `
        <p>Hi ${username},</p>
        <p>We received a request to reset your Oi password. This link expires in 1 hour:</p>
        <p><a href="${link}">Reset Password</a></p>
        <p>If you did not request this, you can ignore this email.</p>
        <p>Best regards,<br>The Oi Team</p>
    `;
}

async function sendSafely(payload, context) {
    try {
        await sendEmail(payload);
        return true;
    } catch (error) {
        console.error(`Failed to send ${context} email:`, error.message);
        return false;
    }
}

/** POST /api/auth/register */
export const register = asyncHandler(async (req, res) => {
    const { username, password } = req.body;
    const email = normalizeEmail(req.body.email);

    const existing = await userModel.findOne({ $or: [{ email }, { username }] });
    if (existing) {
        throw ApiError.conflict("User with this email or username already exists", "User already exists");
    }

    const user = await userModel.create({ username, email, password });

    const token = signEmailToken(user.email);
    const emailSent = await sendSafely(
        {
            to: email,
            subject: "Verify your Oi account",
            html: verificationEmailHtml(username, verificationLink(token)),
        },
        "verification"
    );

    res.status(201).json({
        success: true,
        message: "User registered successfully",
        emailSent,
        user: publicUser(user),
    });
});

/** POST /api/auth/login */
export const login = asyncHandler(async (req, res) => {
    const { password } = req.body;
    const email = normalizeEmail(req.body.email);

    const user = await userModel.findOne({ email }).select("+password");
    if (!user) {
        throw ApiError.badRequest("User with this email does not exist", "User not found");
    }

    const isPasswordMatch = await user.comparePassword(password);
    if (!isPasswordMatch) {
        throw ApiError.badRequest("Incorrect password", "Incorrect password");
    }

    if (!user.verified) {
        throw ApiError.badRequest(
            "Email not verified. Please verify your email before logging in.",
            "Email not verified"
        );
    }

    res.cookie("token", signAuthToken(user._id), cookieOptions());

    res.status(200).json({
        success: true,
        message: "Login successful",
        user: publicUser(user),
    });
});

/** POST /api/auth/logout */
export const logout = asyncHandler(async (req, res) => {
    res.clearCookie("token", cookieOptions(0));
    res.status(200).json({ success: true, message: "Logged out successfully" });
});

/** GET /api/auth/get-me */
export const getMe = asyncHandler(async (req, res) => {
    const user = await userModel.findById(req.user.userId).select("-password");
    if (!user) throw ApiError.notFound("User not found");

    res.status(200).json({
        success: true,
        message: "User fetched successfully",
        user: publicUser(user),
    });
});

/** GET /api/auth/verify-email?token= */
export const verifyEmail = asyncHandler(async (req, res) => {
    const verificationToken = req.query?.token;
    if (!verificationToken) throw ApiError.badRequest("Verification token is missing", "Token missing");

    let decoded;
    try {
        decoded = jwt.verify(verificationToken, process.env.JWT_SECRET);
    } catch {
        throw ApiError.badRequest("Invalid or expired verification token", "Invalid token");
    }

    if (decoded?.purpose !== "email-verification") {
        throw ApiError.badRequest("Invalid verification token", "Invalid token");
    }

    const user = await userModel.findOne({ email: decoded.email });
    if (!user) throw ApiError.badRequest("Invalid token", "User not found");

    if (user.verified) {
        return res.redirect(`${process.env.CLIENT_URL}/verify-email-success?status=already`);
    }

    user.verified = true;
    await user.save();

    res.cookie("token", signAuthToken(user._id), cookieOptions());

    return res.redirect(`${process.env.CLIENT_URL}/verify-email-success?status=verified`);
});

/** POST /api/auth/resend-email */
export const resend = asyncHandler(async (req, res) => {
    const email = normalizeEmail(req.body?.email);

    const user = await userModel.findOne({ email });
    if (!user) throw ApiError.badRequest("User not found", "User not found");

    if (user.verified) {
        throw ApiError.badRequest("User is already verified", "User is verified already");
    }

    const token = signEmailToken(user.email);
    const emailSent = await sendSafely(
        {
            to: user.email,
            subject: "Verify your Oi account",
            html: verificationEmailHtml(user.username, verificationLink(token)),
        },
        "verification"
    );

    res.status(200).json({
        success: true,
        message: "Verification email resent successfully",
        emailSent,
        user: publicUser(user),
    });
});

/** POST /api/auth/forgot-password */
export const forgotPassword = asyncHandler(async (req, res) => {
    const email = normalizeEmail(req.body?.email);
    const user = await userModel.findOne({ email });

    if (user) {
        const rawToken = crypto.randomBytes(32).toString("hex");
        user.resetPasswordToken = crypto.createHash("sha256").update(rawToken).digest("hex");
        user.resetPasswordExpires = new Date(Date.now() + RESET_TOKEN_TTL_MS);
        await user.save();

        await sendSafely(
            {
                to: user.email,
                subject: "Reset your Oi password",
                html: resetEmailHtml(user.username, resetLink(rawToken)),
            },
            "password reset"
        );
    }

    // Always answer the same way to avoid leaking which emails exist.
    res.status(200).json({
        success: true,
        message: "If an account exists for that email, a reset link has been sent.",
    });
});

/** POST /api/auth/reset-password */
export const resetPassword = asyncHandler(async (req, res) => {
    const { token, password } = req.body;

    const hashedToken = crypto.createHash("sha256").update(String(token)).digest("hex");

    const user = await userModel
        .findOne({
            resetPasswordToken: hashedToken,
            resetPasswordExpires: { $gt: new Date() },
        })
        .select("+resetPasswordToken +resetPasswordExpires +password");

    if (!user) throw ApiError.badRequest("Invalid or expired reset token", "Invalid token");

    user.password = password;
    user.resetPasswordToken = undefined;
    user.resetPasswordExpires = undefined;
    await user.save();

    res.cookie("token", signAuthToken(user._id), cookieOptions());

    res.status(200).json({
        success: true,
        message: "Password reset successfully",
        user: publicUser(user),
    });
});
