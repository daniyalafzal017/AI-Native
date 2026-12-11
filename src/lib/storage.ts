import {
  S3Client,
  PutObjectCommand,
  GetObjectCommand,
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

export const STORAGE_BUCKET = process.env.NEON_STORAGE_BUCKET || "uploads";

let s3Client: S3Client | null = null;

export function getS3Client(): S3Client {
  if (!s3Client) {
    s3Client = new S3Client({
      forcePathStyle: true, // Required for Neon Object Storage
      region: process.env.AWS_REGION || "us-east-2",
      endpoint: process.env.AWS_ENDPOINT_URL_S3,
    });
  }
  return s3Client;
}

export async function uploadSourceFile(params: {
  key: string;
  body: Buffer;
  contentType: string;
}): Promise<void> {
  const client = getS3Client();
  await client.send(
    new PutObjectCommand({
      Bucket: STORAGE_BUCKET,
      Key: params.key,
      Body: params.body,
      ContentType: params.contentType,
    }),
  );
}

export async function getSourceFilePresignedUrl(
  key: string,
  fileName?: string | null,
  expiresIn = 3600,
): Promise<string> {
  const client = getS3Client();
  const safeName = fileName ? fileName.replace(/"/g, "") : undefined;
  return getSignedUrl(
    client,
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
