// Repeated lab measurements, not field CWV/INP or a Russian ISP measurement.
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE??"playwright");
const base=new URL(process.argv[2]??"http://127.0.0.1:3298");
const output=process.argv[3]??"artifacts/acquisition-25/mobile-lab.json";
if(!["127.0.0.1","localhost"].includes(base.hostname))throw new Error("Local benchmark only");
const browser=await chromium.launch({channel:process.env.PLAYWRIGHT_CHANNEL??(process.platform==="win32"?"msedge":undefined)});
const results=[];
try{
  for(const route of ["/en/blog","/ru","/ru/spc-flooring","/ru/lvt-flooring","/ru/contact"]){
    for(let run=1;run<=3;run++){
      const context=await browser.newContext({viewport:{width:390,height:844},deviceScaleFactor:1,reducedMotion:"reduce"});
      await context.route(/^https?:\/\//,r=>new URL(r.request().url()).origin===base.origin?r.continue():r.abort());
      const page=await context.newPage(),cdp=await context.newCDPSession(page);
      await cdp.send("Network.enable");
      await cdp.send("Network.emulateNetworkConditions",{offline:false,latency:150,downloadThroughput:200000,uploadThroughput:93750});
      await cdp.send("Emulation.setCPUThrottlingRate",{rate:4});
      await page.addInitScript(()=>{
        window.__qaPerf={lcp:0,cls:0};
        new PerformanceObserver(list=>{for(const e of list.getEntries())window.__qaPerf.lcp=e.startTime}).observe({type:"largest-contentful-paint",buffered:true});
        new PerformanceObserver(list=>{for(const e of list.getEntries())if(!e.hadRecentInput)window.__qaPerf.cls+=e.value}).observe({type:"layout-shift",buffered:true});
      });
      await page.goto(new URL(route,base).href,{waitUntil:"load",timeout:90000});
      await page.waitForTimeout(1500);
      const value=await page.evaluate(()=>{
        const nav=performance.getEntriesByType("navigation")[0],resources=performance.getEntriesByType("resource");
        return {...window.__qaPerf,ttfb:nav.responseStart,load:nav.loadEventEnd,htmlBytes:nav.decodedBodySize,transferBytes:nav.transferSize+resources.reduce((n,r)=>n+r.transferSize,0),requests:resources.length+1,overflow:document.documentElement.scrollWidth>innerWidth};
      });
      results.push({path:route,run,...value});
      await context.close();
    }
  }
}finally{await browser.close()}
await mkdir(path.dirname(output),{recursive:true});
const report={base:base.href,settings:{width:390,height:844,cpuSlowdown:4,latencyMs:150,downloadBytesPerSecond:200000,uploadBytesPerSecond:93750,coldContext:true,externalRequests:"blocked",runsPerRoute:3},kind:"LOCAL_LAB_NOT_FIELD_CWV",results};
await writeFile(output,JSON.stringify(report,null,2));
console.log(JSON.stringify(results.map(r=>({path:r.path,run:r.run,lcp:r.lcp,htmlBytes:r.htmlBytes,transferBytes:r.transferBytes,cls:r.cls}))));
