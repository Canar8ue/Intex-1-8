import { Router, type Request, type Response, type NextFunction } from "express";
import rateLimit from "express-rate-limit";
import { z } from "zod";
import type { MailStore } from "../db/mailStore.js";
import { processInboundMessage } from "../services/aiAgent.js";
import { sendMailViaSes } from "../services/mailTransport.js";
import { isSafeReplyTarget, scanPromptInjection, validateOutboundReply } from "../services/promptGuard.js";
import { classifyInboundSpam } from "../services/spamScanner.js";
import type { MailBox } from "../types/mail.js";

const contactLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 40,
  standardHeaders: true,
  legacyHeaders: false
});

function requireStaffWrite(req: Request, res: Response, next: NextFunction) {
  const role = String(req.header("x-srca-role") || "admin").toLowerCase();
  if (role === "viewer") {
    return res.status(403).json({ error: "Viewer role is read-only" });
  }
  return next();
}

const ContactSchema = z.object({
  inquiryType: z.string().min(1).max(40),
  name: z.string().min(1).max(120),
  email: z.string().email().max(180),
  phone: z.string().max(40).optional(),
  organizationAndRole: z.string().max(160).optional(),
  countryOrState: z.string().max(120).optional(),
  pillarsOfInterest: z.array(z.string()).default([]),
  supportTypes: z.array(z.string()).default([]),
  givingRange: z.string().max(80).optional(),
  universityAndProgram: z.string().max(160).optional(),
  message: z.string().min(1).max(6000),
  newsletterOptIn: z.boolean().optional(),
  consentToContact: z.boolean(),
  sourcePage: z.string().max(200).optional(),
  website: z.string().optional() // honeypot
});

const InboundSchema = z.object({
  accountAddress: z.string().email(),
  fromAddress: z.string().email(),
  fromName: z.string().max(140).optional(),
  subject: z.string().min(1).max(300),
  bodyText: z.string().min(1).max(20000),
  inReplyTo: z.string().max(300).optional().nullable(),
  referencesHeader: z.string().max(1000).optional().nullable(),
  sourceChannel: z.string().max(40).optional()
});

