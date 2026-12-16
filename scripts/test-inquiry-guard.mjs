import { test } from "node:test";
import assert from "node:assert/strict";
import { buildDedupeKey, reserveInquirySubmission } from "../src/lib/inquiries/guard.ts";

test("digest keys normalize contact but separate changed product context",()=>{
  const key=buildDedupeKey(" QA@example.invalid ","","[TEST] reservation","lvt");
  assert.match(key,/^[a-f0-9]{64}$/);
  assert.equal(key,buildDedupeKey("qa@example.invalid","","[test] reservation","lvt"));
  assert.notEqual(key,buildDedupeKey("qa@example.invalid","","[test] reservation","wall"));
  assert.doesNotMatch(key,/qa|example|TEST/);
});
test("pending lease expires, and stale completion cannot delete new reservation",()=>{
  const original=Date.now;
  let clock=Date.now();Date.now=()=>clock;
  try{
    const args=["qa@example.invalid","","[TEST] expired invocation"];
    const first=reserveInquirySubmission(...args);assert.equal(first.status,"reserved");
    assert.equal(reserveInquirySubmission(...args).status,"pending");
    clock+=11*60*1000;
    const retry=reserveInquirySubmission(...args);assert.equal(retry.status,"reserved");
    first.finish(false);
    assert.equal(reserveInquirySubmission(...args).status,"pending");
    const receipt={id:"synthetic-receipt",createdAt:"2026-12-17T00:00:00Z",nextFollowUpDate:"2026-12-18"};
    retry.finish(true,receipt);
    assert.deepEqual(reserveInquirySubmission(...args),{status:"duplicate",receipt});
  }finally{Date.now=original}
});
