import type { UserDTO } from "@/features/auth/types/auth.types";

export interface DocumentVersionDTO {
  id: string;
  documentId: string;
  versionNumber: number;
  title: string;
  content: string;
  sourceFileKey: string | null;
  summary: string | null;
  createdById: string;
  createdBy: UserDTO;
  createdAt: string;
}
