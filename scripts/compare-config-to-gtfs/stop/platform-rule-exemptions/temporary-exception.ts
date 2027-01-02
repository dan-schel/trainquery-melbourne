import type { IncorrectPlatformRuleExemption } from "./types.js";

const LINT_TIMEZONE = "Australia/Melbourne";

export function temporaryExceptionExpiringOn(
  expiryDate: string,
): IncorrectPlatformRuleExemption {
  const today = Temporal.Now.plainDateISO(LINT_TIMEZONE);
  const expiry = Temporal.PlainDate.from(expiryDate);

  return () => Temporal.PlainDate.compare(today, expiry) < 0;
}
