import {spawn,execFileSync} from 'node:child_process';
import assert from 'node:assert/strict';
const port=3192,base=`http://127.0.0.1:${port}`;
const safe=Object.fromEntries(Object.entries(process.env).filter(([key])=>/^(PATH|SYSTEMROOT|WINDIR|TEMP|TMP|USERPROFILE|HOME|PLAYWRIGHT_MODULE|PLAYWRIGHT_CHANNEL)$/i.test(key)));
const server=spawn(process.execPath,['node_modules/next/dist/bin/next','start','-H','127.0.0.1','-p',String(port)],{stdio:'ignore',env:{...safe,VERCEL_ENV:'production',RU_ANALYTICS_APPROVED:'0',GLOBAL_INQUIRY_ATTRIBUTION_APPROVED:'1',GLOBAL_INQUIRY_MODE:'legacy'}});
try{let ready=false;for(let i=0;i<80&&!ready;i++){try{ready=(await fetch(base+'/en')).ok}catch{}if(!ready)await new Promise(r=>setTimeout(r,250));}assert.ok(ready);execFileSync(process.execPath,['scripts/paid-landing-qa.mjs',base],{stdio:'inherit',env:safe});}finally{server.kill();}
