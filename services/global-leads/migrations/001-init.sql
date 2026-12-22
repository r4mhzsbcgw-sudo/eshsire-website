BEGIN;
CREATE TABLE IF NOT EXISTS global_leads (
  id uuid PRIMARY KEY,
  created_at timestamptz NOT NULL DEFAULT now(),
  payload jsonb NOT NULL,
  test boolean NOT NULL
);
CREATE TABLE IF NOT EXISTS global_lead_fingerprints (
  fingerprint text PRIMARY KEY,
  lead_id uuid REFERENCES global_leads(id),
  expires_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS global_lead_keys (
  submission_key uuid PRIMARY KEY,
  fingerprint text NOT NULL,
  lead_id uuid REFERENCES global_leads(id)
);
CREATE TABLE IF NOT EXISTS global_lead_outbox (
  lead_id uuid NOT NULL REFERENCES global_leads(id) ON DELETE CASCADE,
  channel text NOT NULL CHECK(channel IN ('admin-email','customer-email','webhook')),
  status text NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','leased','sent','review')),
  attempts integer NOT NULL DEFAULT 0,
  first_attempt_at timestamptz,
  next_attempt_at timestamptz NOT NULL DEFAULT now(),
  lease_id uuid,
  lease_until timestamptz,
  provider_receipt text,
  PRIMARY KEY(lead_id,channel)
);
CREATE INDEX IF NOT EXISTS global_lead_outbox_due ON global_lead_outbox(status,next_attempt_at);
COMMIT;
