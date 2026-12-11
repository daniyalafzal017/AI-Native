import type { UserDTO } from "@/features/auth/types/auth.types";

export interface DocumentCommentDTO {
  id: string;
  documentId: string;
  authorId: string;
  author: UserDTO;
  content: string;
  resolved: boolean;
  createdAt: string;
  updatedAt: string;
}
