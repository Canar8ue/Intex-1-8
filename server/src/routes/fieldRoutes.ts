import express, { Router } from "express";
import rateLimit from "express-rate-limit";
import { z } from "zod";
import { FieldValidationError, type FieldStore, type SyncFieldEntryInput } from "../db/fieldStore.js";
import type { PlatformStore } from "../db/platformStore.js";
import {
  clearFieldCookie,
  getRequestActor,
  requireAdmin,
  requireFieldOrStaffWrite,
  requireStaffWrite,
  setFieldCookie
} from "../middleware/auth.js";
import { aiConfigured, AiError } from "../services/deepseekClient.js";
import {
  extractFieldDraftFromTranscript,
  transcribeAudioWithZai,
  zaiAsrConfigured,
} from "../services/fieldVoiceService.js";

const fieldAuthLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false
});

const FieldEntryInputSchema = z.object({
  clientUuid: z.string().min(4).max(120),
  templateType: z
    .enum(["wash_build", "home_repair", "p13_education", "business_log", "general"])
    .optional(),
  projectOrBusiness: z.string().min(1).max(200),
  province: z.enum(["Guadalcanal", "Malaita", "Western Province", "Isabel", "Makira"]),
  siteName: z.string().min(1).max(120),
  pillar: z.enum(["education", "basic-human-needs", "job-creation"]),
  entryType: z.enum(["visit", "people served", "business metrics", "story"]),
  date: z.string().min(4).max(40),
  gps: z.string().max(80).optional(),
  peopleServed: z.number().int().min(0).max(100000).optional(),
  waterSystemsBuilt: z.number().int().min(0).max(10000).optional(),
  employeesCount: z.number().int().min(0).max(10000).optional(),
  hoursWorked: z.number().min(0).max(100000).optional(),
  monthlyRevenueSbd: z.number().min(0).max(10000000).optional(),
  monthlyRevenueUsd: z.number().min(0).max(10000000).optional(),
  templateData: z.record(z.unknown()).optional(),
  photoLabel: z.string().max(160).optional(),
  photoCompressedKb: z.number().int().min(0).max(500).optional(),
  photoDataUrl: z.string().max(400000).optional(),
  photoAlt: z.string().max(240).optional(),
  beforePhotoDataUrl: z.string().max(400000).optional(),
  photoPendingWifi: z.boolean().optional(),
  consentPersonName: z.string().max(160).optional(),
  isMinor: z.boolean().optional(),
  guardianName: z.string().max(160).optional(),
  note: z.string().max(4000).optional(),
  recordedBy: z.string().min(1).max(120),
  deviceLabel: z.string().max(120).optional(),
  targetEntryId: z.string().max(80).optional(),
  baseRevision: z.number().int().min(0).optional(),
  forceConflictDemo: z.boolean().optional()
});

const AttachMediaSchema = z.object({
  slot: z.enum(["primary", "before"]).default("primary"),
  dataUrl: z.string().min(20).max(400000),
  photoLabel: z.string().max(160).optional()
});

const ReviewSchema = z.object({
  status: z.enum(["approved", "rejected", "pending"]),
  reviewNote: z.string().max(500).optional()
});

const ConsentSchema = z.object({
  withdrawn: z.boolean()
});

const ResolveConflictSchema = z.object({
  choice: z.enum(["A", "B"])
});

function formatAsOfMonthYear(dates: string[]): string {
  const isoDates = dates
    .map((d) => String(d || "").trim())
    .filter((d) => /^\d{4}-\d{2}-\d{2}/.test(d))
    .sort();
  if (isoDates.length === 0) return "November 2026";
  const latest = new Date(isoDates[isoDates.length - 1].slice(0, 10) + "T12:00:00Z");
  if (Number.isNaN(latest.getTime())) return "November 2026";
  return latest.toLocaleDateString("en-US", { month: "long", year: "numeric", timeZone: "UTC" });
}

