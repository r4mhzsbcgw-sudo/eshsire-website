import {execFileSync} from "node:child_process";
// Portable, no cookies, form bodies or customer data. Operator supplies non-personal network label.
const stage=process.argv[2];
const label=process.argv[3]??"unverified-control";
const repeats=Number(process.argv[4]??2);
if(!Number.isInteger(repeats)||repeats<1||repeats>5)throw Error("repeats must be 1..5");
const origins=["https://eshsire.com","https://www.eshsire.com","https://eshsire-website.vercel.app"];
if(stage){const u=new URL(stage);if(u.protocol!=="https:"||u.pathname!=="/"||u.search||u.hash||u.username)throw Error("staging requires bare HTTPS origin");origins.push(u.origin)}
for(let i=0;i<repeats;i++)for(const origin of origins)for(const path of ["/ru","/ru/contact","/ru/spc-flooring"])for(const protocol of ["--http1.1","--http2"]){
  const url=origin+path;
  try{
    const raw=execFileSync("curl",[protocol,"-L","--connect-timeout","10","--max-time","35","-sS","-o",process.platform==="win32"?"NUL":"/dev/null","-w","%{json}",url],{encoding:"utf8",stdio:["ignore","pipe","pipe"]});
    const r=JSON.parse(raw);
    console.log(JSON.stringify({network:label,locationVerified:false,repeat:i+1,url,requested:protocol,negotiated:r.http_version,status:r.http_code,bytes:r.size_download,dns:r.time_namelookup,tcp:r.time_connect,tls:r.time_appconnect,ttfb:r.time_starttransfer,total:r.time_total,remoteIp:r.remote_ip,utc:new Date().toISOString()}));
  }catch(e){
    const code=e.status;const type=code===2?"curl-option-or-http2-unsupported":code===6?"dns":code===7?"tcp":code===28?"timeout":code===35||code===60?"tls":"curl-failure";
    console.log(JSON.stringify({network:label,repeat:i+1,url,requested:protocol,exit:code,errorClass:type,utc:new Date().toISOString()}));
  }
}
