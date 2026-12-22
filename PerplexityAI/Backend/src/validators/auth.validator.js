import { body, validationResult } from "express-validator";

export function normalizeEmail(value) {
    if (typeof value !== "string") return value;
    return value.trim().toLowerCase();
}

export function validate(req, res, next) {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        const details = errors.array();
        return res.status(400).json({
            success: false,
            message: details[0]?.msg || "Validation failed",
            err: "ValidationError",
            errors: details,
        });
    }
    next();
}

const emailField = () =>
    body("email")
        .trim()
        .customSanitizer(normalizeEmail)
        .notEmpty().withMessage("Email is required")
        .isEmail().withMessage("Please provide a valid email");

const passwordField = (label = "Password") =>
    body("password")
        .notEmpty().withMessage(`${label} is required`)
        .isLength({ min: 6 }).withMessage(`${label} must be at least 6 characters`);

export const registerValidator = [
    body("username")
        .trim()
        .notEmpty().withMessage("Username is required")
        .isLength({ min: 3, max: 30 }).withMessage("Username must be between 3 and 30 characters")
        .matches(/^[a-zA-Z0-9_]+$/).withMessage("Username can only contain letters, numbers, and underscores"),

    emailField(),
    passwordField(),
    validate,
];

export const loginValidator = [
    emailField(),
    passwordField(),
    validate,
];

export const resendEmailValidator = [
    emailField(),
    validate,
];

export const forgotPasswordValidator = [
    emailField(),
    validate,
];

export const resetPasswordValidator = [
    body("token").trim().notEmpty().withMessage("Reset token is required"),
    passwordField(),
    validate,
];
