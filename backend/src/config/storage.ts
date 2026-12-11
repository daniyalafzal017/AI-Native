import {
  S3Client,
  PutObjectCommand,
  GetObjectCommand,
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { env } from "./env";

export const STORAGE_BUCKET = env.NEON_STORAGE_BUCKET;

export const s3Client = new S3Client({
  forcePathStyle: true, // Required for Neon Object Storage
  region: env.AWS_REGION,
  endpoint: env.AWS_ENDPOINT_URL_S3,
  credentials: {
    accessKeyId: env.AWS_ACCESS_KEY_ID,
    secretAccessKey: env.AWS_SECRET_ACCESS_KEY,
  },
});

export async function uploadSourceFile(params: {
  key: string;
  body: Buffer;
  contentType: string;
}): Promise<void> {
  await s3Client.send(
    new PutObjectCommand({
      Bucket: STORAGE_BUCKET,
      Key: params.key,
      Body: params.body,
      ContentType: params.contentType,
    }),
  );
}

export async function downloadSourceFile(
  key: string,
): Promise<{ buffer: Buffer; contentType: string }> {
  const res = await s3Client.send(
    new GetObjectCommand({
      Bucket: STORAGE_BUCKET,
      Key: key,
    }),
  );
  const bytes = await res.Body?.transformToByteArray();
  if (!bytes) {
    throw new Error("Empty object body returned from Neon Object Storage");
  }
  return {
    buffer: Buffer.from(bytes),
    contentType: res.ContentType || "application/octet-stream",
  };
}

export async function getSourceFilePresignedUrl(
  key: string,
  fileName?: string | null,
  expiresIn = 3600,
): Promise<string> {
  const safeName = fileName ? fileName.replace(/"/g, "") : undefined;
  return getSignedUrl(
    s3Client,
    new GetObjectCommand({
      Bucket: STORAGE_BUCKET,
      Key: key,
      ...(safeName
        ? { ResponseContentDisposition: `inline; filename="${safeName}"` }
        : {}),
    }),
    { expiresIn },
  );
}
