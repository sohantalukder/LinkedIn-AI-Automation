CREATE TABLE IF NOT EXISTS "TrainingData" (
  "id" TEXT NOT NULL,
  "userId" TEXT NOT NULL,
  "filename" TEXT NOT NULL,
  "mimeType" TEXT,
  "sizeBytes" INTEGER NOT NULL,
  "contentText" TEXT NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,

  CONSTRAINT "TrainingData_pkey" PRIMARY KEY ("id")
);

CREATE INDEX IF NOT EXISTS "TrainingData_userId_createdAt_idx" ON "TrainingData"("userId", "createdAt");

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_constraint
    WHERE conname = 'TrainingData_userId_fkey'
  ) THEN
    ALTER TABLE "TrainingData"
      ADD CONSTRAINT "TrainingData_userId_fkey"
      FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
  END IF;
END $$;
