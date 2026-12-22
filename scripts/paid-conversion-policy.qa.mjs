import assert from "node:assert/strict";
import { inquiryConversionEligible as eligible } from "../src/lib/inquiries/conversion.ts";
const fixture={name:"Fixture",company:"Fixture",email:"buyer@company.com",message:"Quote request"};
assert.equal(eligible(fixture,false),true);
assert.equal(eligible(fixture,true),false);
for(const field of ["name","company","message"])assert.equal(eligible({...fixture,[field]:" [TEST] fixture"},false),false);
for(const email of ["qa@example.invalid","qa@example.test","qa@example.example","qa@localhost","qa@example.com","qa@example.net","qa@example.org"])assert.equal(eligible({...fixture,email},false),false);
console.log("Explicit QA exclusion and first-receipt eligibility passed");
