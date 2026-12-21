// Public deployment identity only. Allows the Moscow read-only synchronizer to
// verify the exact currently served production commit without a Vercel write token.
export const dynamic = "force-dynamic";
export function GET() {
  const deployment=process.env.VERCEL_DEPLOYMENT_ID??"";
  const sourceCommit=process.env.VERCEL_GIT_COMMIT_SHA??"";
  const headers={"Cache-Control":"no-store","X-Robots-Tag":"noindex, nofollow"};
  if(process.env.VERCEL_ENV!=="production"||process.env.VERCEL_GIT_COMMIT_REF!=="main"||!/^dpl_[a-zA-Z0-9]+$/.test(deployment)||!/^[a-f0-9]{40}$/.test(sourceCommit)) {
    return Response.json({available:false},{status:404,headers});
  }
  return Response.json({deployment,sourceCommit,ref:"main"},{headers});
}
