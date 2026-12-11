"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.s3Client = exports.STORAGE_BUCKET = void 0;
exports.uploadSourceFile = uploadSourceFile;
exports.downloadSourceFile = downloadSourceFile;
exports.getSourceFilePresignedUrl = getSourceFilePresignedUrl;
const client_s3_1 = require("@aws-sdk/client-s3");
const s3_request_presigner_1 = require("@aws-sdk/s3-request-presigner");
const env_1 = require("./env");
exports.STORAGE_BUCKET = env_1.env.NEON_STORAGE_BUCKET;
exports.s3Client = new client_s3_1.S3Client({
    forcePathStyle: true, // Required for Neon Object Storage
    region: env_1.env.AWS_REGION,
    endpoint: env_1.env.AWS_ENDPOINT_URL_S3,
    credentials: {
        accessKeyId: env_1.env.AWS_ACCESS_KEY_ID,
        secretAccessKey: env_1.env.AWS_SECRET_ACCESS_KEY,
    },
});
async function uploadSourceFile(params) {
    await exports.s3Client.send(new client_s3_1.PutObjectCommand({
        Bucket: exports.STORAGE_BUCKET,
        Key: params.key,
        Body: params.body,
        ContentType: params.contentType,
    }));
}
async function downloadSourceFile(key) {
    const res = await exports.s3Client.send(new client_s3_1.GetObjectCommand({
        Bucket: exports.STORAGE_BUCKET,
        Key: key,
    }));
    const bytes = await res.Body?.transformToByteArray();
    if (!bytes) {
        throw new Error("Empty object body returned from Neon Object Storage");
    }
    return {
        buffer: Buffer.from(bytes),
        contentType: res.ContentType || "application/octet-stream",
    };
}
async function getSourceFilePresignedUrl(key, fileName, expiresIn = 3600) {
    const safeName = fileName ? fileName.replace(/"/g, "") : undefined;
    return (0, s3_request_presigner_1.getSignedUrl)(exports.s3Client, new client_s3_1.GetObjectCommand({
        Bucket: exports.STORAGE_BUCKET,
        Key: key,
        ...(safeName
            ? { ResponseContentDisposition: `inline; filename="${safeName}"` }
            : {}),
    }), { expiresIn });
}
