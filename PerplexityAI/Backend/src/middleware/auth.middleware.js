import jwt from "jsonwebtoken";
import { ApiError } from "../utils/ApiError.js";

export function authUser(req, res, next) {
    const token = req.cookies?.token;

    if (!token) {
        return next(ApiError.unauthorized("Unauthorized. No token provided.", "No token"));
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.user = decoded;
        next();
    } catch (error) {
        next(ApiError.unauthorized("Unauthorized. Invalid token.", "Invalid token"));
    }
}
