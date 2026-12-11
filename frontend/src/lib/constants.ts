export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api";

export const ACTIVE_USER_STORAGE_KEY = "ajaia_active_user_id";

export const MAX_IMPORT_FILE_SIZE = 2 * 1024 * 1024; // 2MB
export const ALLOWED_IMPORT_EXTENSIONS = [
  ".txt",
  ".md",
  ".doc",
  ".docx",
] as const;
