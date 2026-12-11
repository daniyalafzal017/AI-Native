"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.app = void 0;
exports.createApp = createApp;
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const env_1 = require("./config/env");
const mock_auth_middleware_1 = require("./shared/middleware/mock-auth.middleware");
const error_handler_1 = require("./shared/middleware/error-handler");
const auth_routes_1 = require("./features/auth/auth.routes");
const documents_routes_1 = require("./features/documents/documents.routes");
const import_routes_1 = require("./features/file-import/import.routes");
const sharing_routes_1 = require("./features/sharing/sharing.routes");
const comments_routes_1 = require("./features/comments/comments.routes");
const versions_routes_1 = require("./features/versions/versions.routes");
const presence_routes_1 = require("./features/presence/presence.routes");
function createApp() {
    const app = (0, express_1.default)();
    const allowedOrigins = env_1.env.CORS_ORIGIN.split(",").map((o) => o.trim());
    const allowAllOrigins = allowedOrigins.includes("*");
    app.use((0, cors_1.default)({
        origin(origin, callback) {
            if (!origin || allowAllOrigins || allowedOrigins.includes(origin)) {
                callback(null, true);
                return;
            }
            callback(null, false);
        },
        credentials: true,
        methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
        allowedHeaders: ["Content-Type", "Authorization", "x-user-id"],
    }));
    app.use(express_1.default.json({ limit: "2mb" }));
    app.get("/", (_req, res) => {
        res.json({ ok: true, service: "ajaia-backend" });
    });
    app.get("/api/health", (_req, res) => {
        res.json({ ok: true });
    });
    app.use("/api", mock_auth_middleware_1.mockAuthMiddleware);
    app.use("/api/users", auth_routes_1.authRouter);
    app.use("/api/documents", import_routes_1.importRouter);
    app.use("/api/documents", documents_routes_1.documentsRouter);
    app.use("/api/documents", sharing_routes_1.sharingRouter);
    app.use("/api/documents", comments_routes_1.commentsRouter);
    app.use("/api/documents", versions_routes_1.versionsRouter);
    app.use("/api/documents", presence_routes_1.presenceRouter);
    app.use(error_handler_1.errorHandler);
    return app;
}
exports.app = createApp();
