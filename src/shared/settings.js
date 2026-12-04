import { normalizeDomain } from "./classify.js";
import { defaultSettings } from "./schema.js";
import { clampToxicity } from "./lines.js";

export function clampMinutes(value, fallback) {
  const number = Number(value);
  if (!Number.isFinite(number) || number < 1) {
    return fallback;
  }
  return Math.min(180, Math.round(number));
}

export function parseDomainText(text) {
  const seen = [];
  String(text || "").split(/[\s,]+/).forEach((part) => {
    const domain = normalizeDomain(part);
    if (domain && !seen.includes(domain)) {
      seen.push(domain);
    }
  });
  return seen;
}

export function sanitizeSettings(input, fallback) {
  const base = { ...defaultSettings(), ...(fallback || {}) };
  const source = input || {};
  const workText = Array.isArray(source.workDomains)
    ? source.workDomains.join("\n")
    : source.workDomainsText;
  const nonWorkText = Array.isArray(source.nonWorkDomains)
    ? source.nonWorkDomains.join("\n")
    : source.nonWorkDomainsText;
  return {
    ...base,
    workDomains: parseDomainText(workText),
    nonWorkDomains: parseDomainText(nonWorkText),
    focusDurationMinutes: clampMinutes(source.focusDurationMinutes, base.focusDurationMinutes),
    breakDurationMinutes: clampMinutes(source.breakDurationMinutes, base.breakDurationMinutes),
    toxicityLevel: clampToxicity(source.toxicityLevel),
    muted: source.muted === true,
    sprayBottleEnabled: source.sprayBottleEnabled === true,
    cleanLanguage: source.cleanLanguage === true,
    autoStartNextPhase: source.autoStartNextPhase === true,
  };
}
