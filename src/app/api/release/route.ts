import { NextResponse } from "next/server";
export const dynamic="force-dynamic";
export function GET(){
  const e=process.env;
  const valid=e.VERCEL_ENV==="production"&&e.VERCEL_GIT_COMMIT_REF==="main"&&e.ESHSIRE_RU_MIRROR!=="1"&&e.VERCEL_GIT_REPO_OWNER==="r4mhzsbcgw-sudo"&&e.VERCEL_GIT_REPO_SLUG==="eshsire-website"&&/^dpl_[a-zA-Z0-9]+$/.test(e.VERCEL_DEPLOYMENT_ID??"")&&/^[a-f0-9]{40}$/.test(e.VERCEL_GIT_COMMIT_SHA??"");
  return NextResponse.json(valid?{deployment:e.VERCEL_DEPLOYMENT_ID,sourceCommit:e.VERCEL_GIT_COMMIT_SHA,ref:"main"}:{ok:false},{status:valid?200:404,headers:{"Cache-Control":"no-store","X-Robots-Tag":"noindex, nofollow"}});
}
