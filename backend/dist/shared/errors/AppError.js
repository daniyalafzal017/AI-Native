"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppError = void 0;
class AppError extends Error {
    statusCode;
    details;
    constructor(statusCode, message, details) {
        super(message);
        this.statusCode = statusCode;
        this.details = details;
        Object.setPrototypeOf(this, AppError.prototype);
    }
    static badRequest(message, details) {
        return new AppError(400, message, details);
    }
    static forbidden(message = "Forbidden") {
        return new AppError(403, message);
    }
    static notFound(message = "Resource not found") {
        return new AppError(404, message);
    }
}
exports.AppError = AppError;
