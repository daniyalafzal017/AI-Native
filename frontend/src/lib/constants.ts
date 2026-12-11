export const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_URL ||
  "https://ai-native-production-59dfda85.up.railway.app/api"
).replace(/\/+$/, "");

export const ACTIVE_USER_STORAGE_KEY = "ajaia_active_user_id";

export const MAX_IMPORT_FILE_SIZE = 2 * 1024 * 1024; // 2MB
export const ALLOWED_IMPORT_EXTENSIONS = [
  ".docx",
  ".txt",
  ".md",
] as const;
