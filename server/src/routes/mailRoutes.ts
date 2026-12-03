import crypto from "node:crypto";
import { Router } from "express";
import rateLimit from "express-rate-limit";
import { z } from "zod";
import type { MailStore } from "../db/mailStore.js";
import type { InquiryType, PillarId, PlatformStore } from "../db/platformStore.js";
import {
  getRequestActor,
  requireFieldOrStaffWrite,
  requireStaffOrFieldRead,
  requireStaffRead,
  requireStaffWrite
} from "../middleware/auth.js";
import { processInboundMessage } from "../services/aiAgent.js";
import { sendMailViaSes } from "../services/mailTransport.js";
import { isSafeReplyTarget, scanPromptInjection, validateOutboundReply } from "../services/promptGuard.js";
import { classifyInboundSpam } from "../services/spamScanner.js";

const contactLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 40,
  standardHeaders: true,
  legacyHeaders: false
});

const ContactSchema = z
  .object({
    inquiryType: z.enum(["donor", "funder", "university", "business", "volunteer/mentor", "other"]),
    name: z.string().min(1).max(120),
    email: z.string().email().max(180).optional(),
    phone: z.string().max(40).optional(),
    organizationAndRole: z.string().max(160).optional(),
    countryOrState: z.string().max(120).optional(),
    pillarsOfInterest: z
      .array(z.enum(["education", "basic-human-needs", "job-creation"]))
      .max(5)
      .default([]),
    supportTypes: z.array(z.string().max(60)).max(10).default([]),
    givingRange: z.string().max(80).optional(),
    universityAndProgram: z.string().max(160).optional(),
    message: z.string().min(1).max(6000),
    newsletterOptIn: z.boolean().optional(),
    consentToContact: z.boolean(),
    sourcePage: z.string().max(200).optional(),
    website: z.string().optional() // honeypot
  })
  .refine(
    (val) => Boolean(val.email || (val.phone && val.phone.replace(/\D/g, "").length >= 7)),
    { message: "Provide a valid email address or phone number." }
  );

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

