-- AlterTable
ALTER TABLE "Session" ADD COLUMN "tokenLookup" VARCHAR(64);

-- CreateIndex
CREATE UNIQUE INDEX "Session_tokenLookup_key" ON "Session"("tokenLookup");

-- CreateTable
CREATE TABLE "AdminHandoff" (
    "id" TEXT NOT NULL,
    "jti" VARCHAR(64) NOT NULL,
    "codeHash" VARCHAR(64) NOT NULL,
    "sessionId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "consumedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AdminHandoff_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "AdminHandoff_jti_key" ON "AdminHandoff"("jti");

-- CreateIndex
CREATE INDEX "AdminHandoff_expiresAt_idx" ON "AdminHandoff"("expiresAt");

-- CreateIndex
CREATE INDEX "AdminHandoff_userId_createdAt_idx" ON "AdminHandoff"("userId", "createdAt");

-- AddForeignKey
ALTER TABLE "AdminHandoff" ADD CONSTRAINT "AdminHandoff_sessionId_fkey" FOREIGN KEY ("sessionId") REFERENCES "Session"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AdminHandoff" ADD CONSTRAINT "AdminHandoff_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
