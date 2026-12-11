"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.authRouter = void 0;
const express_1 = require("express");
const async_handler_1 = require("../../shared/utils/async-handler");
const auth_controller_1 = require("./auth.controller");
exports.authRouter = (0, express_1.Router)();
exports.authRouter.get("/", (0, async_handler_1.asyncHandler)(auth_controller_1.authController.listUsers));
exports.authRouter.get("/active", (0, async_handler_1.asyncHandler)(auth_controller_1.authController.getActive));
