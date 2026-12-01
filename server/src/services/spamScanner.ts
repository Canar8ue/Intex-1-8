import type { SpamFilterRule, SpamReason } from "../types/mail.js";

export const DEFAULT_SPAM_THRESHOLD = 6;

const SUSPICIOUS_TLDS = new Set([
  "top", "xyz", "click", "link", "work", "loan", "zip", "mov", "country", "stream",
  "gq", "cf", "ml", "tk", "ga", "icu", "cam", "rest", "bar", "best", "monster",
  "quest", "buzz", "sbs", "surf", "casa", "cfd", "sale", "online", "site", "store"
]);

const URL_SHORTENERS = new Set([
  "bit.ly", "tinyurl.com", "t.co", "goo.gl", "ow.ly", "is.gd", "buff.ly", "rebrand.ly",
  "cutt.ly", "shorturl.at", "rb.gy", "t.ly", "tiny.cc", "lnkd.in"
]);

const PATTERNS: [RegExp, number, string, string][] = [
  [
    /\b(?:verify|confirm|update|validate)\s+(?:your|the)\s+(?:account|identity|password|billing|card)\b/i,
    4,
    "content.phishing",
    "Asks recipient to verify account or credentials"
  ],
  [
    /\b(?:unclaimed|inheritance|beneficiary|next of kin|lottery|jackpot|you have won)\b/i,
    5,
    "content.lure",
    "Inheritance or lottery lure language"
  ],
  [
    /\b(?:seo|backlinks?|link building|guest post|domain authority|dofollow)\b/i,
    4,
    "content.seo",
    "Unsolicited SEO or backlink pitch"
  ],
  [
    /\b(?:increase|boost|double)\s+your\s+(?:sales|traffic|rankings?|leads)\b/i,
    3,
    "content.growth",
    "Mass marketing growth template"
  ],
  [
    /\b(?:bitcoin|btc|usdt|crypto(?:currency)?)\b[\s\S]{0,40}\b(?:invest|trading|wallet|seed phrase|profit)\b/i,
    4,
    "content.crypto",
    "Cryptocurrency or wallet pitch"
  ],
  [
    /\b(?:no prescription|viagra|cialis|pharmacy|weight loss pills|casino|sportsbook)\b/i,
    5,
    "content.banned",
    "High-risk pharmacy or gambling offer"
  ],
  [
    /\b(?:dear sir\/madam|to whom it may concern|dear business owner)\b/i,
    2,
    "content.generic",
    "Generic bulk salutation"
  ]
];

function splitAddress(address: string): { local: string; domain: string } {
  const clean = String(address || "").trim().toLowerCase();
  const at = clean.lastIndexOf("@");
  if (at === -1) return { local: clean, domain: "" };
  return { local: clean.slice(0, at), domain: clean.slice(at + 1).replace(/[>),\s].*$/, "") };
}

function matchesRule(
  rule: SpamFilterRule,
  input: { fromAddress: string; subject: string; bodyText: string }
): boolean {
  if (!rule.isEnabled) return false;
  const { domain } = splitAddress(input.fromAddress);
  const haystack =
    rule.field === "from"
      ? input.fromAddress
      : rule.field === "domain"
        ? domain
        : rule.field === "subject"
          ? input.subject
          : rule.field === "body"
            ? input.bodyText
            : `${input.fromAddress}\n${input.subject}\n${input.bodyText}`;
  return haystack.toLowerCase().includes(rule.pattern.toLowerCase());
}

export function classifyInboundSpam(input: {
  fromAddress: string;
  fromName?: string;
  subject: string;
  bodyText: string;
  ownDomains?: string[];
  filters?: SpamFilterRule[];
  isExistingThread?: boolean;
  isProtectedContact?: boolean;
  auth?: { spf?: string; dkim?: string; dmarc?: string };
}): {
  box: "inbox" | "spam";
  score: number;
  verdict: string;
  reasons: SpamReason[];
  matchedFilterId?: string;
} {
  const filters = input.filters ?? [];
  for (const rule of filters) {
    if (rule.kind === "allow" && matchesRule(rule, input)) {
      return {
        box: "inbox",
        score: 0,
        verdict: "filter-allow",
        reasons: [{ code: "filter.allow", weight: 0, detail: `Allowed by rule: ${rule.pattern}` }],
        matchedFilterId: rule.id
      };
    }
  }
  for (const rule of filters) {
    if (rule.kind === "block" && matchesRule(rule, input)) {
      return {
        box: "spam",
        score: 20,
        verdict: "filter-block",
        reasons: [{ code: "filter.block", weight: 20, detail: `Blocked by rule: ${rule.pattern}` }],
        matchedFilterId: rule.id
      };
    }
  }

  if (input.isProtectedContact) {
    return {
      box: "inbox",
      score: 0,
      verdict: "guard-contact",
      reasons: [{ code: "guard.contact", weight: 0, detail: "Protected contact we have emailed before" }]
    };
  }
  if (input.isExistingThread) {
    return {
      box: "inbox",
      score: 0,
      verdict: "guard-thread",
      reasons: [{ code: "guard.thread", weight: 0, detail: "Reply in an existing conversation" }]
    };
  }

  const reasons: SpamReason[] = [];
  let score = 0;

  const { domain } = splitAddress(input.fromAddress);
  const tld = domain.split(".").pop() || "";
  if (!domain) {
    score += 5;
    reasons.push({ code: "from.invalid", weight: 5, detail: "Sender address is missing a valid domain" });
  } else if (SUSPICIOUS_TLDS.has(tld)) {
    score += 3;
    reasons.push({ code: "from.tld", weight: 3, detail: `High-abuse top-level domain (.${tld})` });
  }

  // Lookalike check for solomonriseandcare.com
  for (const own of input.ownDomains ?? ["solomonriseandcare.com"]) {
    const ownBase = own.split(".")[0];
    const senderBase = domain.split(".")[0];
    if (domain !== own && senderBase === ownBase) {
      score += 6;
      reasons.push({ code: "from.lookalike", weight: 6, detail: `Lookalike domain (${domain})` });
    }
  }

  if (input.auth?.dmarc === "fail") {
    score += 5;
    reasons.push({ code: "auth.dmarc", weight: 5, detail: "DMARC authentication failed" });
  }
  if (input.auth?.spf === "fail") {
    score += 4;
    reasons.push({ code: "auth.spf", weight: 4, detail: "SPF check failed" });
  }
  if (input.auth?.dkim === "fail") {
    score += 3;
    reasons.push({ code: "auth.dkim", weight: 3, detail: "DKIM signature failed" });
  }

  const combined = `${input.subject}\n${input.bodyText}`;
  for (const [regex, weight, code, detail] of PATTERNS) {
    if (regex.test(combined)) {
      score += weight;
      reasons.push({ code, weight, detail });
    }
  }

  const urls = combined.match(/https?:\/\/[^\s)>\]"']+/gi) ?? [];
  if (urls.length >= 6) {
    score += 3;
    reasons.push({ code: "content.links", weight: 3, detail: `Excessive link count (${urls.length})` });
  }
  for (const u of urls) {
    try {
      const host = new URL(u).hostname.toLowerCase();
      if (URL_SHORTENERS.has(host)) {
        score += 3;
        reasons.push({ code: "content.shortener", weight: 3, detail: `Contains URL shortener (${host})` });
        break;
      }
    } catch {
      // Ignore malformed URLs
    }
  }

  const isSpam = score >= DEFAULT_SPAM_THRESHOLD;
  return {
    box: isSpam ? "spam" : "inbox",
    score,
    verdict: isSpam ? "auto" : "clean",
    reasons
  };
}
