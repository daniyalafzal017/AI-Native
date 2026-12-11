import type { UserDTO } from "@/features/auth/types/auth.types";

export interface DocumentShareDTO {
  id: string;
  documentId: string;
  userId: string;
  createdAt: string;
  user: UserDTO;
}

export interface DocumentDTO {
  id: string;
  title: string;
  content: string;
  ownerId: string;
  owner: UserDTO;
  sourceFileKey: string | null;
  sourceFileName: string | null;
  sourceFileSize: number | null;
  shares: DocumentShareDTO[];
  createdAt: string;
  updatedAt: string;
}

export interface DocumentListResponse {
  owned: DocumentDTO[];
  shared: DocumentDTO[];
  activeUser: UserDTO;
}
