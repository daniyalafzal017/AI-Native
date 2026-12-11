export type {
  DocumentShareDTO,
  ShareRole,
  DocumentAccessRole,
} from "@/features/documents/types/document.types";

export interface ShareMutationPayload {
  userId: string;
  role: "VIEWER" | "COMMENTER" | "EDITOR";
}
