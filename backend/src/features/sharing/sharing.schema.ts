import { z } from "zod";

export const shareDocumentSchema = z.object({
  userId: z.string().min(1, "userId is required"),
});

export type ShareDocumentInput = z.infer<typeof shareDocumentSchema>;
