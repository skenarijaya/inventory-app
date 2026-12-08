-- Jalankan SETELAH migrasi pertama: npm run db:constraints
-- Aman dijalankan ulang (idempotent).

ALTER TABLE "Item" DROP CONSTRAINT IF EXISTS item_quantity_non_negative;
ALTER TABLE "Item" DROP CONSTRAINT IF EXISTS item_min_stock_non_negative;
ALTER TABLE "Item" DROP CONSTRAINT IF EXISTS item_price_non_negative;

ALTER TABLE "Item"
  ADD CONSTRAINT item_quantity_non_negative  CHECK ("quantity" >= 0),
  ADD CONSTRAINT item_min_stock_non_negative CHECK ("minStock" >= 0),
  ADD CONSTRAINT item_price_non_negative     CHECK ("price" >= 0);

-- AuditLog bersifat append-only
CREATE OR REPLACE FUNCTION forbid_audit_mutation() RETURNS trigger AS $$
BEGIN
  RAISE EXCEPTION 'AuditLog is append-only';
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS audit_no_update_delete ON "AuditLog";
CREATE TRIGGER audit_no_update_delete
BEFORE UPDATE OR DELETE ON "AuditLog"
FOR EACH ROW EXECUTE FUNCTION forbid_audit_mutation();
