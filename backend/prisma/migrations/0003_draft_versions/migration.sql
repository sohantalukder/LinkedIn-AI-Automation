CREATE TABLE IF NOT EXISTS "DraftVersion" (
  "id" TEXT NOT NULL,
  "draftId" TEXT NOT NULL,
  "label" TEXT NOT NULL,
  "content" TEXT,
  "hashtags" TEXT,
  "cta" TEXT,
  "imagePrompt" TEXT,
  "imageUrl" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

  CONSTRAINT "DraftVersion_pkey" PRIMARY KEY ("id")
);

CREATE INDEX IF NOT EXISTS "DraftVersion_draftId_createdAt_idx" ON "DraftVersion"("draftId", "createdAt");

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_constraint
    WHERE conname = 'DraftVersion_draftId_fkey'
  ) THEN
    ALTER TABLE "DraftVersion"
      ADD CONSTRAINT "DraftVersion_draftId_fkey"
      FOREIGN KEY ("draftId") REFERENCES "Draft"("id") ON DELETE CASCADE ON UPDATE CASCADE;
  END IF;
END $$;
