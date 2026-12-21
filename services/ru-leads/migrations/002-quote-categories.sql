BEGIN;
ALTER TABLE leads DROP CONSTRAINT IF EXISTS leads_product_check;
ALTER TABLE leads ADD CONSTRAINT leads_product_check CHECK (product IN ('spc','lvt','wall-panels','uv-panels','accessories','mixed-container','oem'));
COMMIT;
