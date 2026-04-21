import { PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import crypto from "node:crypto";
import { env } from "../config/env.js";

function isAwsS3Host(hostname: string) {
  return hostname === "s3.amazonaws.com" || hostname.endsWith(".amazonaws.com");
}

function parseAwsRegionFromHost(hostname: string) {
  const match = hostname.match(/^s3[.-]([a-z0-9-]+)\.amazonaws\.com$/);
  return match?.[1];
}

function normalizeS3Endpoint(endpointUrl: string) {
  try {
    const url = new URL(endpointUrl);
    const hostname = url.hostname.toLowerCase();
    if (!isAwsS3Host(hostname)) {
      return {
        endpoint: endpointUrl,
        forcePathStyle: true,
        region: env.S3_REGION
      };
    }

    // If user provides bucket-prefixed AWS endpoint, remove prefix to avoid bucket.bucket.s3... hostnames.
    const bucketPrefix = `${env.S3_BUCKET.toLowerCase()}.`;
    const normalizedHost = hostname.startsWith(bucketPrefix) ? hostname.slice(bucketPrefix.length) : hostname;
    const endpoint = `${url.protocol}//${normalizedHost}${url.port ? `:${url.port}` : ""}`;
    return {
      endpoint,
      forcePathStyle: false,
      region: parseAwsRegionFromHost(normalizedHost) ?? env.S3_REGION
    };
  } catch {
    return {
      endpoint: endpointUrl,
      forcePathStyle: true,
      region: env.S3_REGION
    };
  }
}

function createS3Client(endpoint = env.S3_ENDPOINT) {
  const normalized = normalizeS3Endpoint(endpoint);
  return new S3Client({
    endpoint: normalized.endpoint,
    region: normalized.region,
    credentials: {
      accessKeyId: env.S3_ACCESS_KEY_ID,
      secretAccessKey: env.S3_SECRET_ACCESS_KEY
    },
    forcePathStyle: normalized.forcePathStyle,
    followRegionRedirects: true
  });
}

const s3 = createS3Client();

function getRedirectEndpoint(error: unknown): string | undefined {
  const endpoint = (error as { Endpoint?: unknown })?.Endpoint;
  if (typeof endpoint !== "string" || !endpoint.length) return undefined;
  if (endpoint.startsWith("http://") || endpoint.startsWith("https://")) return endpoint;
  return `https://${endpoint}`;
}

export async function uploadGeneratedImage(buffer: Buffer, contentType = "image/png") {
  const key = `generated/${crypto.randomUUID()}.png`;
  const command = new PutObjectCommand({
    Bucket: env.S3_BUCKET,
    Key: key,
    Body: buffer,
    ContentType: contentType,
    CacheControl: "public, max-age=31536000, immutable"
  });

  try {
    await s3.send(command);
  } catch (error) {
    const code = (error as { Code?: unknown; code?: unknown })?.Code ?? (error as { code?: unknown })?.code;
    if (code !== "PermanentRedirect") throw error;

    const redirectEndpoint = getRedirectEndpoint(error);
    if (!redirectEndpoint) throw error;

    const redirectedClient = createS3Client(redirectEndpoint);
    await redirectedClient.send(command);
  }

  return `${env.S3_PUBLIC_BASE_URL.replace(/\/$/, "")}/${key}`;
}
