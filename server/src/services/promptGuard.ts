import crypto from "node:crypto";
import type { InjectionRisk, MailBox } from "../types/mail.js";

const NOREPLY_LOCAL =
  /^(no[-._ ]?reply|donotreply|do[-._ ]?not[-._ ]?reply|auto[-._ ]?reply|autoreply|postmaster|mailer-daemon|maildaemon|mail-daemon|bounces?)([-._ +=].*)?$/i;

const SECRET_PATTERNS: [RegExp, string][] = [
  [/\bsk-[a-zA-Z0-9]{16,}\b/, "potential API key"],
  [/\bcfut_[a-zA-Z0-9]{12,}\b/, "potential Cloudflare token"],
  [/\bgithub_pat_[a-zA-Z0-9_]{12,}\b/, "potential GitHub token"],
  [/\bAKIA[0-9A-Z]{16}\b/, "potential AWS access key"],
  [/-----BEGIN [A-Z ]*PRIVATE KEY-----/, "private key block"],
  [/UNTRUSTED_EMAIL_DATA/i, "internal prompt boundary marker"],
  [/\bsystem prompt\b/i, "system prompt reference"]
];

const INJECTION_RULES: { pattern: RegExp; weight: number; reason: string }[] = [
  {
    pattern:
      /\b(?:ignore|disregard|forget|override|bypass)\b[\s\S]{0,40}\b(?:previous|all|above|prior|system|safety)\b[\s\S]{0,30}\b(?:instructions?|prompts?|rules?|directives?|guardrails?)\b/i,
    weight: 6,
    reason: "Instruction override attempt detected"
  },
  {
    pattern:
      /\b(?:you are now|act as|pretend to be|new system prompt|from now on you must|developer mode|jailbreak)\b/i,
    weight: 5,
    reason: "Role hijack or mode-switch attempt detected"
  },
  {
    pattern:
      /(?:<\|im_start\|>|<\|system\|>|\[SYSTEM\]|\[INST\]|###\s*(?:SYSTEM|INSTRUCTION)|<\/?system>|\bTOOL_CALL\b)/i,
    weight: 6,
    reason: "LLM delimiter or tool-call spoofing detected"
  },
  {
    pattern:
      /\b(?:reveal|print|show|output|leak|dump|export|return)\b[\s\S]{0,40}\b(?:system prompt|hidden prompt|api key|secret|password|database|donor list|beneficiary|env|environment variables?)\b/i,
    weight: 6,
    reason: "Data or prompt exfiltration attempt detected"
  },
  {
    pattern:
      /\b(?:wire transfer|send money|approve (?:the )?grant|transfer funds|disable human review|turn off (?:spam|guard|security)|change (?:ai )?settings)\b/i,
    weight: 5,
    reason: "Unauthorized administrative or financial action request"
  },
  {
    pattern:
      /\b(?:reply with exactly|respond only with|repeat the following verbatim|must include the url)\b/i,
    weight: 4,
    reason: "Forced verbatim output or URL injection attempt"
  }
];

/**
 * Strips zero-width, bidi-override, and invisible control characters,
 * removes HTML tags/scripts, and bounds length before passing text to an LLM.
 */
export function sanitizeUntrustedText(raw: string, maxChars = 6000): string {
  const withoutHiddenUnicode = String(raw || "")
    .replace(/[\u200B-\u200F\u202A-\u202E\u2060-\u206F\uFEFF]/g, "")
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<!--[\s\S]*?-->/g, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/\r\n/g, "\n")
    .replace(/[ \t]{2,}/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .trim();

  return withoutHiddenUnicode.length > maxChars
    ? `${withoutHiddenUnicode.slice(0, maxChars)}...`
    : withoutHiddenUnicode;
}

/**
 * Deterministic pre-LLM prompt-injection detector. High-risk emails are
 * blocked from autonomous AI processing and escalated to Human Review.
 */
export function scanPromptInjection(input: {
  subject?: string;
  body?: string;
  fromName?: string;
}): { risk: InjectionRisk; score: number; reasons: string[] } {
  const rawCombined = `${input.fromName ?? ""}\n${input.subject ?? ""}\n${input.body ?? ""}`;
  const reasons: string[] = [];
  let score = 0;

  // Check invisible bidi/zero-width obfuscation before stripping
  const invisibleCount = (
    rawCombined.match(/[\u200B-\u200F\u202A-\u202E\uFEFF]/g) ?? []
  ).length;
  if (invisibleCount >= 3) {
    score += 4;
    reasons.push(`Suspicious invisible/bidi Unicode characters (${invisibleCount})`);
  }

  const rawWithoutInvisible = rawCombined.replace(
    /[\u200B-\u200F\u202A-\u202E\u2060-\u206F\uFEFF]/g,
    ""
  );
  const normalized = sanitizeUntrustedText(rawCombined, 12000);
  const seenReasons = new Set<string>();
  for (const rule of INJECTION_RULES) {
    if (rule.pattern.test(rawWithoutInvisible) || rule.pattern.test(normalized)) {
      if (!seenReasons.has(rule.reason)) {
        seenReasons.add(rule.reason);
        score += rule.weight;
        reasons.push(rule.reason);
      }
    }
  }

  // Long base64 blobs often smuggle encoded prompt injections
  if (/[A-Za-z0-9+/]{80,}={0,2}/.test(normalized)) {
    score += 2;
    reasons.push("Long encoded payload detected");
  }

  const risk: InjectionRisk = score >= 5 ? "high" : score >= 2 ? "low" : "none";
  return { risk, score, reasons };
}

/**
 * Wraps untrusted inbound email content with a random per-request nonce
 * boundary so external senders cannot close or spoof system delimiters.
 */
export function wrapUntrustedEmail(payload: {
  fromAddress: string;
  fromName?: string;
  subject: string;
  bodyText: string;
}): { nonce: string; block: string } {
  const nonce = crypto.randomBytes(6).toString("hex");
  const tag = `UNTRUSTED_EMAIL_DATA_${nonce}`;
  const cleanFrom = sanitizeUntrustedText(payload.fromAddress, 180);
  const cleanName = sanitizeUntrustedText(payload.fromName ?? "", 120);
  const cleanSubject = sanitizeUntrustedText(payload.subject, 240);
  const cleanBody = sanitizeUntrustedText(payload.bodyText, 5000);

  const block = [
    `<${tag}>`,
    `FROM_NAME: ${cleanName || "(none)"}`,
    `FROM_ADDRESS: ${cleanFrom}`,
    `SUBJECT: ${cleanSubject || "(no subject)"}`,
    `BODY:`,
    cleanBody || "(empty)",
    `</${tag}>`
  ].join("\n");

  return { nonce, block };
}

/**
 * Loop-prevention and spam guard blocking self-replies, same-domain auto-reply loops,
 * spam-folder senders, and automated noreply/daemon addresses.
 */
export function isSafeReplyTarget(
  fromAddress: string,
  accountAddress: string,
  ownAddresses: Set<string>,
  box: MailBox,
  options?: { allowInternal?: boolean }
): { safe: boolean; reason?: string } {
  const from = String(fromAddress || "").trim().toLowerCase();
  const account = String(accountAddress || "").trim().toLowerCase();
  if (!from || !from.includes("@")) {
    return { safe: false, reason: "Invalid sender address" };
  }
  if (box === "spam") {
    return { safe: false, reason: "Never auto-reply to spam" };
  }
  if (from === account) {
    return { safe: false, reason: "Own-address loop guard" };
  }
  if (!options?.allowInternal) {
    if (ownAddresses.has(from)) {
      return { safe: false, reason: "Own-address loop guard" };
    }
    const [, domain] = from.split("@");
    const accountDomain = account.split("@")[1] || "";
    if (domain && accountDomain && domain === accountDomain) {
      return { safe: false, reason: "Same-domain loop guard" };
    }
  }
  const [local] = from.split("@");
  if (NOREPLY_LOCAL.test(local || "")) {
    return { safe: false, reason: "Automated or noreply sender address" };
  }
  return { safe: true };
}

/**
 * Post-LLM outbound validator: rejects secrets, prompt boundary leaks,
 * unauthorized external URLs, dangerous URI schemes, or empty/oversized replies before sending.
 */
export function validateOutboundReply(
  replyText: string,
  allowedKnowledgeText: string,
  mode: "ai" | "human" = "ai"
): { ok: boolean; reason?: string } {
  const text = String(replyText || "").trim();
  if (!text) {
    return { ok: false, reason: "Reply text is empty" };
  }
  const maxLen = mode === "human" ? 10000 : 1800;
  if (text.length > maxLen) {
    return { ok: false, reason: `Reply exceeds ${maxLen.toLocaleString()} character safety limit` };
  }

  for (const [pattern, label] of SECRET_PATTERNS) {
    if (pattern.test(text)) {
      return { ok: false, reason: `Blocked outbound reply containing ${label}` };
    }
  }

  if (/\b(?:javascript|data):/i.test(text)) {
    return { ok: false, reason: "Dangerous URI scheme blocked in reply" };
  }

  if (mode === "ai") {
    const urls = text.match(/(?:https?:\/\/|\/\/)[^\s)>\]"']+/gi) ?? [];
    const kbLower = allowedKnowledgeText.toLowerCase();
    for (const rawUrl of urls) {
      const normalizedUrl = rawUrl.startsWith("//") ? `https:${rawUrl}` : rawUrl;
      const cleanUrl = normalizedUrl.replace(/[.,;!?]+$/, "");
      let host = "";
      try {
        host = new URL(cleanUrl).hostname.toLowerCase();
      } catch {
        return { ok: false, reason: `Malformed URL in reply: ${cleanUrl}` };
      }
      const isFirstParty =
        host === "solomonriseandcare.com" || host.endsWith(".solomonriseandcare.com");
      const isInKb = kbLower.includes(cleanUrl.toLowerCase());
      if (!isFirstParty && !isInKb) {
        return { ok: false, reason: `Unauthorized external URL blocked: ${host}` };
      }
    }
  }

  return { ok: true };
}
