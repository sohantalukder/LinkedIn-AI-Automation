import { randomUUID } from "node:crypto";
import { prisma } from "../config/db.js";
import type { UploadTrainingDataInput } from "../validators/generation.validator.js";

const MAX_CONTEXT_CHARS = 8000;
const MAX_ITEM_CHARS = 2400;

type TrainingDataRow = {
  id: string;
  userId: string;
  filename: string;
  mimeType: string | null;
  sizeBytes: number;
  contentText: string;
  createdAt: Date;
  updatedAt: Date;
};

function sanitizeContent(value: string) {
  return value.replace(/\s+/g, " ").trim().slice(0, 120_000);
}

function toPublicTrainingData(row: TrainingDataRow) {
  return {
    id: row.id,
    filename: row.filename,
    mimeType: row.mimeType,
    sizeBytes: row.sizeBytes,
    hasText: row.contentText.trim().length > 0,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt
  };
}

export async function listTrainingData(userId: string) {
  const rows = await prisma.$queryRaw<TrainingDataRow[]>`
    SELECT id, "userId", filename, "mimeType", "sizeBytes", "contentText", "createdAt", "updatedAt"
    FROM "TrainingData"
    WHERE "userId" = ${userId}
    ORDER BY "createdAt" DESC
  `;

  return rows.map(toPublicTrainingData);
}

export async function createTrainingData(userId: string, input: UploadTrainingDataInput) {
  const rows = await prisma.$queryRaw<TrainingDataRow[]>`
    INSERT INTO "TrainingData" (id, "userId", filename, "mimeType", "sizeBytes", "contentText", "updatedAt")
    VALUES (
      ${randomUUID()},
      ${userId},
      ${input.filename.trim()},
      ${input.mimeType?.trim() || null},
      ${input.sizeBytes},
      ${sanitizeContent(input.contentText)},
      CURRENT_TIMESTAMP
    )
    RETURNING id, "userId", filename, "mimeType", "sizeBytes", "contentText", "createdAt", "updatedAt"
  `;

  return toPublicTrainingData(rows[0]);
}

export async function deleteTrainingData(userId: string, id: string) {
  await prisma.$executeRaw`
    DELETE FROM "TrainingData"
    WHERE id = ${id} AND "userId" = ${userId}
  `;

  return { deleted: true };
}

export async function buildTrainingContext(userId: string) {
  const rows = await prisma.$queryRaw<Array<Pick<TrainingDataRow, "filename" | "contentText">>>`
    SELECT filename, "contentText"
    FROM "TrainingData"
    WHERE "userId" = ${userId}
    ORDER BY "createdAt" DESC
    LIMIT 8
  `;

  const context = rows
    .map((row) => {
      const excerpt = row.contentText.trim().slice(0, MAX_ITEM_CHARS);
      return excerpt ? `File: ${row.filename}\nExcerpt: ${excerpt}` : `File: ${row.filename}\nExcerpt: No extractable text was provided.`;
    })
    .join("\n\n");

  return context.slice(0, MAX_CONTEXT_CHARS);
}

export function buildTrainingContextFromInputs(inputs: UploadTrainingDataInput[]) {
  const context = inputs
    .map((input) => {
      const excerpt = sanitizeContent(input.contentText).slice(0, MAX_ITEM_CHARS);
      return excerpt ? `File: ${input.filename}\nExcerpt: ${excerpt}` : `File: ${input.filename}\nExcerpt: No extractable text was provided.`;
    })
    .join("\n\n");

  return context.slice(0, MAX_CONTEXT_CHARS);
}
