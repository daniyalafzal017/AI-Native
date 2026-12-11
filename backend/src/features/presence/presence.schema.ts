import { z } from "zod";

export const presenceModeSchema = z.enum([
  "editing",
  "suggesting",
  "viewing",
]);

export const presenceHeartbeatSchema = z.object({
  mode: presenceModeSchema.default("viewing"),
});

export type PresenceMode = z.infer<typeof presenceModeSchema>;
