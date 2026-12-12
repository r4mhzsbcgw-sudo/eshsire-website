const keys = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "yclid"] as const;
export type RussianAttribution = Partial<Record<(typeof keys)[number], string>>;
const sessionKey = "eshsire_ru_attribution_v1";

export function cleanRussianAttribution(input: Partial<Record<string, unknown>>): RussianAttribution {
  const result: RussianAttribution = {};
  for (const key of keys) {
    const value = input[key];
    if (typeof value !== "string") continue;
    // Preserve campaign codes, not arbitrary free text, e-mail or telephone values.
    const safe = key === "yclid" ? /^[a-z0-9_-]{13,64}$/i : /^(?=.*[a-z])[a-z0-9_-]{1,64}$/i;
    if (safe.test(value) && !/\d{8,}/.test(key === "yclid" ? "" : value)) result[key] = value;
  }
  return result;
}

export function rememberRussianAttribution() {
  try {
    const input = Object.fromEntries(new URLSearchParams(window.location.search));
    const next = cleanRussianAttribution(input);
    if (Object.keys(next).length) window.sessionStorage.setItem(sessionKey, JSON.stringify(next));
  } catch { /* storage may be disabled */ }
}

export function russianAttribution(): RussianAttribution {
  try {
    return cleanRussianAttribution(JSON.parse(window.sessionStorage.getItem(sessionKey) ?? "{}"));
  } catch {
    return {};
  }
}
