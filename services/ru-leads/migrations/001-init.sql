BEGIN;
CREATE TABLE IF NOT EXISTS leads (
  inquiry_id uuid PRIMARY KEY,
  submission_key uuid UNIQUE NOT NULL,
  payload_mac text,
  product text NOT NULL CHECK (product IN ('spc','lvt')),
  country text NOT NULL,
  details jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  status text NOT NULL DEFAULT 'NEW' CHECK (status IN ('NEW','CONTACTED','QUOTED','SAMPLE_SENT','NEGOTIATING','WON','LOST')),
  deleted_at timestamptz
);
CREATE INDEX IF NOT EXISTS leads_filters ON leads(product,country,created_at DESC) WHERE deleted_at IS NULL;
CREATE TABLE IF NOT EXISTS admin_users (
  subject text PRIMARY KEY,
  role text NOT NULL CHECK(role IN ('sales','manager','privacy')),
  active boolean NOT NULL DEFAULT false,
  details_allowed boolean NOT NULL DEFAULT false
);
CREATE TABLE IF NOT EXISTS lead_events (
  event_id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  inquiry_id uuid NOT NULL REFERENCES leads,
  actor text REFERENCES admin_users(subject),
  kind text NOT NULL,
  status text,
  note text,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS lead_events_inquiry ON lead_events(inquiry_id, event_id);
CREATE TABLE IF NOT EXISTS consent_records (
  inquiry_id uuid PRIMARY KEY REFERENCES leads,
  notice_version text NOT NULL,
  basis_reference text NOT NULL,
  consent_recorded boolean NOT NULL,
  recorded_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS notification_outbox (
  inquiry_id uuid PRIMARY KEY REFERENCES leads,
  status text NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','leased','sent','dead','cancelled')),
  attempts int NOT NULL DEFAULT 0,
  next_attempt_at timestamptz NOT NULL DEFAULT now(),
  lease_id uuid,
  lease_until timestamptz,
  last_error_code text,
  sent_at timestamptz
);
CREATE INDEX IF NOT EXISTS outbox_ready ON notification_outbox(next_attempt_at) WHERE status IN ('pending','leased');
CREATE TABLE IF NOT EXISTS admin_access_logs (
  log_id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  actor text NOT NULL REFERENCES admin_users(subject),
  inquiry_id uuid REFERENCES leads,
  action text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS intake_quota (
  bucket text NOT NULL,
  window_start timestamptz NOT NULL,
  hits int NOT NULL,
  PRIMARY KEY(bucket,window_start)
);
CREATE TABLE IF NOT EXISTS lead_measurement (
  inquiry_id uuid NOT NULL REFERENCES leads,
  event_name text NOT NULL CHECK (event_name IN ('generate_lead','lead_submit_success')),
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY(inquiry_id,event_name)
);
COMMIT;
