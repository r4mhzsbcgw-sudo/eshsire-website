# Persistent inquiry receiver release gate

The English route no longer uses the legacy process, development JSON store or generic synchronization webhook as proof of acceptance. The Russian route retains its separately approved receiver. The in-process rate limiter is an abuse control and provides no cross-instance deduplication.

Configure an approved receiver using the EN or RU variables in .env.example. Preview uses separate test credentials and the test namespace. Missing configuration returns HTTP 503. The application does not provision a database or an external account.

The receiver must authenticate the bearer credential, verify Idempotency-Key and enforce a database unique constraint on (namespace, submission_id). In one transaction it must persist the normalized payload and insert an outbox record. Replays of identical payloads return the original ID with firstReceipt false. The same ID with a different payload returns 409. Only the winning insert returns firstReceipt true. Return HTTP 200 or 201 with application/json and the fields submissionId, stored true, notificationQueued true and firstReceipt. Send notifications from the outbox after commit and retry failures independently of intake. Queued or provider-accepted messages do not prove delivery.

Before production approval, verify concurrent requests from distinct application instances against the actual receiver and verify one durable row and one outbox entry. Verify that the message reached the intended mailbox and reconcile the received message identity with the stored submission. Verify analytics separately using approved test properties.
