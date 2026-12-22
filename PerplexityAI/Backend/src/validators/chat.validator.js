import { body, param } from "express-validator";
import { validate } from "./auth.validator.js";
import { MODEL_REGISTRY } from "../services/ai/models.js";

const VALID_MODEL_IDS = MODEL_REGISTRY.map((m) => m.id);

export const sendMessageValidator = [
    body("message")
        .isString().withMessage("Message must be a string")
        .trim()
        .notEmpty().withMessage("Message is required")
        .isLength({ max: 8000 }).withMessage("Message is too long"),
    body("model")
        .optional()
        .isString().withMessage("Model must be a string")
        .custom((value) => {
            if (value && !VALID_MODEL_IDS.includes(value)) {
                throw new Error(`Unsupported model. Choose one from GET /api/models`);
            }
            return true;
        }),
    body("chatId")
        .optional()
        .isString().withMessage("chatId must be a string"),
    body("chat")
        .optional()
        .isString().withMessage("chat must be a string"),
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
