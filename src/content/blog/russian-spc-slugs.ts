export const russianSpcSlugs = {
  thickness: "tolshchina-spc-4-5-6-mm-optom",
  texture: "eir-ili-obychnoe-tisnenie-spc",
  cost: "sebestoimost-spc-optom-do-sklada",
} as const;

export function isRussianOnlyBlogSlug(slug: string): boolean {
  return Object.values(russianSpcSlugs).some((value) => value === slug);
}
