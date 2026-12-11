import { Router } from "express";
import { asyncHandler } from "../../shared/utils/async-handler";
import { validateBody } from "../../shared/middleware/validate.middleware";
import { loginSchema, registerSchema } from "./auth.schema";
import { authController } from "./auth.controller";

export const authRouter = Router();

authRouter.get("/", asyncHandler(authController.listUsers));
authRouter.get("/active", asyncHandler(authController.getActive));
authRouter.post(
  "/register",
  validateBody(registerSchema),
  asyncHandler(authController.register),
);
authRouter.post(
  "/login",
  validateBody(loginSchema),
  asyncHandler(authController.login),
);