export function createMailRouter(getStore: () => Promise<MailStore>): Router {
  const router = Router();

  /**
   * Public website contact form ingestion -> routes directly into the right SRCA inbox.
   */
  router.post("/api/contact", contactLimiter, async (req, res) => {
    const parsed = ContactSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: "Invalid inquiry fields", details: parsed.error.flatten() });
    }
    const data = parsed.data;
    if (data.website && data.website.trim().length > 0) {
      return res.status(200).json({ ok: true, id: "INQ-IGNORED" });
    }
    if (!data.consentToContact) {
      return res.status(400).json({ error: "Consent to be contacted is required" });
    }

    const store = await getStore();
    const accountAddress =
      data.inquiryType === "university"
        ? "universities@solomonriseandcare.com"
        : data.inquiryType === "funder" || data.inquiryType === "business"
          ? "partnerships@solomonriseandcare.com"
          : "contact@solomonriseandcare.com";

    const formattedBody = [
      data.message.trim(),
      "",
      "--- Submission Details ---",
      `Type: ${data.inquiryType}`,
      data.organizationAndRole ? `Organization & Role: ${data.organizationAndRole}` : "",
      data.countryOrState ? `Location: ${data.countryOrState}` : "",
      data.phone ? `Phone: ${data.phone}` : "",
      data.givingRange ? `Giving Range: ${data.givingRange}` : "",
      data.universityAndProgram ? `University & Program: ${data.universityAndProgram}` : "",
      data.pillarsOfInterest.length ? `Pillars: ${data.pillarsOfInterest.join(", ")}` : "",
      data.supportTypes.length ? `Support: ${data.supportTypes.join(", ")}` : "",
      `Newsletter Opt-In: ${data.newsletterOptIn ? "Yes" : "No"}`,
      data.sourcePage ? `Source Page: ${data.sourcePage}` : ""
    ]
      .filter(Boolean)
      .join("\n");

    const subject = `[${data.inquiryType}] Inquiry from ${data.name}`;
    const [filters, isProtected] = await Promise.all([
      store.listSpamFilters(),
      store.isProtectedContact(data.email)
    ]);
    const spam = classifyInboundSpam({
      fromAddress: data.email,
      fromName: data.name,
      subject,
      bodyText: formattedBody,
      filters,
      isProtectedContact: isProtected
    });
    if (spam.matchedFilterId) {
      await store.incrementSpamFilterHit(spam.matchedFilterId);
    }

    const injection = scanPromptInjection({
      fromName: data.name,
      subject,
      body: formattedBody
    });

    const created = await store.createMessage({
      accountAddress,
      direction: "in",
      box: spam.box,
      fromAddress: data.email,
      fromName: data.name,
      toAddresses: accountAddress,
      subject,
      bodyText: formattedBody,
      sourceChannel: "contact_form",
      tags: [data.inquiryType],
      spamScore: spam.score,
      spamVerdict: spam.verdict,
      spamReasons: spam.reasons,
      injectionRisk: injection.risk,
      injectionReasons: injection.reasons
    });

    const aiOutcome = await processInboundMessage(store, created.id);
    const updated = await store.getMessage(created.id);

    return res.status(201).json({
      ok: true,
      id: created.id,
      accountAddress,
      message: updated ?? created,
      aiOutcome
    });
  });

  /**
   * Inbound email webhook / Admin inbound simulator endpoint.
   */
  router.post("/api/mail/inbound", contactLimiter, async (req, res) => {
    const parsed = InboundSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: "Invalid inbound payload", details: parsed.error.flatten() });
    }
    const payload = parsed.data;
    const store = await getStore();
    const account = await store.getAccount(payload.accountAddress);
    if (!account) {
      return res.status(404).json({ error: `Unknown SRCA inbox: ${payload.accountAddress}` });
    }

    const [threadKey, filters, isProtected] = await Promise.all([
      store.findThreadByReplyHeaders(payload.inReplyTo, payload.referencesHeader),
      store.listSpamFilters(),
      store.isProtectedContact(payload.fromAddress)
    ]);

    const spam = classifyInboundSpam({
      fromAddress: payload.fromAddress,
      fromName: payload.fromName,
      subject: payload.subject,
      bodyText: payload.bodyText,
      filters,
      isExistingThread: Boolean(threadKey),
      isProtectedContact: isProtected
    });
    if (spam.matchedFilterId) {
      await store.incrementSpamFilterHit(spam.matchedFilterId);
    }

    const injection = scanPromptInjection({
      fromName: payload.fromName,
      subject: payload.subject,
      body: payload.bodyText
    });

    const created = await store.createMessage({
      threadKey: threadKey ?? undefined,
      inReplyTo: payload.inReplyTo ?? null,
      referencesHeader: payload.referencesHeader ?? null,
      accountAddress: account.address,
      direction: "in",
      box: spam.box,
      fromAddress: payload.fromAddress,
      fromName: payload.fromName ?? "",
      toAddresses: account.address,
      subject: payload.subject,
      bodyText: payload.bodyText,
      sourceChannel: payload.sourceChannel ?? "email",
      spamScore: spam.score,
      spamVerdict: spam.verdict,
      spamReasons: spam.reasons,
      injectionRisk: injection.risk,
      injectionReasons: injection.reasons
    });

    const aiOutcome = await processInboundMessage(store, created.id);
    const updated = await store.getMessage(created.id);

    return res.status(201).json({
      ok: true,
      message: updated ?? created,
      aiOutcome
    });
  });

  router.get("/api/mail/accounts", async (_req, res) => {
    const store = await getStore();
    const [accounts, counts] = await Promise.all([
      store.listAccounts(),
      store.getMailboxCounts()
    ]);
    return res.json({ accounts, counts });
  });

  router.get("/api/mail/messages", async (req, res) => {
    const store = await getStore();
    const [messages, counts] = await Promise.all([
      store.listMessages({
        box: typeof req.query.box === "string" ? req.query.box : undefined,
        account: typeof req.query.account === "string" ? req.query.account : undefined,
        q: typeof req.query.q === "string" ? req.query.q : undefined,
        tag: typeof req.query.tag === "string" ? req.query.tag : undefined
      }),
      store.getMailboxCounts()
    ]);
    return res.json({ messages, counts });
  });

  router.get("/api/mail/messages/:id", async (req, res) => {
    const store = await getStore();
    const msg = await store.getMessage(String(req.params.id));
    if (!msg) return res.status(404).json({ error: "Message not found" });
    const thread = await store.getThread(msg.threadKey);
    return res.json({ message: msg, thread });
  });

  router.post("/api/mail/messages/:id/update", requireStaffWrite, async (req, res) => {
    const store = await getStore();
    const msg = await store.getMessage(String(req.params.id));
    if (!msg) return res.status(404).json({ error: "Message not found" });

    const body = (req.body ?? {}) as {
      box?: MailBox;
      isRead?: boolean;
      isStarred?: boolean;
      addTag?: string;
      removeTag?: string;
      humanReviewReason?: string;
    };

    let nextTags = [...msg.tags];
    if (body.addTag && !nextTags.includes(body.addTag)) {
      nextTags.push(body.addTag);
    }
    if (body.removeTag) {
      nextTags = nextTags.filter((t) => t !== body.removeTag);
    }

    const updated = await store.updateMessage(msg.id, {
      box: body.box ?? msg.box,
      isRead: typeof body.isRead === "boolean" ? body.isRead : msg.isRead,
      isStarred: typeof body.isStarred === "boolean" ? body.isStarred : msg.isStarred,
      tags: nextTags,
      humanReviewReason:
        typeof body.humanReviewReason === "string"
          ? body.humanReviewReason
          : msg.humanReviewReason
    });

    if (body.box === "inbox" && msg.box === "spam") {
      await store.updateMessage(msg.id, { spamVerdict: "user-ham", spamScore: 0 });
    } else if (body.box === "spam" && msg.box !== "spam") {
      await store.updateMessage(msg.id, { spamVerdict: "user-spam" });
    }

    return res.json({ message: updated });
  });

  router.post("/api/mail/messages/:id/reply", requireStaffWrite, async (req, res) => {
    const store = await getStore();
    const msg = await store.getMessage(String(req.params.id));
    if (!msg) return res.status(404).json({ error: "Message not found" });

    const bodyText = String(req.body?.bodyText || "").trim();
    if (!bodyText) return res.status(400).json({ error: "Reply body cannot be empty" });

    const accounts = await store.listAccounts();
    const own = new Set(accounts.map((a) => a.address.toLowerCase()));
    const safe = isSafeReplyTarget(msg.fromAddress, msg.accountAddress, own, "inbox");
    if (!safe.safe) {
      return res.status(400).json({ error: safe.reason });
    }

    const kb = await store.listKnowledgeBase();
    const kbText = kb.map((k) => `${k.title}\n${k.content}`).join("\n");
    const check = validateOutboundReply(bodyText, kbText);
    if (!check.ok) {
      return res.status(400).json({ error: check.reason });
    }

    const subject = /^re:/i.test(msg.subject) ? msg.subject : `Re: ${msg.subject}`;
    const refs = [msg.referencesHeader, msg.messageIdHeader].filter(Boolean).join(" ");
    const delivery = await sendMailViaSes({
      fromAddress: msg.accountAddress,
      toAddress: msg.fromAddress,
      subject,
      bodyText,
      inReplyTo: msg.messageIdHeader,
      referencesHeader: refs,
      isAutoReply: false
    });

    const sent = await store.createMessage({
      threadKey: msg.threadKey,
      messageIdHeader: delivery.messageIdHeader,
      inReplyTo: msg.messageIdHeader,
      referencesHeader: refs,
      accountAddress: msg.accountAddress,
      direction: "out",
      box: "sent",
      fromAddress: msg.accountAddress,
      fromName: "SRCA Team",
      toAddresses: msg.fromAddress,
      subject,
      bodyText,
      sourceChannel: "staff_reply",
      isRead: true,
      via: "manual"
    });

    // If replying from human_review or spam, mark addressed and return thread to inbox
    if (msg.box === "human_review" || msg.box === "spam") {
      await store.updateMessage(msg.id, {
        box: "inbox",
        isRead: true,
        aiTriageLabel: "Human Replied"
      });
    } else {
      await store.updateMessage(msg.id, { isRead: true });
    }

    await store.appendAuditLog({
      eventType: "reply_sent",
      actor: String(req.header("x-srca-actor") || "Staff"),
      messageId: msg.id,
      detail: `Manual reply sent from ${msg.accountAddress} to ${msg.fromAddress} (${delivery.mode})`
    });

    return res.status(201).json({ sent, delivery });
  });

  router.post("/api/mail/compose", requireStaffWrite, async (req, res) => {
    const schema = z.object({
      fromAddress: z.string().email(),
      toAddress: z.string().email(),
      subject: z.string().min(1).max(300),
      bodyText: z.string().min(1).max(16000)
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: "Invalid compose fields" });
    }
    const { fromAddress, toAddress, subject, bodyText } = parsed.data;
    const store = await getStore();
    const account = await store.getAccount(fromAddress);
    if (!account) {
      return res.status(400).json({ error: `Unknown sending inbox: ${fromAddress}` });
    }

    const delivery = await sendMailViaSes({
      fromAddress: account.address,
      toAddress,
      subject,
      bodyText
    });

    const sent = await store.createMessage({
      messageIdHeader: delivery.messageIdHeader,
      accountAddress: account.address,
      direction: "out",
      box: "sent",
      fromAddress: account.address,
      fromName: account.displayName,
      toAddresses: toAddress,
      subject,
      bodyText,
      sourceChannel: "compose",
      isRead: true,
      via: "manual"
    });

    return res.status(201).json({ sent, delivery });
  });

  router.get("/api/mail/drafts", async (_req, res) => {
    const store = await getStore();
    const drafts = await store.listDrafts();
    return res.json({ drafts });
  });

  router.post("/api/mail/drafts", requireStaffWrite, async (req, res) => {
    const store = await getStore();
    const draft = await store.upsertDraft({
      id: typeof req.body?.id === "string" ? req.body.id : undefined,
      accountAddress: String(req.body?.accountAddress || "contact@solomonriseandcare.com"),
      replyToMessageId:
        typeof req.body?.replyToMessageId === "string" ? req.body.replyToMessageId : null,
      toAddress: String(req.body?.toAddress || ""),
      subject: String(req.body?.subject || ""),
      bodyText: String(req.body?.bodyText || ""),
      createdBy: String(req.header("x-srca-actor") || "staff")
    });
    return res.json({ draft });
  });

  router.delete("/api/mail/drafts/:id", requireStaffWrite, async (req, res) => {
    const store = await getStore();
    const ok = await store.deleteDraft(String(req.params.id));
    return res.json({ deleted: ok });
  });

  router.get("/api/mail/knowledge-base", async (_req, res) => {
    const store = await getStore();
    const entries = await store.listKnowledgeBase();
    return res.json({ entries });
  });

  router.post("/api/mail/knowledge-base", requireStaffWrite, async (req, res) => {
    const schema = z.object({
      id: z.string().optional(),
      category: z.string().min(1).max(80),
      title: z.string().min(1).max(160),
      content: z.string().min(1).max(4000),
      isPublic: z.boolean().optional()
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: "Invalid knowledge base entry" });

    const store = await getStore();
    const saved = await store.upsertKnowledgeEntry(parsed.data);
    await store.appendAuditLog({
      eventType: "kb_updated",
      actor: String(req.header("x-srca-actor") || "Admin"),
      detail: `Saved KB entry ${saved.id} (${saved.title})`
    });
    return res.json({ entry: saved });
  });

  router.delete("/api/mail/knowledge-base/:id", requireStaffWrite, async (req, res) => {
    const store = await getStore();
    const deleted = await store.deleteKnowledgeEntry(String(req.params.id));
    return res.json({ deleted });
  });

  router.get("/api/mail/spam-filters", async (_req, res) => {
    const store = await getStore();
    const filters = await store.listSpamFilters();
    return res.json({ filters });
  });

  router.post("/api/mail/spam-filters", requireStaffWrite, async (req, res) => {
    const schema = z.object({
      kind: z.enum(["allow", "block"]),
      field: z.enum(["from", "domain", "subject", "body", "any"]),
      pattern: z.string().min(1).max(160)
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: "Invalid filter rule" });
    const store = await getStore();
    const filter = await store.createSpamFilter(parsed.data);
    return res.status(201).json({ filter });
  });

  router.delete("/api/mail/spam-filters/:id", requireStaffWrite, async (req, res) => {
    const store = await getStore();
    const deleted = await store.deleteSpamFilter(String(req.params.id));
    return res.json({ deleted });
  });

  return router;
}
