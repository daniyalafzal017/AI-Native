"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.sharingController = void 0;
const mock_auth_middleware_1 = require("../../shared/middleware/mock-auth.middleware");
const sharing_schema_1 = require("./sharing.schema");
const sharing_service_1 = require("./sharing.service");
exports.sharingController = {
    async grant(req, res) {
        const user = (0, mock_auth_middleware_1.getRequestUser)(req);
        const id = String(req.params.id);
        const document = await sharing_service_1.sharingService.grantAccess(id, user.id, req.body.userId, req.body.role);
        res.json({ document });
    },
    async updateRole(req, res) {
        const user = (0, mock_auth_middleware_1.getRequestUser)(req);
        const id = String(req.params.id);
        const document = await sharing_service_1.sharingService.updateRole(id, user.id, req.body.userId, req.body.role);
        res.json({ document });
    },
    async revoke(req, res) {
        const user = (0, mock_auth_middleware_1.getRequestUser)(req);
        const id = String(req.params.id);
        const queryUserId = typeof req.query.userId === "string" ? req.query.userId : undefined;
        const { userId } = sharing_schema_1.revokeShareSchema.parse(queryUserId ? { userId: queryUserId } : (req.body ?? {}));
        const document = await sharing_service_1.sharingService.revokeAccess(id, user.id, userId);
        res.json({ document });
    },
};
