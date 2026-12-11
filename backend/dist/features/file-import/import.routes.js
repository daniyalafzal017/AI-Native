"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.importRouter = void 0;
const express_1 = require("express");
const multer_1 = __importDefault(require("multer"));
const async_handler_1 = require("../../shared/utils/async-handler");
const markdown_parser_1 = require("./markdown.parser");
const import_controller_1 = require("./import.controller");
const upload = (0, multer_1.default)({
    storage: multer_1.default.memoryStorage(),
    limits: {
        fileSize: markdown_parser_1.MAX_IMPORT_FILE_SIZE,
    },
});
exports.importRouter = (0, express_1.Router)();
exports.importRouter.post("/import", upload.single("file"), (0, async_handler_1.asyncHandler)(import_controller_1.importController.upload));
exports.importRouter.get("/:id/source-file", (0, async_handler_1.asyncHandler)(import_controller_1.importController.getSourceFile));
exports.importRouter.get("/:id/source-file/content", (0, async_handler_1.asyncHandler)(import_controller_1.importController.streamSourceFile));
exports.importRouter.put("/:id/docx", upload.single("file"), (0, async_handler_1.asyncHandler)(import_controller_1.importController.saveDocx));
