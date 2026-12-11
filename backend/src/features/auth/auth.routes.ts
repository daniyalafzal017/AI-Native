import { Router } from "express";
import { asyncHandler } from "../../shared/utils/async-handler";
import { authController } from "./auth.controller";

export const authRouter = Router();

authRouter.get("/", asyncHandler(authController.listUsers));
authRouter.get("/active", asyncHandler(authController.getActive));
