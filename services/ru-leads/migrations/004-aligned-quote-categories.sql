BEGIN;
ALTER TABLE leads DROP CONSTRAINT IF EXISTS leads_product_check;
ALTER TABLE leads ADD CONSTRAINT leads_product_check CHECK (product IN ('spc','lvt','wall-panels','wpc-wall-panels','bamboo-wood-fiber-wall-panels','carbon-crystal-wall-panels','pvc-ceiling','uv-panels','accessories','mixed-container','oem'));
COMMIT;
