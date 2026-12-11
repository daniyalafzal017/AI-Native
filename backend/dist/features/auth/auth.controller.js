"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.authController = void 0;
const mock_auth_middleware_1 = require("../../shared/middleware/mock-auth.middleware");
const auth_service_1 = require("./auth.service");
exports.authController = {
    async listUsers(req, res) {
        const users = await auth_service_1.authService.listUsers();
        const activeUser = (0, mock_auth_middleware_1.getRequestUser)(req);
        res.json({ users, activeUser });
    },
    async getActive(req, res) {
        const activeUser = (0, mock_auth_middleware_1.getRequestUser)(req);
        res.json({ activeUser });
    },
    async register(req, res) {
        const user = await auth_service_1.authService.register(req.body);
        res.status(201).json({ user });
    },
    async login(req, res) {
        const user = await auth_service_1.authService.login(req.body);
        res.json({ user });
    },
};
