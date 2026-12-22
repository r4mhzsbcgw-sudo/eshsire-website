-- Run as the isolated schema owner, not the application role.
-- Only accepted receipts expire automatically. Ambiguous pending receipts
-- require provider reconciliation, never automatic resend or deletion.
CREATE OR REPLACE FUNCTION public.global_inquiry_maintenance()
RETURNS TABLE(purged bigint, ambiguous bigint)
LANGUAGE sql
SECURITY DEFINER
SET search_path = pg_catalog
AS $$
  WITH expired AS (
    DELETE FROM public.global_inquiry_receipts
    WHERE state = 'accepted'
      AND accepted_at <= statement_timestamp() - interval '7 days'
    RETURNING 1
  )
  SELECT (SELECT count(*) FROM expired),
         (SELECT count(*) FROM public.global_inquiry_receipts
          WHERE state = 'pending'
            AND created_at <= statement_timestamp() - interval '23 hours');
$$;
REVOKE ALL ON FUNCTION public.global_inquiry_maintenance() FROM PUBLIC;
-- Migration operator must explicitly GRANT EXECUTE to the application role.
CREATE INDEX IF NOT EXISTS global_inquiry_accepted_expiry
ON public.global_inquiry_receipts(accepted_at) WHERE state = 'accepted';
