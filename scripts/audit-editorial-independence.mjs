// Reproduces the paragraph-level finding in issuecomment-7792362857.
// Exact paragraph reuse is a source signal, not a plagiarism or indexing verdict.
import { readFile, mkdir, writeFile } from "node:fs/promises";
import { createHash } from "node:crypto";
import { isBlogQueueEntryPublishable, beijingToday } from "../src/content/blog/publishing.ts";
const read=async name=>JSON.parse(await readFile("content/blog/"+name+".json","utf8"));
const queue=(await read("blogQueue.en")).entries,ru=await read("russian-daily");
const normalize=text=>text.toLowerCase().replace(/\s+/g," ").trim();
const markdown=text=>text.split(/\n\s*\n/).filter(p=>!p.trim().startsWith("#")).map(normalize).filter(p=>p.length>=90);
const blocks=items=>items.filter(b=>b.type==="p").map(b=>normalize(b.text)).filter(p=>p.length>=90);
function measure(posts){
  const owners=new Map();
  for(const post of posts)for(const paragraph of new Set(post.paragraphs)){
    if(!owners.has(paragraph))owners.set(paragraph,new Set());
    owners.get(paragraph).add(post.slug);
  }
  const rows=posts.map(post=>{
    const shared=post.paragraphs.filter(p=>owners.get(p).size>1);
    const chars=post.paragraphs.reduce((n,p)=>n+p.length,0);
    return {slug:post.slug,paragraphs:post.paragraphs.length,sharedParagraphs:shared.length,
      measuredCharacters:chars,sharedCharacters:shared.reduce((n,p)=>n+p.length,0),
      measuredReuseRatio:chars?shared.reduce((n,p)=>n+p.length,0)/chars:0,
      bodyHash:createHash("sha256").update(post.paragraphs.join("\n\n")).digest("hex")};
  });
  const groups=[...owners].filter(([,set])=>set.size>1).map(([paragraph,set])=>({paragraph,slugs:[...set]}));
  return {articles:rows.length,affected:rows.filter(r=>r.sharedParagraphs).length,sharedGroups:groups.length,rows,groups};
}
const today=beijingToday();
const factoryEditions=JSON.parse(await readFile("src/content/blog/factory-editorial.json","utf8"));
const buyerEditions=JSON.parse(await readFile("src/content/blog/buyer-editions.json","utf8"));
const factoryRows=factoryEditions.flatMap(p=>Object.entries(p.editions).map(([language,edition])=>({slug:language+":"+p.slug,paragraphs:edition.sections.flatMap(section=>section.paragraphs??[]).map(normalize).filter(p=>p.length>=90)})));
const buyerRows=Object.entries(buyerEditions).flatMap(([slug,editions])=>Object.entries(editions).map(([language,paragraphs])=>({slug:language+":"+slug,paragraphs:paragraphs.slice(1).map(normalize).filter(p=>p.length>=90)})));
const report={date:today,rule:"normalized non-heading paragraphs >=90 characters; shared across distinct slugs; no SEO penalty inferred",
  englishPublished:measure(queue.filter(p=>isBlogQueueEntryPublishable(p,today)).map(p=>({slug:p.slug,paragraphs:markdown(p.body)}))),
  englishAll:measure(queue.map(p=>({slug:p.slug,paragraphs:markdown(p.body)}))),
  russianAll:measure(ru.map(p=>({slug:p.slug,paragraphs:blocks(p.blocks)}))),
  factoryEditions:measure(factoryRows),buyerEditions:measure(buyerRows)};
const dir=process.argv.slice(2).find(arg=>!arg.startsWith("--"))??"artifacts/editorial-25";
await mkdir(dir,{recursive:true});await writeFile(dir+"/paragraph-reuse.json",JSON.stringify(report,null,2));
console.log(JSON.stringify(Object.fromEntries(Object.entries(report).filter(([,v])=>typeof v==="object").map(([k,v])=>[k,{articles:v.articles,affected:v.affected,groups:v.sharedGroups}]))));
if(process.argv.includes("--strict")&&[report.englishAll,report.russianAll,report.factoryEditions,report.buyerEditions].some(scope=>scope.affected))process.exitCode=1;
