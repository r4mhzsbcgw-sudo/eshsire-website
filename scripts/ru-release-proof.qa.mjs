import assert from "node:assert/strict";
import {resolvePublishedSource} from "./ru-release-proof.mjs";
const sha="a".repeat(40),deployment="dpl_FixtureOnly",bot={login:"vercel[bot]",id:35613825};
let marker={deployment,sourceCommit:sha,ref:"main"},creator=bot,state="success";
async function request(url){
  const data=url.includes("/api/release")?marker:url.endsWith("/statuses")?[{creator:bot,state,environment_url:"https://eshsire-website-fixture-eshsire.vercel.app"}]:[{id:1,creator,sha,environment:"Production"}];
  return {status:200,json:async()=>data};
}
assert.deepEqual(await resolvePublishedSource(deployment,request),{deployment,sourceCommit:sha});
state="failure";await assert.rejects(resolvePublishedSource(deployment,request));state="success";
creator={login:"someone",id:1};await assert.rejects(resolvePublishedSource(deployment,request));creator=bot;
marker={...marker,deployment:"dpl_Other"};await assert.rejects(resolvePublishedSource(deployment,request));
console.log("Production marker, Vercel bot success, wrong alias/actor/failed release gates passed");
