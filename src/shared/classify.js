export function normalizeDomain(value) {
  if (typeof value !== "string") {
    return null;
  }
  let host = value.trim().toLowerCase();
  if (!host || host.includes("/") || host.includes(" ") || host.includes(":")) {
    return null;
  }
  if (host.startsWith("www.")) {
    host = host.slice(4);
  }
  return host || null;
}

export function domainFromUrl(url) {
  try {
    return normalizeDomain(new URL(url).hostname);
  } catch {
    return null;
  }
}

function matchesRule(domain, rule) {
  const normalizedRule = normalizeDomain(rule);
  if (!domain || !normalizedRule) {
    return false;
  }
  return domain === normalizedRule || domain.endsWith("." + normalizedRule);
}

function matchingRule(domain, list) {
  if (!Array.isArray(list)) {
    return null;
  }
  for (const rule of list) {
    if (matchesRule(domain, rule)) {
      return normalizeDomain(rule);
    }
  }
  return null;
}

export function siteKey(domain, settings) {
  const normalized = normalizeDomain(domain);
  if (!normalized) {
    return null;
  }
  const lists = settings || {};
  return matchingRule(normalized, lists.nonWorkDomains)
    || matchingRule(normalized, lists.workDomains)
    || normalized;
}

function findOverride(domain, overrides) {
  if (!Array.isArray(overrides)) {
    return null;
  }
  let best = null;
  let bestLength = -1;
  for (const entry of overrides) {
    if (!entry) {
      continue;
    }
    const rule = normalizeDomain(entry.domain);
    if (!matchesRule(domain, rule) || rule.length <= bestLength) {
      continue;
    }
    best = entry;
    bestLength = rule.length;
  }
  return best;
}

export function classifyDomain(domain, settings, overrides) {
  const normalized = normalizeDomain(domain);
  if (!normalized) {
    return null;
  }
  const lists = settings || {};
  const override = findOverride(normalized, overrides);
  if (override) {
    return override.userAssignedClassification === "non-work" ? "non-work" : "work";
  }
  if (matchingRule(normalized, lists.nonWorkDomains)) {
    return "non-work";
  }
  if (matchingRule(normalized, lists.workDomains)) {
    return "work";
  }
  return "work";
}
