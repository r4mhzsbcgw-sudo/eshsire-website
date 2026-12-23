const { chromium } = await import(process.env.PLAYWRIGHT_MODULE ?? "playwright");
const browser=await chromium.launch({channel:process.env.PLAYWRIGHT_CHANNEL,args:["--no-proxy-server"]});
try {
  for(const origin of ["https://www.eshsire.com","https://ru.eshsire.com"]){
    const context=await browser.newContext({viewport:{width:390,height:844},serviceWorkers:"block"});
    const observed=[];
    await context.route("**/*",route=>{
      const url=new URL(route.request().url());
      if(url.origin!==origin){
        if(url.hostname==="www.googletagmanager.com"||url.hostname==="mc.yandex.ru")observed.push(url.hostname+url.pathname+(url.searchParams.has("id")?`?id=${url.searchParams.get("id")}`:""));
        return route.abort();
      }
      if(!["GET","HEAD"].includes(route.request().method()))return route.abort();
      return route.continue();
    });
    const page=await context.newPage();
    await page.goto(origin+"/ru/spc-flooring",{waitUntil:"networkidle"});
    const before=[...observed];
    await page.getByRole("button",{name:"Разрешить аналитику"}).click();
    await page.getByRole("button",{name:"Отозвать согласие на аналитику"}).waitFor();
    await page.waitForLoadState("networkidle");
    const queue=await page.evaluate(()=>({ym:(window.ym?.a??[]).map(x=>({id:x[0],method:x[1],goal:x[1]==="reachGoal"?x[2]:undefined})),gtag:(window.dataLayer??[]).filter(x=>x[0]==="config").map(x=>x[1])}));
    console.log(JSON.stringify({origin,before,after:observed,queue,externalRequestsDelivered:0}));
    await context.close();
  }
}finally{await browser.close();}
