import type { Metadata } from "next";

export const previewRobotsTag = "noindex, nofollow";

export function deploymentRobots(robots?: Metadata["robots"]): Metadata["robots"] {
  return process.env.VERCEL_ENV === "preview" ? { index: false, follow: false } : robots;
}
