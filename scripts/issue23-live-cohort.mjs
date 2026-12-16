import {writeFile} from "node:fs/promises";
const origin="https://www.eshsire.com";
const rows=[];
const paths=[
  ...["en","ru","es","fr","ar","zh"].flatMap(l=>["/spc-flooring","/spc-flooring/specs","/wall-panels","/factory","/about","/contact","/blog"].map(p=>"/"+l+p)),
  "/es/projects/southeast-asia-distributor","/es/projects/villa-wpc-wall-panel","/zh/certifications",
  "/ru/blog/spc-5mm-price-comparison","/ru/blog/spc-before-shipment-qc",
  "/es/blog/factory-pricing-vs-trading-company-pricing-what-importers-need-to-know",
  "/ar/accessories","/fr/accessories",
  ...["en","fr","es","ar","ru"].map(l=>"/"+l+"/mixed-container-spc-flooring-wall-panels"),
  "/ru/applications/easy-maintenance-public-spaces","/en/applications/easy-maintenance-public-spaces",
  "/ar/applications/residential-renovation-supply","/en/applications/residential-renovation-supply",
  "/en/blog/spc-flooring-underlayment-choices-markets",
];
for(let i=0;i<paths.length;i+=5) await Promise.all(paths.slice(i,i+5).map(async path=>{
  try{
    const r=await fetch(origin+path,{redirect:"manual",signal:AbortSignal.timeout(20000)});
    const html=await r.text();
    rows.push({path,status:r.status,redirect:r.headers.get("location"),bytes:Buffer.byteLength(html),
      title:html.match(/<title>([^<]*)<\/title>/)?.[1],
      canonical:html.match(/<link[^>]*rel="canonical"[^>]*href="([^"]+)"/)?.[1],
      alternates:[...html.matchAll(/<link[^>]*hrefLang="([^"]+)"[^>]*href="([^"]+)"/gi)].map(([,lang,url])=>({lang,url})),
      h1:html.match(/<h1[^>]*>(.*?)<\/h1>/s)?.[1]?.replace(/<[^>]+>/g,""),
      noindex:/<meta[^>]*name="robots"[^>]*content="[^"]*noindex/.test(html),
      observation:"HTTP evidence only; not Google/Yandex index status"});
  }catch(e){rows.push({path,error:e.message})}
}));
const report={checkedAt:new Date().toISOString(),source:"read-only production HTTP, non-Russian vantage",rows};
if(process.argv[2])await writeFile(process.argv[2],JSON.stringify(report,null,2));
console.log(JSON.stringify(report,null,2));
