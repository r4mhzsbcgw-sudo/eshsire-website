import type { InquiryLeadPayload } from "./types";

type ConversionFields = Pick<InquiryLeadPayload, "name" | "company" | "email" | "message">;

/** Explicit QA markers and reserved non-deliverable email domains are never paid leads. */
export function inquiryConversionEligible(payload: ConversionFields, duplicate: boolean): boolean {
  if (duplicate) return false;
  if ([payload.name, payload.company, payload.message].some(value => /^\s*\[TEST\]/i.test(value))) return false;
  if (/@(?:[^@]+\.)?(?:invalid|test|example|localhost)$/i.test(payload.email.trim())) return false;
  if (/@(?:[^@]+\.)?example\.(?:com|net|org)$/i.test(payload.email.trim())) return false;
  return true;
}
