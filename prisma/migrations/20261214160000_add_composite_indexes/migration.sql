-- Migration estritamente aditiva: 6 indices compostos para catalogo, variantes, cotacoes e CRM.
-- Sem DROP, sem ALTER destrutivo e sem reescrita de tabela.

CREATE INDEX IF NOT EXISTS "Product_status_updatedAt_idx" ON "Product"("status", "updatedAt");
CREATE INDEX IF NOT EXISTS "ProductVariant_status_priceCents_idx" ON "ProductVariant"("status", "priceCents");
CREATE INDEX IF NOT EXISTS "ProductVariant_status_stockStatus_idx" ON "ProductVariant"("status", "stockStatus");
CREATE INDEX IF NOT EXISTS "Quote_crmLeadId_createdAt_idx" ON "Quote"("crmLeadId", "createdAt");
CREATE INDEX IF NOT EXISTS "CrmLead_storeId_createdAt_idx" ON "CrmLead"("storeId", "createdAt");
CREATE INDEX IF NOT EXISTS "CrmLead_stage_updatedAt_idx" ON "CrmLead"("stage", "updatedAt");
