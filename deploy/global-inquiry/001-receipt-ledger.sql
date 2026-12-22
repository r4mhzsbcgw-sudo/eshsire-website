-- Only opaque HMAC, receipt state, random ID and timestamps. Never store lead body.
CREATE TABLE IF NOT EXISTS global_inquiry_receipts (
  fingerprint text PRIMARY KEY CHECK (fingerprint ~ '^[0-9a-f]{64}$'),
  inquiry_id uuid NOT NULL UNIQUE,
  created_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  state text NOT NULL DEFAULT 'pending' CHECK (state IN ('pending','accepted')),
  lease_token uuid NOT NULL,
  lease_until timestamptz NOT NULL,
  accepted_at timestamptz,
  provider_receipt text
);
CREATE INDEX IF NOT EXISTS global_inquiry_receipts_age ON global_inquiry_receipts(created_at);
