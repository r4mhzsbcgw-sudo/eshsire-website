import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { fixture, synthetic } from "./test.mjs";
import { productIds, requestedProduct } from "./products.mjs";
import { formPage } from "./pages.mjs";

const { db, cfg, close } = await fixture();
try {
  for (const product of productIds) {
    const body = {...synthetic, product, thickness:"", installation:"", layer:""};
    const key = randomUUID();
    const send = () => fetch(`${cfg.origin}/api/leads`, {method:"POST",headers:{Origin:cfg.origin,"Content-Type":"application/json","Idempotency-Key":key},body:JSON.stringify(body)});
    const response=await send();
    assert.equal(response.status,201,product);
    const first=await response.json();
    const retry=await send();
    assert.equal(retry.status,200,product);
    assert.equal((await retry.json()).id,first.id);
    assert.match(formPage(cfg,product),new RegExp(`value="${product}" selected`));
  }
  assert.equal(requestedProduct("spc-flooring"),"spc");
  assert.equal(requestedProduct("lvt-flooring"),"lvt");
  assert.equal(requestedProduct("unknown"),"");
  assert.equal(Number((await db.query("SELECT count(*) FROM leads")).rows[0].count),productIds.length);
  assert.equal(Number((await db.query("SELECT count(*) FROM lead_measurement")).rows[0].count),0);
  console.log(`Synthetic quote categories: ${productIds.length} stored once, none tracked`);
} finally { await close(); }
