// The website only links to a separately approved, ready Russia-local service.
// Locked builds never collect personal data through the global form.
export async function approvedRussianLeadOrigin():Promise<string|undefined>{
  if(process.env.ESHSIRE_RU_MIRROR!=="1"||process.env.VERCEL_ENV!=="ru-locked"||process.env.RU_LEAD_ENTRY_APPROVED!=="1")return;
  try{
    const origin=new URL(process.env.RU_LEAD_PUBLIC_ORIGIN??"");
    if(origin.protocol!=="https:"||!/^[-a-z0-9]+\.eshsire\.com$/.test(origin.hostname)||["www.eshsire.com","ru.eshsire.com","ru-test.eshsire.com"].includes(origin.hostname)||origin.pathname!=="/"||origin.search||origin.hash||origin.username||origin.password||origin.port)return;
    const response=await fetch(new URL('/ready',origin),{cache:"no-store",redirect:"error",signal:AbortSignal.timeout(2000)});
    if(response.ok&&(await response.json()).ready===true)return origin.origin;
  }catch{/* keep locked */}
}
