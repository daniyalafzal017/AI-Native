import { z } from "zod";

export const shareRoleSchema = z.enum(["VIEWER", "COMMENTER", "EDITOR"]);

export const shareDocumentSchema = z.object({
  userId: z.string().min(1, "userId is required"),
  role: shareRoleSchema.default("EDITOR"),
});

export const updateShareRoleSchema = z.object({
  userId: z.string().min(1, "userId is required"),
  role: shareRoleSchema,
});

export const revokeShareSchema = z.object({
  userId: z.string().min(1, "userId is required"),
});

export type ShareRoleValue = z.infer<typeof shareRoleSchema>;
export type ShareDocumentInput = z.infer<typeof shareDocumentSchema>;
export type UpdateShareRoleInput = z.infer<typeof updateShareRoleSchema>;
