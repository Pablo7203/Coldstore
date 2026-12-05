/** Normalize common Ghana phone formats to +233 followed by nine digits. */
export function normalizeGhanaPhone(input: string): string | null {
  const compact = input.trim().replace(/[\s()./-]/gu, "");

  const localMatch = compact.match(/^(?:0(\d{9})|([1-9]\d{8}))$/u);
  if (localMatch) return `+233${localMatch[1] ?? localMatch[2]}`;

  const countryCodeMatch = compact.match(/^(?:\+?233|00233)(\d{9})$/u);
  if (countryCodeMatch) return `+233${countryCodeMatch[1]}`;

  return null;
}

/** Convert valid partial Ghana phone input into a prefix matching canonical stored values. */
export function normalizeGhanaPhoneSearchPrefix(input: string): string {
  const compact = input.trim().replace(/[\s()./-]/gu, "");
  if (!compact) return "";

  const normalized = normalizeGhanaPhone(compact);
  if (normalized) return normalized;

  const internationalPrefix = compact.match(/^(?:\+?233|00233)(\d{0,8})$/u);
  if (internationalPrefix) return `+233${internationalPrefix[1]}`;

  const localPrefix = compact.match(/^0?(\d{0,8})$/u);
  if (localPrefix) return `+233${localPrefix[1]}`;

  return input.trim();
}