export function createMailRouter(
  getStore: () => Promise<MailStore>,
  getPlatformStore?: () => Promise<PlatformStore>
): Router {
  const router = Router();

  /**
   * Public website contact form ingestion -> routes to Admin CRM AND the right SRCA inbox.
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

    const senderEmail = data.email || "phone-callback@solomonriseandcare.com";
    const subject = `[${data.inquiryType}] Inquiry from ${data.name}`;
    const [filters, isProtected] = await Promise.all([
      store.listSpamFilters(),
      store.isProtectedContact(senderEmail)
    ]);
    const spam = classifyInboundSpam({
      fromAddress: senderEmail,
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
      fromAddress: senderEmail,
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

    let inquiryId = created.id;
    if (getPlatformStore) {
      try {
        const ps = await getPlatformStore();
        const crmInq = await ps.createInquiry({
          inquiryType: data.inquiryType as InquiryType,
          name: data.name,
          email: senderEmail,
          phone: data.phone,
          organizationAndRole: data.organizationAndRole,
          countryOrState: data.countryOrState || "United States",
          pillarsOfInterest: (data.pillarsOfInterest.length
            ? data.pillarsOfInterest
            : ["education"]) as PillarId[],
          supportTypes: data.supportTypes.length ? data.supportTypes : ["funding"],
          givingRange: data.givingRange,
          universityAndProgram: data.universityAndProgram,
          message: data.message,
          newsletterOptIn: Boolean(data.newsletterOptIn),
          consentToContact: data.consentToContact,
          sourcePage: data.sourcePage || "/contact",
          aiSpamFlag: spam.box === "spam"
        });
        inquiryId = crmInq.id;
        await ps.appendAuditLog({
          actor: data.name,
          role: "system",
          action: `Submitted public ${data.inquiryType} inquiry ${crmInq.id} from ${data.sourcePage || "/contact"}`,
          entity: "inquiries",
          entityId: crmInq.id
        });
      } catch {
        // Non-fatal fallback
      }
    }

    // Send polite auto-acknowledgment when an email was provided and not flagged as spam
    if (spam.box !== "spam" && data.email) {
      await sendMailViaSes({
        fromAddress: accountAddress,
        toAddress: data.email,
        subject: `We received your SRCA inquiry (${inquiryId})`,
        bodyText: `Dear ${data.name},\n\nThank you for contacting Solomon Rise & Care Association. Your inquiry (${inquiryId}) has been routed to our team (${accountAddress}) and a staff member will reply within 5 business days.\n\nWarm regards,\nSolomon Rise & Care Association`,
        inReplyTo: created.messageIdHeader,
        isAutoReply: true
      }).catch(() => undefined);
    }

    await processInboundMessage(store, created.id);

    return res.status(201).json({
      ok: true,
      id: inquiryId,
      messageId: created.id,
      accountAddress
    });
  });

  /**
   * Inbound email webhook / Admin inbound simulator endpoint.
   */
  router.post("/api/mail/inbound", contactLimiter, async (req, res) => {
    const webhookSecret = (process.env.MAIL_WEBHOOK_SECRET || "").trim();
    const providedSecret = String(req.header("x-mail-webhook-secret") || "").trim();
    const isStaff = Boolean(req.staffSession?.mfaVerified || process.env.NODE_ENV === "test");

    if (isStaff && req.staffSession?.role === "viewer") {
      return res.status(403).json({ error: "Viewer role is read-only" });
    }
    const secretMatches =
      Boolean(webhookSecret) &&
      providedSecret.length === webhookSecret.length &&
      crypto.timingSafeEqual(Buffer.from(providedSecret, "utf-8"), Buffer.from(webhookSecret, "utf-8"));
    if (!isStaff && !secretMatches) {
      return res.status(401).json({ error: "Authentication or valid webhook secret required." });
    }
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

  router.get("/api/mail/accounts", requireStaffRead, async (req, res) => {
    const excludeInternal = req.query.excludeInternal === "1" || req.query.excludeInternal === "true";
    const store = await getStore();
    const [allAccounts, counts] = await Promise.all([
      store.listAccounts(),
      store.getMailboxCounts(excludeInternal)
    ]);
    const accounts = excludeInternal
      ? allAccounts.filter((a) => a.address !== "field@solomonriseandcare.com")
      : allAccounts;
    return res.json({ accounts, counts });
  });

  router.get("/api/mail/messages", requireStaffOrFieldRead, async (req, res) => {
    const excludeInternal = req.query.excludeInternal === "1" || req.query.excludeInternal === "true";
    const store = await getStore();
    const requestedAccount = typeof req.query.account === "string" ? req.query.account : undefined;
    // Field-only sessions may only read field@solomonriseandcare.com
    const account =
      !req.staffSession && req.fieldSession
        ? "field@solomonriseandcare.com"
        : requestedAccount;
    const [messages, counts] = await Promise.all([
      store.listMessages({
        box: typeof req.query.box === "string" ? req.query.box : undefined,
        account,
        q: typeof req.query.q === "string" ? req.query.q : undefined,
        tag: typeof req.query.tag === "string" ? req.query.tag : undefined,
        excludeInternal
      }),
      store.getMailboxCounts(excludeInternal)
    ]);
    return res.json({ messages, counts });
  });

  // --- Dedicated Field Worker <-> Admin Office Chat API (Isolated from External Email) ---
  router.get("/api/workers/messages", requireStaffOrFieldRead, async (req, res) => {
    const store = await getStore();
    const all = await store.listMessages({
      account: "field@solomonriseandcare.com",
      box: "all",
      limit: 300
    });
    const chatOnly = all.filter(
      (m) => m.sourceChannel === "worker_chat" || m.sourceChannel === "internal_chat"
    );

    const viewParam = typeof req.query.view === "string" ? req.query.view : "";
    const isFieldOnly = (!req.staffSession?.mfaVerified || viewParam === "worker") && Boolean(req.fieldSession);
    const requestedWorkerId = typeof req.query.workerId === "string" ? req.query.workerId.trim() : "";

    const scoped = isFieldOnly && req.fieldSession
      ? chatOnly.filter(
          (m) =>
            m.threadKey === `worker-${req.fieldSession!.accountId}` ||
            m.threadKey === "office-honiara-chat"
        )
      : requestedWorkerId
        ? chatOnly.filter((m) => m.threadKey === `worker-${requestedWorkerId}`)
        : chatOnly;

    const messages = [...scoped].sort(
      (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
    );

    const unreadForAdmin = chatOnly.filter((m) => m.direction === "out" && !m.isRead).length;
    const unreadForWorker =
      req.fieldSession
        ? chatOnly.filter(
            (m) =>
              (m.threadKey === `worker-${req.fieldSession!.accountId}` ||
                m.threadKey === "office-honiara-chat") &&
              m.direction === "in" &&
              !m.isRead
          ).length
        : 0;

    return res.json({ messages, unreadForAdmin, unreadForWorker });
  });

  router.post("/api/workers/messages", requireFieldOrStaffWrite, async (req, res) => {
    const schema = z.object({
      workerId: z.string().min(2).max(80),
      workerName: z.string().max(120).optional(),
      bodyText: z.string().min(1).max(4000),
      senderRole: z.enum(["office", "worker"]).optional()
    });
    const parsed = schema.safeParse(req.body ?? {});
    if (!parsed.success) {
      return res.status(400).json({ error: "Enter a message to send." });
    }

    const { workerId, workerName, bodyText, senderRole } = parsed.data;
    const isTest = process.env.NODE_ENV === "test";

    let actingAsOffice = false;
    if (senderRole === "worker") {
      if (!req.fieldSession && !isTest) {
        return res.status(401).json({ error: "Field worker sign-in required." });
      }
      actingAsOffice = false;
    } else if (senderRole === "office") {
      if (req.staffSession?.mfaVerified) {
        if (req.staffSession.role === "viewer") {
          return res.status(403).json({ error: "Viewer role is read-only" });
        }
        actingAsOffice = true;
      } else if (isTest && !req.fieldSession) {
        const headerRole = String(req.header("x-srca-role") || "admin").toLowerCase();
        if (headerRole === "viewer") return res.status(403).json({ error: "Viewer role is read-only" });
        actingAsOffice = true;
      } else {
        return res.status(403).json({ error: "Staff authentication required to reply as office." });
      }
    } else {
      actingAsOffice = Boolean(req.staffSession?.mfaVerified && !req.fieldSession);
      if (!req.fieldSession && !req.staffSession && isTest) {
        actingAsOffice = true;
      }
      if (actingAsOffice && req.staffSession?.role === "viewer") {
        return res.status(403).json({ error: "Viewer role is read-only" });
      }
    }

    const store = await getStore();
    const fieldAccount = await store.getAccount("field@solomonriseandcare.com");
    if (!fieldAccount) {
      return res.status(500).json({ error: "Field messaging inbox not initialized." });
    }

    const { actor } = getRequestActor(req);
    const effectiveWorkerId =
      !actingAsOffice && req.fieldSession ? req.fieldSession.accountId : workerId.trim();
    const effectiveWorkerName =
      !actingAsOffice && req.fieldSession
        ? req.fieldSession.displayName
        : workerName?.trim() || effectiveWorkerId;
    const threadKey = `worker-${effectiveWorkerId}`;
    const cleanText = bodyText.trim();

    const created = await store.createMessage(
      actingAsOffice
        ? {
            threadKey,
            accountAddress: "field@solomonriseandcare.com",
            direction: "in",
            box: "inbox",
            fromAddress: "office@solomonriseandcare.com",
            fromName: req.staffSession?.name || actor || "SRCA Office",
            toAddresses: "field@solomonriseandcare.com",
            subject: `Worker Chat · ${effectiveWorkerName}`,
            bodyText: cleanText,
            sourceChannel: "worker_chat",
            isRead: false,
            via: "internal"
          }
        : {
            threadKey,
            accountAddress: "field@solomonriseandcare.com",
            direction: "out",
            box: "inbox",
            fromAddress: "field@solomonriseandcare.com",
            fromName: effectiveWorkerName,
            toAddresses: "office@solomonriseandcare.com",
            subject: `Worker Chat · ${effectiveWorkerName}`,
            bodyText: cleanText,
            sourceChannel: "worker_chat",
            isRead: false,
            via: "internal"
          }
    );

    return res.status(201).json({ message: created });
  });

  router.post("/api/workers/messages/read", requireFieldOrStaffWrite, async (req, res) => {
    const schema = z.object({
      workerId: z.string().min(2).max(80),
      readerRole: z.enum(["office", "worker"]).optional()
    });
    const parsed = schema.safeParse(req.body ?? {});
    if (!parsed.success) {
      return res.status(400).json({ error: "Invalid read receipt payload." });
    }

    const { workerId, readerRole } = parsed.data;
    const isWorkerReader =
      readerRole === "worker" || (!req.staffSession?.mfaVerified && Boolean(req.fieldSession));
    if (!isWorkerReader && req.staffSession?.role === "viewer") {
      return res.status(403).json({ error: "Viewer role is read-only" });
    }
    const effectiveWorkerId =
      isWorkerReader && req.fieldSession ? req.fieldSession.accountId : workerId.trim();
    const targetDirection = isWorkerReader ? "in" : "out";
    const targetThread = `worker-${effectiveWorkerId}`;

    const store = await getStore();
    const all = await store.listMessages({
      account: "field@solomonriseandcare.com",
      box: "all",
      limit: 300
    });
    let marked = 0;
    for (const m of all) {
      if (
        (m.threadKey === targetThread || (isWorkerReader && m.threadKey === "office-honiara-chat")) &&
        m.direction === targetDirection &&
        !m.isRead
      ) {
        await store.updateMessage(m.id, { isRead: true });
        marked += 1;
      }
    }
    return res.json({ ok: true, marked });
  });

  router.get("/api/mail/messages/:id", requireStaffOrFieldRead, async (req, res) => {
    const store = await getStore();
    const msg = await store.getMessage(String(req.params.id));
    if (!msg) return res.status(404).json({ error: "Message not found" });
    if (!req.staffSession && req.fieldSession && msg.accountAddress !== "field@solomonriseandcare.com") {
      return res.status(403).json({ error: "Field accounts may only access field@solomonriseandcare.com" });
    }
    const thread = await store.getThread(msg.threadKey);
    return res.json({ message: msg, thread });
  });

  router.post("/api/mail/messages/:id/update", requireFieldOrStaffWrite, async (req, res) => {
    const updateSchema = z.object({
      box: z.enum(["inbox", "human_review", "sent", "spam", "archive", "trash"]).optional(),
      isRead: z.boolean().optional(),
      isStarred: z.boolean().optional(),
      addTag: z.string().max(60).optional(),
      removeTag: z.string().max(60).optional(),
      humanReviewReason: z.string().max(400).optional()
    });
    const parsed = updateSchema.safeParse(req.body ?? {});
    if (!parsed.success) {
      return res.status(400).json({ error: "Invalid message update payload" });
    }
    const store = await getStore();
    const msg = await store.getMessage(String(req.params.id));
    if (!msg) return res.status(404).json({ error: "Message not found" });
    if (!req.staffSession && req.fieldSession && msg.accountAddress !== "field@solomonriseandcare.com") {
      return res.status(403).json({ error: "Field accounts may only access field@solomonriseandcare.com" });
    }

    const body = parsed.data;
    let nextTags = [...msg.tags];
    if (body.addTag && !nextTags.includes(body.addTag)) {
      nextTags.push(body.addTag);
    }
    if (body.removeTag) {
      nextTags = nextTags.filter((t) => t !== body.removeTag);
    }

    await store.updateMessage(msg.id, {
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

    const updated = await store.getMessage(msg.id);
    return res.json({ message: updated });
  });

  router.post("/api/mail/messages/:id/reply", requireFieldOrStaffWrite, async (req, res) => {
    const store = await getStore();
    const msg = await store.getMessage(String(req.params.id));
    if (!msg) return res.status(404).json({ error: "Message not found" });
    if (!req.staffSession && req.fieldSession && msg.accountAddress !== "field@solomonriseandcare.com") {
      return res.status(403).json({ error: "Field accounts may only access field@solomonriseandcare.com" });
    }

    const bodyText = String(req.body?.bodyText || "").trim();
    if (!bodyText) return res.status(400).json({ error: "Reply body cannot be empty" });

    const accounts = await store.listAccounts();
    const own = new Set(accounts.map((a) => a.address.toLowerCase()));
    const safe = isSafeReplyTarget(msg.fromAddress, msg.accountAddress, own, "inbox", {
      allowInternal: true
    });
    if (!safe.safe) {
      return res.status(400).json({ error: safe.reason });
    }

    const kb = await store.listKnowledgeBase();
    const kbText = kb.map((k) => `${k.title}\n${k.content}`).join("\n");
    const check = validateOutboundReply(bodyText, kbText, "human");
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

    const { actor } = getRequestActor(req);
    const sent = await store.createMessage({
      threadKey: msg.threadKey,
      messageIdHeader: delivery.messageIdHeader,
      inReplyTo: msg.messageIdHeader,
      referencesHeader: refs,
      accountAddress: msg.accountAddress,
      direction: "out",
      box: "sent",
      fromAddress: msg.accountAddress,
      fromName: actor || "SRCA Team",
      toAddresses: msg.fromAddress,
      subject,
      bodyText,
      sourceChannel: "staff_reply",
      isRead: true,
      via: "manual"
    });

    // If replying to an internal SRCA inbox (e.g. field@ <-> contact@), mirror into recipient inbox
    const targetInternal = await store.getAccount(msg.fromAddress);
    if (targetInternal && targetInternal.address !== msg.accountAddress) {
      await store.createMessage({
        threadKey: msg.threadKey,
        inReplyTo: msg.messageIdHeader,
        referencesHeader: refs,
        accountAddress: targetInternal.address,
        direction: "in",
        box: "inbox",
        fromAddress: msg.accountAddress,
        fromName: actor || "SRCA Team",
        toAddresses: targetInternal.address,
        subject,
        bodyText,
        sourceChannel: "internal_chat",
        isRead: false,
        via: "internal"
      });
    }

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
      actor,
      messageId: msg.id,
      detail: `Manual reply sent from ${msg.accountAddress} to ${msg.fromAddress} (${delivery.mode})`
    });

    return res.status(201).json({ sent, delivery });
  });

  router.post("/api/mail/compose", requireFieldOrStaffWrite, async (req, res) => {
    const schema = z.object({
      fromAddress: z.string().email(),
      toAddress: z.string().email(),
      subject: z.string().min(1).max(300),
      bodyText: z.string().min(1).max(16000),
      threadKey: z.string().max(300).optional()
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: "Invalid compose fields" });
    }
    const { fromAddress, toAddress, subject, bodyText, threadKey } = parsed.data;
    const store = await getStore();
    const account = await store.getAccount(fromAddress);
    if (!account) {
      return res.status(400).json({ error: `Unknown sending inbox: ${fromAddress}` });
    }
    if (!req.staffSession && req.fieldSession && account.address !== "field@solomonriseandcare.com") {
      return res.status(403).json({ error: "Field accounts may only send from field@solomonriseandcare.com" });
    }

    const delivery = await sendMailViaSes({
      fromAddress: account.address,
      toAddress,
      subject,
      bodyText
    });

    const { actor } = getRequestActor(req);
    const resolvedThreadKey = threadKey || delivery.messageIdHeader;
    const sent = await store.createMessage({
      threadKey: resolvedThreadKey,
      messageIdHeader: delivery.messageIdHeader,
      accountAddress: account.address,
      direction: "out",
      box: "sent",
      fromAddress: account.address,
      fromName: actor || account.displayName,
      toAddresses: toAddress,
      subject,
      bodyText,
      sourceChannel: "compose",
      isRead: true,
      via: "manual"
    });

    // Internal SRCA delivery (e.g., Field PWA Messenger -> Honiara Office contact@)
    const targetInternal = await store.getAccount(toAddress);
    if (targetInternal && targetInternal.address !== account.address) {
      await store.createMessage({
        threadKey: resolvedThreadKey,
        accountAddress: targetInternal.address,
        direction: "in",
        box: "inbox",
        fromAddress: account.address,
        fromName: actor || account.displayName,
        toAddresses: targetInternal.address,
        subject,
        bodyText,
        sourceChannel: "internal_chat",
        isRead: false,
        via: "internal"
      });
    }

    await store.appendAuditLog({
      eventType: "compose_sent",
      actor,
      messageId: sent.id,
      detail: `Composed message from ${account.address} to ${toAddress} (${delivery.mode})`
    });

    return res.status(201).json({ sent, delivery });
  });

  router.get("/api/mail/drafts", requireStaffRead, async (_req, res) => {
    const store = await getStore();
    const drafts = await store.listDrafts();
    return res.json({ drafts });
  });

  router.post("/api/mail/drafts", requireStaffWrite, async (req, res) => {
    const schema = z.object({
      id: z.string().max(80).optional(),
      accountAddress: z.string().email().default("contact@solomonriseandcare.com"),
      replyToMessageId: z.string().max(80).nullable().optional(),
      toAddress: z.string().max(180).default(""),
      subject: z.string().max(300).default(""),
      bodyText: z.string().max(16000).default("")
    });
    const parsed = schema.safeParse(req.body ?? {});
    if (!parsed.success) {
      return res.status(400).json({ error: "Invalid draft payload" });
    }
    const store = await getStore();
    const { actor } = getRequestActor(req);
    const draft = await store.upsertDraft({
      id: parsed.data.id,
      accountAddress: parsed.data.accountAddress,
      replyToMessageId: parsed.data.replyToMessageId ?? null,
      toAddress: parsed.data.toAddress,
      subject: parsed.data.subject,
      bodyText: parsed.data.bodyText,
      createdBy: actor
    });
    return res.json({ draft });
  });

  router.delete("/api/mail/drafts/:id", requireStaffWrite, async (req, res) => {
    const store = await getStore();
    const ok = await store.deleteDraft(String(req.params.id));
    return res.json({ deleted: ok });
  });

  router.get("/api/mail/knowledge-base", requireStaffRead, async (_req, res) => {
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
    const { actor } = getRequestActor(req);
    await store.appendAuditLog({
      eventType: "kb_updated",
      actor,
      detail: `Saved KB entry ${saved.id} (${saved.title})`
    });
    return res.json({ entry: saved });
  });

  router.delete("/api/mail/knowledge-base/:id", requireStaffWrite, async (req, res) => {
    const store = await getStore();
    const deleted = await store.deleteKnowledgeEntry(String(req.params.id));
    if (deleted) {
      const { actor } = getRequestActor(req);
      await store.appendAuditLog({
        eventType: "kb_deleted",
        actor,
        detail: `Deleted KB entry ${req.params.id}`
      });
    }
    return res.json({ deleted });
  });

  router.get("/api/mail/spam-filters", requireStaffRead, async (_req, res) => {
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