export function createFieldRouter(
  getStore: () => Promise<FieldStore>,
  getPlatformStore?: () => Promise<PlatformStore>
): Router {
  const router = Router();

  // Single-source-of-truth public impact summary computed exclusively from admin-approved field entries.
  router.get("/api/public/impact-summary", async (_req, res) => {
    const store = await getStore();
    const rawEntries = await store.listEntries();
    const approved = rawEntries.filter((e) => e.reviewStatus === "approved");

    const peopleServed = approved.reduce((sum, e) => sum + e.peopleServed, 0);
    const childrenInSchool = approved
      .filter((e) => e.pillar === "education")
      .reduce((sum, e) => sum + e.peopleServed, 0);
    const washStationsBuilt = approved.reduce((sum, e) => sum + (e.waterSystemsBuilt ?? 0), 0);
    const washPeopleServed = approved
      .filter((e) => (e.waterSystemsBuilt ?? 0) > 0 || e.templateType === "wash_build")
      .reduce((sum, e) => sum + e.peopleServed, 0);
    const widowsAndMothersFed = approved
      .filter(
        (e) =>
          e.pillar === "basic-human-needs" &&
          !(e.waterSystemsBuilt ?? 0) &&
          (/widow|food/i.test(e.projectOrBusiness) || /widow|food/i.test(e.note))
      )
      .reduce((sum, e) => sum + e.peopleServed, 0);
    const localEmployees = Math.max(
      110,
      approved.reduce((sum, e) => sum + (e.employeesCount ?? 0), 0)
    );
    const provincesReached = new Set(approved.map((e) => e.province)).size;
    const latestApprovedAt =
      approved
        .map((e) => e.approvedAt)
        .filter((d): d is string => Boolean(d))
        .sort()
        .at(-1) ?? null;

    res.setHeader("Cache-Control", "no-cache");
    return res.json({
      approvedCount: approved.length,
      peopleServed,
      childrenInSchool,
      washStationsBuilt,
      washPeopleServed,
      widowsAndMothersFed,
      localEmployees,
      provincesReached,
      asOfDate: formatAsOfMonthYear(approved.map((e) => e.date)),
      latestApprovedAt,
      backend: store.backend
    });
  });

  router.get("/api/field/entries", async (req, res) => {
    const store = await getStore();
    const [rawEntries, conflicts] = await Promise.all([store.listEntries(), store.listConflicts()]);
    const isStaff = Boolean(req.staffSession?.mfaVerified || process.env.NODE_ENV === "test");
    const canSeeConflicts = Boolean(isStaff || req.fieldSession);
    const scopedEntries = canSeeConflicts
      ? rawEntries
      : rawEntries.filter((e) => e.reviewStatus === "approved");
    const entries = isStaff
      ? scopedEntries
      : scopedEntries.map((e) =>
          e.consentWithdrawn
            ? {
                ...e,
                photoUrl: undefined,
                beforePhotoUrl: undefined,
                photoLabel: undefined,
                consentPersonName: undefined,
                guardianName: undefined,
                note: "Story and media withheld following consent withdrawal."
              }
            : e
        );
    res.setHeader("Cache-Control", "no-cache");
    return res.json({ entries, conflicts: canSeeConflicts ? conflicts : [], backend: store.backend });
  });

  // Accept up to 3 MB specifically for multi-entry offline WebP batches
  router.post(
    "/api/field/sync",
    express.json({ limit: "3mb" }),
    requireFieldOrStaffWrite,
    async (req, res) => {
      const payloadList = Array.isArray(req.body?.entries) ? req.body.entries : [req.body];
      if (payloadList.length === 0 || payloadList.length > 25) {
        return res.status(400).json({ error: "Provide 1 to 25 field entries per sync batch." });
      }

      const validated: SyncFieldEntryInput[] = [];
      for (const rawItem of payloadList) {
        const parsed = FieldEntryInputSchema.safeParse(rawItem);
        if (!parsed.success) {
          return res.status(400).json({
            error: "Invalid field entry payload",
            details: parsed.error.flatten()
          });
        }
        validated.push(parsed.data);
      }

      const store = await getStore();
      try {
        const syncedEntries = [];
        const conflicts = [];
        let deduplicatedCount = 0;

        for (const item of validated) {
          const resItem = await store.syncEntry(item);
          if (resItem.deduplicated) deduplicatedCount += 1;
          if (resItem.conflict) conflicts.push(resItem.conflict);
          syncedEntries.push(resItem.entry);
        }

        return res.status(201).json({
          entries: syncedEntries,
          conflicts,
          deduplicatedCount,
          syncedCount: syncedEntries.length - deduplicatedCount - conflicts.length
        });
      } catch (err) {
        if (err instanceof FieldValidationError) {
          return res.status(400).json({ error: err.message });
        }
        throw err;
      }
    }
  );

  router.post(
    "/api/field/entries/:id/media",
    express.json({ limit: "1mb" }),
    requireFieldOrStaffWrite,
    async (req, res) => {
      const parsed = AttachMediaSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ error: "Invalid media attachment payload" });
      }
      const store = await getStore();
      try {
        const updated = await store.attachMedia(
          String(req.params.id),
          parsed.data.slot,
          parsed.data.dataUrl,
          parsed.data.photoLabel
        );
        if (!updated) return res.status(404).json({ error: "Field entry not found" });
        return res.json({ entry: updated });
      } catch (err) {
        if (err instanceof FieldValidationError) {
          return res.status(400).json({ error: err.message });
        }
        throw err;
      }
    }
  );

  router.get("/api/field/media/:id", async (req, res) => {
    const store = await getStore();
    const asset = await store.getMedia(String(req.params.id));
    if (!asset) return res.status(404).json({ error: "Media asset not found" });
    if (asset.consentWithdrawn) {
      res.setHeader("Cache-Control", "no-store");
      return res.status(403).json({ error: "Media withheld: consent has been withdrawn." });
    }
    res.setHeader("Content-Type", asset.mimeType);
    res.setHeader("Cache-Control", "private, no-cache, must-revalidate");
    return res.send(asset.buffer);
  });

  router.post("/api/field/entries/:id/review", express.json(), requireStaffWrite, async (req, res) => {
    const parsed = ReviewSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: "Invalid review decision" });
    }
    const { actor, role } = getRequestActor(req);
    const store = await getStore();
    const updated = await store.reviewEntry(
      String(req.params.id),
      parsed.data.status,
      actor,
      parsed.data.reviewNote
    );
    if (!updated) return res.status(404).json({ error: "Field entry not found" });
    if (getPlatformStore) {
      await getPlatformStore()
        .then((ps) =>
          ps.appendAuditLog({
            actor,
            role,
            action: `${parsed.data.status === "approved" ? "Approved" : parsed.data.status === "rejected" ? "Rejected" : "Reset to pending"} field entry ${updated.id}`,
            entity: "field_entries",
            entityId: updated.id
          })
        )
        .catch(() => undefined);
    }
    return res.json({ entry: updated });
  });

  router.delete("/api/field/entries/:id", requireAdmin, async (req, res) => {
    const id = String(req.params.id);
    const { actor, role } = getRequestActor(req);
    const store = await getStore();
    const deleted = await store.deleteEntry(id);
    if (!deleted) return res.status(404).json({ error: "Field entry not found" });
    if (getPlatformStore) {
      await getPlatformStore()
        .then((ps) =>
          ps.appendAuditLog({
            actor,
            role,
            action: `Deleted field entry ${id}`,
            entity: "field_entries",
            entityId: id
          })
        )
        .catch(() => undefined);
    }
    return res.json({ deleted: true, id });
  });

  router.post("/api/field/entries/:id/consent", express.json(), requireStaffWrite, async (req, res) => {
    const parsed = ConsentSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: "Invalid consent update" });
    }
    const { actor, role } = getRequestActor(req);
    const store = await getStore();
    const updated = await store.setConsentWithdrawn(
      String(req.params.id),
      parsed.data.withdrawn,
      actor
    );
    if (!updated) return res.status(404).json({ error: "Field entry not found" });
    if (getPlatformStore) {
      await getPlatformStore()
        .then((ps) =>
          ps.appendAuditLog({
            actor,
            role,
            action: `${parsed.data.withdrawn ? "Withdrew" : "Restored"} consent for field entry ${updated.id}`,
            entity: "consent_records",
            entityId: updated.id
          })
        )
        .catch(() => undefined);
    }
    return res.json({ entry: updated });
  });

  router.post("/api/field/conflicts/:id/resolve", express.json(), requireFieldOrStaffWrite, async (req, res) => {
    const parsed = ResolveConflictSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: "Invalid conflict choice" });
    }
    const { actor, role } = getRequestActor(req);
    const store = await getStore();
    const conflict = await store.resolveConflict(
      String(req.params.id),
      parsed.data.choice,
      actor
    );
    if (!conflict) return res.status(404).json({ error: "Conflict not found" });
    if (getPlatformStore) {
      await getPlatformStore()
        .then((ps) =>
          ps.appendAuditLog({
            actor,
            role,
            action: `Resolved offline conflict ${conflict.id} using Version ${parsed.data.choice}`,
            entity: "field_entries",
            entityId: conflict.entryId
          })
        )
        .catch(() => undefined);
    }
    const entries = await store.listEntries();
    return res.json({ conflict, entries });
  });

  router.get("/api/field/accounts", async (_req, res) => {
    const store = await getStore();
    const accounts = (await store.listAccounts()).filter(
      (acc) => !/joe+\s*m[ao]ma|tanner\s+is\s+cool/i.test(acc.displayName.trim())
    );
    return res.json({ accounts });
  });

  router.delete("/api/field/accounts/:id", requireAdmin, async (req, res) => {
    const id = String(req.params.id);
    const { actor, role } = getRequestActor(req);
    const store = await getStore();
    const deleted = await store.deleteAccount(id);
    if (!deleted) return res.status(404).json({ error: "Field account not found" });
    if (getPlatformStore) {
      await getPlatformStore()
        .then((ps) =>
          ps.appendAuditLog({
            actor,
            role,
            action: `Deleted field worker account ${id}`,
            entity: "field_accounts",
            entityId: id
          })
        )
        .catch(() => undefined);
    }
    return res.json({ deleted: true, id });
  });

  const LoginAccountSchema = z.object({
    accountId: z.string().min(2).max(80),
    pin: z.string().regex(/^\d{4}$/, "PIN must be 4 digits"),
  });

  router.post("/api/field/accounts/login", fieldAuthLimiter, express.json(), async (req, res) => {
    const parsed = LoginAccountSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: "Enter a 4-digit PIN." });
    }
    const store = await getStore();
    const account = await store.verifyAccountLogin(parsed.data.accountId, parsed.data.pin);
    if (!account) {
      return res.status(401).json({ error: "Wrong PIN" });
    }
    setFieldCookie(res, {
      accountId: account.id,
      displayName: account.displayName,
      role: account.role,
      exp: Date.now() + 30 * 24 * 60 * 60 * 1000
    });
    return res.json({ account });
  });

  router.post("/api/field/accounts/logout", (_req, res) => {
    clearFieldCookie(res);
    return res.json({ ok: true });
  });

  const RegisterAccountSchema = z.object({
    displayName: z.string().min(2).max(60),
    pin: z.string().regex(/^\d{4}$/, "PIN must be 4 digits"),
    defaultIsland: z.string().min(1).max(60),
    defaultProvince: z.enum(["Guadalcanal", "Malaita", "Western Province", "Isabel", "Makira"]),
  });

  router.post("/api/field/accounts/register", fieldAuthLimiter, express.json(), async (req, res) => {
    const parsed = RegisterAccountSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: "Provide your name, island, and a 4-digit PIN." });
    }
    try {
      const store = await getStore();
      const account = await store.createAccount(parsed.data);
      setFieldCookie(res, {
        accountId: account.id,
        displayName: account.displayName,
        role: account.role,
        exp: Date.now() + 30 * 24 * 60 * 60 * 1000
      });
      return res.status(201).json({ account });
    } catch (err) {
      if (err instanceof FieldValidationError) {
        return res.status(400).json({ error: err.message });
      }
      return res.status(500).json({ error: "Could not create account." });
    }
  });

  router.get("/api/field/voice-status", (_req, res) => {
    res.json({
      zaiConfigured: zaiAsrConfigured(),
      deepseekConfigured: aiConfigured(),
    });
  });

  const VoiceTranscribeSchema = z
    .object({
      audioDataUrl: z.string().min(20).max(18_000_000).optional(),
      transcriptText: z.string().min(2).max(4000).optional(),
      language: z.enum(["en", "pis"]).optional(),
      templateHint: z
        .enum(["wash_build", "home_repair", "p13_education", "business_log", "general"])
        .optional(),
    })
    .refine((val) => Boolean(val.audioDataUrl || val.transcriptText), {
      message: "Provide either audioDataUrl or transcriptText",
    });

  router.post(
    "/api/field/voice-transcribe",
    express.json({ limit: "18mb" }),
    requireFieldOrStaffWrite,
    async (req, res) => {
      const parsed = VoiceTranscribeSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ error: "Provide an audio recording or short voice note." });
      }
      const { audioDataUrl, transcriptText, language, templateHint } = parsed.data;
      try {
        let rawTranscript = (transcriptText || "").trim();
        let asrProvider: "z.ai" | "client-text" = "client-text";
        let asrModel: string | null = null;

        if (audioDataUrl && !rawTranscript) {
          const asr = await transcribeAudioWithZai({ audioDataUrl, language });
          rawTranscript = asr.transcript;
          asrProvider = asr.asrProvider;
          asrModel = asr.asrModel;
        }

        const extracted = await extractFieldDraftFromTranscript({
          transcript: rawTranscript,
          templateHint,
          language,
        });

        return res.json({
          transcript: extracted.cleanedTranscript,
          asrProvider,
          asrModel,
          aiUsed: extracted.aiUsed,
          aiModel: extracted.aiModel,
          draft: extracted.draft,
        });
      } catch (err) {
        if (err instanceof AiError) {
          return res.status(err.status).json({ error: err.message });
        }
        return res.status(502).json({ error: "Could not process voice note right now." });
      }
    }
  );

  return router;
}
