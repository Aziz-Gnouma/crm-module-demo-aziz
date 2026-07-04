-- Renomme l'enum de statut en enum partagé (rename lossless : la colonne
-- Opportunity.status conserve ses données via le renommage du type).
ALTER TYPE "OpportunityStatus" RENAME TO "RecordStatus";

-- Ajoute le soft delete aux clients.
ALTER TABLE "Client" ADD COLUMN "status" "RecordStatus" NOT NULL DEFAULT 'ACTIVE';

-- CreateIndex
CREATE INDEX "Client_status_idx" ON "Client"("status");
