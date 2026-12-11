// Some existing dictionary and article records still use the historic brand name.
export function withCurrentBrand<T extends object>(record: T): T {
  return JSON.parse(JSON.stringify(record).replace(/\beshsire group\b/gi, "ESHSIRE")) as T;
}
