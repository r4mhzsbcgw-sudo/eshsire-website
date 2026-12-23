// Independent diagnostics. No automatic rewriting, deletion, noindex or quality approval.
import {readFile,readdir,mkdir,writeFile} from 'node:fs/promises';
import {execFileSync} from 'node:child_process';
import {posix as paths} from 'node:path';
import ts from 'typescript';
const read=async p=>JSON.parse(await readFile(p,'utf8'));
const sha=execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim();
const rows=[];
const norm=s=>s.toLowerCase().replace(/\s+/g,' ').trim();
const plain=s=>norm(s).replace(/[^\p{L}\p{N}]+/gu,' ');
const words=s=>plain(s).split(/\s+/).filter(Boolean);
const paragraphs=s=>s.split(/\n\s*\n/).filter(p=>!/^\s*(#|\|)/.test(p)).map(norm).filter(p=>p.length>=90);
const add=(source,language,slug,body,extra={})=>rows.push({source,language,slug,url:'https://www.eshsire.com/'+language+'/blog/'+slug,body,paragraphs:paragraphs(body),...extra,semanticAcceptance:'NOT_GRANTED_BY_AUTOMATION'});
for(const p of (await read('content/blog/blogQueue.en.json')).entries)add('english-queue','en',p.slug,p.body,{targetKeyword:p.targetKeyword,products:p.inquiryProducts??[],authored:!!p.editorialRevision});
for(const p of await read('content/blog/russian-daily.json'))add('russian-daily','ru',p.slug,p.blocks.filter(b=>b.type==='p').map(b=>b.text).join('\n\n'),{authored:!!p.editorialRevision,targetKeyword:p.targetKeyword,products:p.inquiryProducts??[]});
for(const p of await read('src/content/blog/factory-editorial.json'))for(const [language,v] of Object.entries(p.editions))add('factory-editorial',language,p.slug,v.sections.flatMap(s=>s.paragraphs??[]).join('\n\n'),{targetKeyword:v.keyword});
for(const [slug,editions] of Object.entries(await read('src/content/blog/buyer-editions.json')))for(const [language,copy] of Object.entries(editions))add('buyer-edition',language,slug,copy.slice(language==='en'?0:1).join('\n\n'));
const property=(node,key)=>node.properties?.find(p=>ts.isPropertyAssignment(p)&&p.name?.getText().replaceAll('"','').replaceAll("'",'')===key)?.initializer;
const literal=node=>node&&(ts.isStringLiteral(node)||ts.isNoSubstitutionTemplateLiteral(node))?node.text:undefined;
const inventory=[];
// Trace the actual blog registry. Historical locale files remain in the inventory
// and raw strict diagnostic, but cannot be confused with registered article text.
const registeredFiles=new Set();
async function trace(path){
  if(registeredFiles.has(path))return;registeredFiles.add(path);
  const source=await readFile(path,'utf8');
  for(const imp of ts.preProcessFile(source,true,true).importedFiles){
    if(!imp.fileName.startsWith('.'))continue;
    const base=paths.normalize(paths.join(paths.dirname(path),imp.fileName));
    if(!base.startsWith('src/content/blog/'))continue;
    for(const candidate of [base,base+'.ts',base+'.mjs',base+'/index.ts']){
      if(!/\.(ts|mjs)$/.test(candidate))continue;
      try{await readFile(candidate,'utf8')}catch{continue}
      await trace(candidate);break;
    }
  }
}
await trace('src/content/blog/index.ts');
async function scan(dir){for(const entry of await readdir(dir,{withFileTypes:true})){
  const path=dir+'/'+entry.name;if(entry.isDirectory()){await scan(path);continue}if(!path.endsWith('.ts')||path.endsWith('.d.ts'))continue;
  const source=ts.createSourceFile(path,await readFile(path,'utf8'),ts.ScriptTarget.Latest,true);
  const language=entry.name.match(/\.([a-z]{2})\.ts$/)?.[1]??(/russian/.test(entry.name)?'ru':'en');
  const visit=node=>{
    if(ts.isObjectLiteralExpression(node)){
      const slug=literal(property(node,'slug')),blocks=property(node,'blocks');
      if(slug&&blocks){
        const text=[];const collect=b=>{if(ts.isObjectLiteralExpression(b)&&literal(property(b,'type'))==='p'){const p=literal(property(b,'text'));if(p)text.push(p)}ts.forEachChild(b,collect)};
        const registration=registeredFiles.has(path)?'REGISTERED_SOURCE':'UNREGISTERED_HISTORICAL_SOURCE';
        collect(blocks);inventory.push({source:path,language,slug,literalParagraphs:text.length,registration});
        if(text.length)add(path,language,slug,text.join('\n\n'),{registration});
      }
    }ts.forEachChild(node,visit);
  };visit(source);
}}
await scan('src/content/blog');
function compare(corpus){
const exact=[],near=[],punctuationEquivalent=[],intents=[];
for(const language of new Set(corpus.map(r=>r.language))){
  const local=corpus.filter(r=>r.language===language),owners=new Map();
  for(const row of local)for(const p of new Set(row.paragraphs)){if(!owners.has(p))owners.set(p,new Set());owners.get(p).add(row.url)}
  for(const [paragraph,urls] of owners)if(urls.size>1)exact.push({language,paragraph,urls:[...urls]});
  const unified=new Map();for(const row of local){if(!unified.has(row.url))unified.set(row.url,[]);unified.get(row.url).push(row)}
  const docs=[...unified].map(([url,versions])=>{
    const tokens=words(versions.map(v=>v.body).join(' ')),shingles=new Set();for(let i=0;i<=tokens.length-5;i++)shingles.add(tokens.slice(i,i+5).join(' '));
    return {url,shingles,tokens:tokens.length,normalized:new Set(versions.map(v=>plain(v.body).trim()).filter(Boolean))};
  });
  // Whole-text windows ignore paragraph boundaries/punctuation: splitting paragraphs cannot clear this diagnostic.
  for(let i=0;i<docs.length;i++)for(let j=i+1;j<docs.length;j++){
    const a=docs[i],b=docs[j];if(Math.min(a.shingles.size,b.shingles.size)<40)continue;
    let overlap=0;const small=a.shingles.size<b.shingles.size?a.shingles:b.shingles,large=small===a.shingles?b.shingles:a.shingles;
    for(const s of small)if(large.has(s))overlap++;
    const containment=overlap/small.size,jaccard=overlap/(a.shingles.size+b.shingles.size-overlap);
    if(containment>=0.65&&jaccard>=0.35)near.push({language,a:a.url,b:b.url,containment,jaccard,meaning:'LEXICAL_REVIEW_NOT_SEMANTIC_VERDICT'});
    if([...a.normalized].some(v=>b.normalized.has(v)))punctuationEquivalent.push({language,a:a.url,b:b.url});
  }
  const keywords=new Map();for(const row of local)if(row.targetKeyword){const k=plain(row.targetKeyword);if(!keywords.has(k))keywords.set(k,new Set());keywords.get(k).add(row.url)}
  for(const [query,urls] of keywords)if(urls.size>1)intents.push({language,query,urls:[...urls],review:'SHARED_QUERY_REQUIRES_INTENT_DIFFERENTIATION_NOT_AUTOMATIC_CANNIBALIZATION'});
}
return {exact,near,punctuationEquivalent,intents};
}
const {exact,near,punctuationEquivalent,intents}=compare(rows);
const registeredRows=rows.filter(r=>r.registration!=='UNREGISTERED_HISTORICAL_SOURCE');
const registered=compare(registeredRows);
const registeredCounts={sourceVersions:registeredRows.length,exactGroups:registered.exact.length,nearPairs:registered.near.length,punctuationEquivalentPairs:registered.punctuationEquivalent.length,sharedQueryGroups:registered.intents.length};
const dir=process.argv.slice(2).find(p=>!p.startsWith('--'))??'artifacts/content-corpus';await mkdir(dir,{recursive:true});
const summary={sha,sourceVersions:rows.length,languages:[...new Set(rows.map(r=>r.language))].sort(),exactGroups:exact.length,nearPairs:near.length,punctuationEquivalentPairs:punctuationEquivalent.length,sharedQueryGroups:intents.length,registered:registeredCounts,unregisteredHistoricalVersions:rows.length-registeredRows.length,qualityAcceptance:'NOT_AUTOMATIC',limitations:'Raw inventory includes unregistered historical versions, with all raw results retained. Registered source and actual rendered sitemap are separate gates. Semantic, photo and model evidence remain individual decisions.'};
await writeFile(dir+'/corpus.json',JSON.stringify({summary,rows,inventory,exact,near,punctuationEquivalent,intents,registeredFiles:[...registeredFiles].sort(),registered},null,2));
console.log(JSON.stringify(summary));
if(process.argv.includes('--strict')&&(exact.length||near.length||punctuationEquivalent.length||intents.length))process.exitCode=1;
if(process.argv.includes('--strict-registered')&&(registered.exact.length||registered.near.length||registered.punctuationEquivalent.length||registered.intents.length))process.exitCode=1;
