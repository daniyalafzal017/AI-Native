import type { UserDTO } from "@/features/auth/types/auth.types";

export type ShareRole = "VIEWER" | "COMMENTER" | "EDITOR";
export type DocumentAccessRole = "OWNER" | ShareRole;

export interface DocumentShareDTO {
  id: string;
  documentId: string;
  userId: string;
  role: ShareRole;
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
