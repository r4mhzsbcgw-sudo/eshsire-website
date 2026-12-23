BEGIN;
ALTER TABLE lead_measurement ADD COLUMN IF NOT EXISTS dispatch_state text NOT NULL DEFAULT 'pending' CHECK(dispatch_state IN ('pending','claimed','sent','uncertain'));
ALTER TABLE lead_measurement ADD COLUMN IF NOT EXISTS attempt_id uuid;
ALTER TABLE lead_measurement ADD COLUMN IF NOT EXISTS claimed_at timestamptz;
ALTER TABLE lead_measurement ADD COLUMN IF NOT EXISTS sent_at timestamptz;
ALTER TABLE lead_measurement ADD COLUMN IF NOT EXISTS receipt_ref text;
CREATE INDEX IF NOT EXISTS measurement_dispatch_pending ON lead_measurement(created_at) WHERE dispatch_state='pending';
COMMIT;
