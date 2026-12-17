ALTER TABLE "Club" ADD COLUMN IF NOT EXISTS "inviteCode" TEXT;
UPDATE "Club" SET "inviteCode" = UPPER(SUBSTRING(MD5(id::text || random()::text) FROM 1 FOR 8)) WHERE "inviteCode" IS NULL;
CREATE UNIQUE INDEX IF NOT EXISTS "Club_inviteCode_key" ON "Club"("inviteCode");
ALTER TABLE "ClubCycle" ADD COLUMN IF NOT EXISTS "evaluationMode" TEXT NOT NULL DEFAULT 'OVERALL';
