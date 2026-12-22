import { body } from "express-validator";
import { validate } from "./auth.validator.js";

export const sendMessageValidator = [
    body("message")
        .isString().withMessage("Message must be a string")
        .trim()
        .notEmpty().withMessage("Message is required")
        .isLength({ max: 8000 }).withMessage("Message is too long"),
    validate,
];

export const renameChatValidator = [
    body("title")
        .isString().withMessage("Title must be a string")
        .trim()
        .notEmpty().withMessage("Title is required")
        .isLength({ min: 1, max: 100 }).withMessage("Title must be between 1 and 100 characters"),
    validate,
];
