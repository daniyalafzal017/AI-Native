"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.documentsController = void 0;
const mock_auth_middleware_1 = require("../../shared/middleware/mock-auth.middleware");
const documents_service_1 = require("./documents.service");
exports.documentsController = {
    async list(req, res) {
        const user = (0, mock_auth_middleware_1.getRequestUser)(req);
        const { owned, shared } = await documents_service_1.documentsService.listForUser(user.id);
        res.json({ owned, shared, activeUser: user });
    },
    async getById(req, res) {
        const user = (0, mock_auth_middleware_1.getRequestUser)(req);
        const id = String(req.params.id);
        const document = await documents_service_1.documentsService.getAuthorizedDocument(id, user.id);
        res.json({ document });
    },
    async create(req, res) {
        const user = (0, mock_auth_middleware_1.getRequestUser)(req);
        const document = await documents_service_1.documentsService.createDocument(user.id, req.body);
        res.status(201).json({ document });
    },
    async update(req, res) {
        const user = (0, mock_auth_middleware_1.getRequestUser)(req);
        const id = String(req.params.id);
        const document = await documents_service_1.documentsService.updateDocument(id, user.id, req.body);
        res.json({ document });
    },
    async remove(req, res) {
        const user = (0, mock_auth_middleware_1.getRequestUser)(req);
        const id = String(req.params.id);
        const result = await documents_service_1.documentsService.deleteDocument(id, user.id);
        res.json(result);
    },
};
