"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.env = void 0;
const node_fs_1 = __importDefault(require("node:fs"));
const node_path_1 = __importDefault(require("node:path"));
const dotenv_1 = __importDefault(require("dotenv"));
const zod_1 = require("zod");
const candidateEnvPaths = [
    node_path_1.default.resolve(process.cwd(), ".env"),
    node_path_1.default.resolve(process.cwd(), "../.env"),
    node_path_1.default.resolve(process.cwd(), ".env.local"),
    node_path_1.default.resolve(process.cwd(), "../.env.local"),
];
for (const envPath of candidateEnvPaths) {
    if (node_fs_1.default.existsSync(envPath)) {
        dotenv_1.default.config({ path: envPath, override: false });
    }
}
const envSchema = zod_1.z.object({
    NODE_ENV: zod_1.z
        .enum(["development", "test", "production"])
        .default("development"),
    PORT: zod_1.z.coerce.number().int().positive().default(4000),
    CORS_ORIGIN: zod_1.z.string().default("http://localhost:3000"),
    DATABASE_URL: zod_1.z.string().min(1, "DATABASE_URL is required"),
    DATABASE_URL_UNPOOLED: zod_1.z.string().optional(),
    AWS_ACCESS_KEY_ID: zod_1.z.string().min(1, "AWS_ACCESS_KEY_ID is required"),
    AWS_SECRET_ACCESS_KEY: zod_1.z.string().min(1, "AWS_SECRET_ACCESS_KEY is required"),
    AWS_ENDPOINT_URL_S3: zod_1.z.string().min(1, "AWS_ENDPOINT_URL_S3 is required"),
    AWS_REGION: zod_1.z.string().default("us-east-2"),
    NEON_STORAGE_BUCKET: zod_1.z.string().default("uploads"),
});
exports.env = envSchema.parse(process.env);
