import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { randomUUID } from "node:crypto";
import { createServer } from "node:http";
import { DatabaseSync } from "node:sqlite";
import { once } from "node:events";
import { mkdir, mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

const directory = await mkdtemp(join(tmpdir(), "eshsire-receipt-"));
const db = new DatabaseSync(join(directory, "fixture.db"));
db.exec("CREATE TABLE inquiry (id TEXT PRIMARY KEY, payload TEXT); CREATE TABLE outbox (id TEXT PRIMARY KEY)");
const token = randomUUID();
const receiver = createServer(async (request, response) => {
  const chunks = [];
  for await (const chunk of request) chunks.push(chunk);
  const payload = Buffer.concat(chunks).toString();
  const { submissionId, test } = JSON.parse(payload);
  const key = request.headers["idempotency-key"];
  if (!test || key !== "test:" + submissionId || request.headers.authorization !== "Bearer " + token) {
    response.writeHead(403).end();
    return;
  }
  db.exec("BEGIN");
  const firstReceipt = db.prepare("INSERT OR IGNORE INTO inquiry VALUES (?, ?)").run(key, payload).changes === 1;
  if (firstReceipt) db.prepare("INSERT INTO outbox VALUES (?)").run(key);
  const matches = db.prepare("SELECT payload FROM inquiry WHERE id = ?").get(key).payload === payload;
  db.exec("COMMIT");
  if (!matches) {
    response.writeHead(409).end();
    return;
  }
  response.writeHead(firstReceipt ? 201 : 200, { "Content-Type": "application/json" });
  response.end(JSON.stringify({ submissionId, firstReceipt, stored: true, notificationQueued: true }));
});
receiver.listen(0, "127.0.0.1");
await once(receiver, "listening");
const apps = [];
try {
  for (const port of [4281, 4282]) {
    const env = { ...process.env, EN_TEST_INQUIRY_RECEIVER_URL: "http://127.0.0.1:" + receiver.address().port, EN_TEST_INQUIRY_RECEIVER_TOKEN: token };
    delete env.VERCEL_ENV;
    apps.push(spawn(process.execPath, ["node_modules/next/dist/bin/next", "start", "-H", "127.0.0.1", "-p", String(port)], { env, stdio: "ignore" }));
  }
  for (const port of [4281, 4282]) {
    for (let tries = 0; ; tries++) {
      if (await fetch(`http://127.0.0.1:${port}/robots.txt`).then(r => r.ok, () => false)) break;
      assert(tries < 30, "Application did not start");
      await new Promise(resolve => setTimeout(resolve, 300));
    }
  }
  const payload = { submissionId: randomUUID(), name: "Synthetic QA", country: "Test", productInterest: "dryback-lvt",
    customerType: "distributor", email: "fixture@example.invalid", message: "Synthetic test", intent: "samples", locale: "en" };
  const submit = (port, body) => fetch(`http://127.0.0.1:${port}/api/inquiries`, {
    method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body),
  });
  const replies = await Promise.all([4281, 4282].map(port => submit(port, payload).then(async response => {
    assert.equal(response.status, 200);
    return response.json();
  })));
  assert(replies.every(reply => reply.received && reply.test));
  assert.equal(replies.filter(reply => reply.firstReceipt).length, 1);
  assert.equal((await submit(4282, { ...payload, message: "Different request" })).status, 409);
  assert.equal(db.prepare("SELECT count(*) AS total FROM inquiry").get().total, 1);
  assert.equal(db.prepare("SELECT count(*) AS total FROM outbox").get().total, 1);
  console.log("Two Next.js processes: one persisted SQLite record, one queued notification, one firstReceipt, and 409 on conflicting replay. No email was sent.");
} finally {
  for (const app of apps) app.kill();
  receiver.close();
  db.close();
  await rm(directory, { recursive: true, force: true });
}
