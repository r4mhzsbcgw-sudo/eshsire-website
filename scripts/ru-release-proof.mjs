import assert from "node:assert/strict";
const bot=x=>x?.login==="vercel[bot]"&&x?.id===35613825;
const repo="https://api.github.com/repos/r4mhzsbcgw-sudo/eshsire-website";
export async function resolvePublishedSource(deployment,request) {
  const marker=await request("https://www.eshsire.com/api/release");
  assert.equal(marker.status,200,"active production release marker unavailable");
  const m=await marker.json();
  assert.equal(m.deployment,deployment,"alias and marker differ");
  assert.equal(m.ref,"main");
  assert.match(m.sourceCommit??"",/^[a-f0-9]{40}$/);
  const records=await request(repo+"/deployments?environment=Production&sha="+m.sourceCommit+"&per_page=10");
  assert.equal(records.status,200,"public GitHub deployment record unavailable");
  const deployments=await records.json();
  for(const d of deployments) {
    if(!bot(d.creator)||d.environment!=="Production"||d.sha!==m.sourceCommit||!Number.isSafeInteger(d.id))continue;
    const states=await request(repo+"/deployments/"+d.id+"/statuses");
    assert.equal(states.status,200);
    const latest=(await states.json())[0];
    if(bot(latest?.creator)&&latest.state==="success"&&/^https:\/\/eshsire-website-[a-z0-9-]+-eshsire\.vercel\.app$/.test(latest.environment_url??""))return {deployment,sourceCommit:m.sourceCommit};
  }
  throw Error("No successful Vercel bot Production deployment for active source");
}
