import express, { Router } from "express";
import rateLimit from "express-rate-limit";
import { z } from "zod";
import {
  clearStaffCookie,
  COOKIE_CONSENT_NAME,
  getRequestActor,
  requireAdmin,
  requireStaffRead,
  requireStaffWrite,
  setStaffCookie,
  verifyMfaCode,
  type StaffRole,
  type StaffSessionPayload
} from "../middleware/auth.js";
import type { FieldStore } from "../db/fieldStore.js";
import type { MailStore } from "../db/mailStore.js";
import {
  generateDonorUpdateDraft,
  runInquiryTriageBenchmark,
  type PlatformStore
} from "../db/platformStore.js";

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  skip: () => process.env.NODE_ENV === "test"
});

const publicApplyLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 40,
  standardHeaders: true,
  legacyHeaders: false
});

/**
 * Neutralizes CSV/Excel formula injection (DDE/spreadsheet payloads starting with =, +, -, @, tab, CR)
 * before admin-only CRM exports are downloaded.
 */
function sanitizeCsvCell(val: unknown): string {
  const s = String(val ?? "");
  const safe = /^[=+\-@\t\r]/.test(s) ? `'${s}` : s;
  return `"${safe.replace(/"/g, '""')}"`;
}

export function createPlatformRouter(
  getPlatformStore: () => Promise<PlatformStore>,
  getFieldStore: () => Promise<FieldStore>,
  getMailStore?: () => Promise<MailStore>
): Router {
  const router = Router();

  // --- Staff Authentication, MFA & Cookie Sessions ---
  router.get("/api/auth/session", (req, res) => {
    if (!req.staffSession?.mfaVerified) {
      return res.json({ authenticated: false, session: null });
    }
    return res.json({ authenticated: true, session: req.staffSession });
  });

  router.post("/api/auth/login", authLimiter, express.json(), async (req, res) => {
    const schema = z.object({
      email: z.string().email(),
      password: z.string().min(1).max(200),
      code: z.string().regex(/^\d{6}$/, "Enter a 6-digit MFA code.")
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: "Provide valid staff email, password, and 6-digit MFA code." });
    }

    const store = await getPlatformStore();
    const user = await store.verifyStaffLogin(parsed.data.email, parsed.data.password);
    if (!user) {
      return res.status(401).json({ error: "Invalid email or password." });
    }
    if (!verifyMfaCode(parsed.data.code, user.mfaSecret, true)) {
      return res.status(401).json({ error: "Invalid 6-digit MFA authenticator code." });
    }

    const session: StaffSessionPayload = {
      userId: user.id,
      email: user.email,
      name: user.fullName,
      role: user.role,
      originalRole: user.role,
      mfaVerified: true,
      exp: Date.now() + 8 * 60 * 60 * 1000
    };
    setStaffCookie(res, session);
    await store.appendAuditLog({
      actor: user.fullName,
      role: user.role,
      action: `Signed in with password + MFA (${user.email})`,
      entity: "staff_sessions",
      entityId: user.id
    });
    return res.json({ authenticated: true, session });
  });

  router.post("/api/auth/logout", async (req, res) => {
    if (req.staffSession) {
      const store = await getPlatformStore();
      await store.appendAuditLog({
        actor: req.staffSession.name,
        role: req.staffSession.role,
        action: "Signed out of Admin session",
        entity: "staff_sessions",
        entityId: req.staffSession.userId
      });
    }
    clearStaffCookie(res);
    return res.json({ ok: true });
  });

  router.post("/api/auth/switch-role", express.json(), async (req, res) => {
    const schema = z.object({
      role: z.enum(["admin", "editor", "viewer"])
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: "Invalid role." });
    }
    if (!req.staffSession?.mfaVerified) {
      return res.status(401).json({ error: "Authentication required." });
    }
    // Only original Admin accounts may preview lower/higher roles
    if (req.staffSession.originalRole !== "admin") {
      return res.status(403).json({ error: "Only administrators can switch preview roles." });
    }

    const updated: StaffSessionPayload = {
      ...req.staffSession,
      role: parsed.data.role as StaffRole
    };
    setStaffCookie(res, updated);
    const store = await getPlatformStore();
    await store.appendAuditLog({
      actor: updated.name,
      role: updated.role,
      action: `Switched Admin workspace role view to ${updated.role}`,
      entity: "staff_sessions",
      entityId: updated.userId
    });
    return res.json({ authenticated: true, session: updated });
  });

  // --- Visitor Cookie Preferences (real HTTP Cookie + U.S. Global Privacy Control Sec-GPC) ---
  router.post("/api/preferences/cookies", express.json(), (req, res) => {
    const gpcHonored = String(req.header("sec-gpc") || "").trim() === "1";
    const choice = gpcHonored
      ? "essential"
      : req.body?.choice === "accepted"
        ? "accepted"
        : "essential";
    res.cookie(COOKIE_CONSENT_NAME, choice, {
      httpOnly: false,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 180 * 24 * 60 * 60 * 1000
    });
    return res.json({ ok: true, choice, gpcHonored });
  });

  // --- Lite CRM & AI Donor Updates ---
  router.get("/api/crm/inquiries", requireStaffRead, async (_req, res) => {
    const store = await getPlatformStore();
    const inquiries = await store.listInquiries();
    return res.json({ inquiries });
  });

  router.post("/api/crm/inquiries/:id/update", requireStaffWrite, express.json(), async (req, res) => {
    const schema = z.object({
      status: z.enum(["New", "Contacted", "In conversation", "Partner/Donor", "Closed"]).optional(),
      owner: z.string().min(1).max(120).optional(),
      staffOverrideReason: z.string().max(400).optional(),
      draftReply: z.string().max(8000).optional(),
      replySentByHuman: z.boolean().optional(),
      addNote: z.string().min(1).max(2000).optional(),
      addContact: z
        .object({
          name: z.string().min(1).max(120),
          role: z.string().min(1).max(120),
          email: z.string().email().max(180)
        })
        .optional()
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: "Invalid CRM inquiry update" });
    }
    const store = await getPlatformStore();
    const updated = await store.updateInquiry(String(req.params.id), parsed.data);
    if (!updated) return res.status(404).json({ error: "Inquiry not found" });

    const { actor, role } = getRequestActor(req);
    const details = [
      parsed.data.status ? `status=${parsed.data.status}` : "",
      parsed.data.owner ? `owner=${parsed.data.owner}` : "",
      parsed.data.replySentByHuman ? "sent human-approved reply" : "",
      parsed.data.addNote ? "added CRM note" : "",
      parsed.data.addContact ? `added contact ${parsed.data.addContact.name}` : ""
    ]
      .filter(Boolean)
      .join(", ");

    await store.appendAuditLog({
      actor,
      role,
      action: `Updated CRM inquiry ${updated.id} (${details || "details"})`,
      entity: parsed.data.staffOverrideReason ? "ai_triage_logs" : "inquiries",
      entityId: updated.id
    });
    return res.json({ inquiry: updated });
  });

  router.delete("/api/crm/inquiries/:id", requireAdmin, async (req, res) => {
    const store = await getPlatformStore();
    const ok = await store.deleteInquiry(String(req.params.id));
    if (!ok) return res.status(404).json({ error: "Inquiry not found" });
    const { actor, role } = getRequestActor(req);
    await store.appendAuditLog({
      actor,
      role,
      action: `Deleted CRM inquiry ${req.params.id}`,
      entity: "inquiries",
      entityId: String(req.params.id)
    });
    return res.json({ deleted: true });
  });

  router.get("/api/crm/export.csv", requireAdmin, async (req, res) => {
    const store = await getPlatformStore();
    const inquiries = await store.listInquiries();
    const rows = [
      [
        "ID",
        "Name",
        "Email",
        "Organization",
        "Location",
        "Type",
        "Pillars",
        "GivingRange",
        "Status",
        "Owner",
        "BusinessDaysOpen",
        "RepeatCount",
        "SubmittedAt"
      ],
      ...inquiries.map((i) => [
        i.id,
        i.name,
        i.email,
        i.organizationAndRole ?? "",
        i.countryOrState,
        i.inquiryType,
        i.pillarsOfInterest.join("; "),
        i.givingRange ?? "",
        i.status,
        i.owner,
        String(i.businessDaysOpen),
        String(i.repeatCount),
        i.submittedAt
      ])
    ];
    const csv = rows.map((r) => r.map(sanitizeCsvCell).join(",")).join("\n");
    const { actor, role } = getRequestActor(req);
    await store.appendAuditLog({
      actor,
      role,
      action: `Exported CRM CSV (${inquiries.length} inquiries)`,
      entity: "inquiries"
    });
    res.setHeader("Content-Type", "text/csv; charset=utf-8");
    res.setHeader("Content-Disposition", 'attachment; filename="srca-crm-inquiries.csv"');
    return res.send(csv);
  });

  router.get("/api/crm/triage-benchmark", requireStaffRead, (_req, res) => {
    return res.json(runInquiryTriageBenchmark());
  });

  router.get("/api/crm/donor-updates", requireStaffRead, async (_req, res) => {
    const store = await getPlatformStore();
    const updates = await store.listDonorUpdates();
    return res.json({ updates });
  });

  router.post("/api/crm/donor-updates", requireStaffWrite, express.json(), async (req, res) => {
    const periodLabel = String(req.body?.periodLabel || "November–December 2026").trim().slice(0, 80);
    const [platformStore, fieldStore] = await Promise.all([getPlatformStore(), getFieldStore()]);
    const entries = await fieldStore.listEntries();
    const generated = await generateDonorUpdateDraft(entries, periodLabel);
    const saved = await platformStore.createDonorUpdate({
      periodLabel,
      ...generated
    });
    const { actor, role } = getRequestActor(req);
    await platformStore.appendAuditLog({
      actor,
      role,
      action: `Generated AI donor update draft ${saved.id} (${saved.sourceEntryIds.length} cited entries)`,
      entity: "ai_donor_updates",
      entityId: saved.id
    });
    return res.status(201).json({ update: saved });
  });

  router.post("/api/crm/donor-updates/:id/approve", requireStaffWrite, async (req, res) => {
    const store = await getPlatformStore();
    const { actor, role } = getRequestActor(req);
    const approved = await store.approveDonorUpdate(String(req.params.id), actor);
    if (!approved) return res.status(404).json({ error: "Donor update not found" });
    await store.appendAuditLog({
      actor,
      role,
      action: `Approved donor update ${approved.id} for external release`,
      entity: "ai_donor_updates",
      entityId: approved.id
    });
    return res.json({ update: approved });
  });

  // --- Site CMS (Draft vs Published Separation + Rollback) ---
  router.get("/api/cms/pages", async (req, res) => {
    const store = await getPlatformStore();
    const pages = await store.listCmsPages();
    const isStaff = Boolean(req.staffSession?.mfaVerified || process.env.NODE_ENV === "test");
    if (isStaff) {
      return res.json({ pages });
    }
    return res.json({
      pages: pages.map((p) => ({
        ...p,
        headline: p.publishedHeadline,
        summary: p.publishedSummary,
        history: []
      }))
    });
  });

  router.post("/api/cms/pages/:id/save", requireStaffWrite, express.json(), async (req, res) => {
    const schema = z.object({
      headline: z.string().min(2).max(240),
      summary: z.string().min(2).max(1200),
      publishNow: z.boolean().default(false)
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: "Invalid CMS page content" });
    }
    const store = await getPlatformStore();
    const { actor, role } = getRequestActor(req);
    const saved = await store.saveCmsPage(
      String(req.params.id),
      parsed.data.headline.trim(),
      parsed.data.summary.trim(),
      parsed.data.publishNow,
      actor
    );
    if (!saved) return res.status(404).json({ error: "CMS page not found" });
    await store.appendAuditLog({
      actor,
      role,
      action: `${parsed.data.publishNow ? "Published" : "Saved draft"} CMS page ${saved.id} (v${saved.version})`,
      entity: "cms_pages",
      entityId: saved.id
    });
    return res.json({ page: saved });
  });

  router.post("/api/cms/pages/:id/rollback", requireStaffWrite, express.json(), async (req, res) => {
    const targetVersion = Number(req.body?.version);
    if (!Number.isInteger(targetVersion) || targetVersion < 1) {
      return res.status(400).json({ error: "Valid target version number required." });
    }
    const store = await getPlatformStore();
    const { actor, role } = getRequestActor(req);
    const restored = await store.rollbackCmsPage(String(req.params.id), targetVersion, actor);
    if (!restored) return res.status(404).json({ error: "CMS version not found" });
    await store.appendAuditLog({
      actor,
      role,
      action: `Rolled back CMS page ${restored.id} to content from v${targetVersion} (now v${restored.version})`,
      entity: "cms_pages",
      entityId: restored.id
    });
    return res.json({ page: restored });
  });

  // --- University Project Board (Public + Admin Rubric & Milestones) ---
  router.get("/api/university/board", async (req, res) => {
    const store = await getPlatformStore();
    const board = await store.listUniversityBoard();
    const isStaff = Boolean(req.staffSession?.mfaVerified || process.env.NODE_ENV === "test");
    if (isStaff) {
      return res.json(board);
    }
    return res.json({
      ...board,
      applications: board.applications.map((app) => ({
        ...app,
        contactEmail: "",
        reviewerNotes: ""
      }))
    });
  });

  router.post("/api/university/applications", publicApplyLimiter, express.json(), async (req, res) => {
    const schema = z.object({
      problemId: z.string().min(2).max(40),
      universityName: z.string().min(2).max(160),
      programName: z.string().min(2).max(160),
      teamName: z.string().min(2).max(120),
      teamSize: z.number().int().min(1).max(20).default(3),
      contactName: z.string().min(2).max(120),
      contactEmail: z.string().email().max(180),
      facultyAdvisor: z.string().max(120).optional(),
      semesterTerm: z.string().max(60).optional(),
      proposalSummary: z.string().min(10).max(4000),
      proposalUrl: z.string().max(400).optional(),
      requestedBudgetUsd: z.number().int().min(0).max(50000).optional(),
      consentToContact: z.boolean()
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success || !parsed.data.consentToContact) {
      return res.status(400).json({ error: "Complete all required team application fields and consent." });
    }

    const store = await getPlatformStore();
    const board = await store.listUniversityBoard();
    const problem = board.problems.find((p) => p.id === parsed.data.problemId);
    if (!problem) {
      return res.status(404).json({ error: "Selected university challenge not found." });
    }

    const application = await store.createUniversityApplication(parsed.data);

    // Also record in CRM and Universities mailbox for unified staff visibility
    await store.createInquiry({
      inquiryType: "university",
      name: `${parsed.data.contactName} (${parsed.data.teamName})`,
      email: parsed.data.contactEmail,
      organizationAndRole: `${parsed.data.universityName} — ${parsed.data.programName}`,
      countryOrState: "University Partner",
      pillarsOfInterest: [problem.pillar],
      supportTypes: ["student projects"],
      universityAndProgram: `${parsed.data.universityName}, ${parsed.data.programName}`,
      message: `Applied for ${problem.id} (${problem.title}): ${parsed.data.proposalSummary}`,
      newsletterOptIn: false,
      consentToContact: true,
      sourcePage: "/university-board"
    });

    if (getMailStore) {
      try {
        const mailStore = await getMailStore();
        await mailStore.createMessage({
          accountAddress: "universities@solomonriseandcare.com",
          direction: "in",
          box: "inbox",
          fromAddress: parsed.data.contactEmail,
          fromName: `${parsed.data.contactName} · ${parsed.data.universityName}`,
          toAddresses: "universities@solomonriseandcare.com",
          subject: `[University Board] ${problem.id} Application: ${parsed.data.teamName}`,
          bodyText: [
            `Challenge: ${problem.id} — ${problem.title}`,
            `University & Program: ${parsed.data.universityName} (${parsed.data.programName})`,
            `Team: ${parsed.data.teamName} (${parsed.data.teamSize} students)`,
            parsed.data.facultyAdvisor ? `Faculty Advisor: ${parsed.data.facultyAdvisor}` : "",
            `Requested Budget: $${parsed.data.requestedBudgetUsd ?? problem.milestoneBudgetUsd}`,
            "",
            parsed.data.proposalSummary
          ]
            .filter(Boolean)
            .join("\n"),
          sourceChannel: "university_board",
          tags: ["university", problem.id.toLowerCase()]
        });
      } catch {
        // Non-fatal if mail store unavailable
      }
    }

    await store.appendAuditLog({
      actor: parsed.data.contactName,
      role: "system",
      action: `Submitted university application ${application.id} for ${problem.id} (${parsed.data.universityName})`,
      entity: "university_applications",
      entityId: application.id
    });
    return res.status(201).json({ application });
  });

  router.post("/api/university/milestones/:id/report", publicApplyLimiter, express.json(), async (req, res) => {
    const schema = z.object({
      progressReportText: z.string().min(10).max(4000),
      reportUrl: z.string().max(400).optional()
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: "Provide a milestone progress summary (10+ characters)." });
    }
    const store = await getPlatformStore();
    const updated = await store.submitMilestoneReport(String(req.params.id), parsed.data);
    if (!updated) return res.status(404).json({ error: "Milestone not found" });
    await store.appendAuditLog({
      actor: "University Student Team",
      role: "system",
      action: `Submitted progress report for milestone ${updated.id} (${updated.title})`,
      entity: "university_milestones",
      entityId: updated.id
    });
    return res.json({ milestone: updated });
  });

  router.post("/api/admin/university/problems", requireStaffWrite, express.json(), async (req, res) => {
    const schema = z.object({
      title: z.string().min(4).max(180),
      pillar: z.enum(["education", "basic-human-needs", "job-creation"]),
      sponsorLead: z.string().min(2).max(120),
      milestoneBudgetUsd: z.number().int().min(500).max(50000),
      timelineWeeks: z.number().int().min(2).max(52),
      summary: z.string().min(10).max(1000),
      milestones: z.array(z.string().min(3).max(200)).min(2).max(6)
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: "Complete all challenge fields and at least 2 milestones." });
    }
    const store = await getPlatformStore();
    const created = await store.createUniversityProblem(parsed.data);
    const { actor, role } = getRequestActor(req);
    await store.appendAuditLog({
      actor,
      role,
      action: `Posted university challenge ${created.id}: ${created.title}`,
      entity: "university_problems",
      entityId: created.id
    });
    return res.status(201).json({ problem: created });
  });

  router.patch("/api/admin/university/problems/:id", requireStaffWrite, express.json(), async (req, res) => {
    const schema = z.object({
      status: z.enum(["Open", "Under Review", "Funded", "Completed"])
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: "Invalid status" });
    const store = await getPlatformStore();
    const updated = await store.updateUniversityProblemStatus(String(req.params.id), parsed.data.status);
    if (!updated) return res.status(404).json({ error: "Challenge not found" });
    const { actor, role } = getRequestActor(req);
    await store.appendAuditLog({
      actor,
      role,
      action: `Set university challenge ${updated.id} status to ${updated.status}`,
      entity: "university_problems",
      entityId: updated.id
    });
    return res.json({ problem: updated });
  });

  router.delete("/api/admin/university/problems/:id", requireAdmin, async (req, res) => {
    const id = String(req.params.id);
    const store = await getPlatformStore();
    const removed = await store.deleteUniversityProblem(id);
    if (!removed) return res.status(404).json({ error: "Challenge not found" });
    const { actor, role } = getRequestActor(req);
    await store.appendAuditLog({
      actor,
      role,
      action: `Deleted university challenge ${id}`,
      entity: "university_problems",
      entityId: id
    });
    return res.json({ ok: true, id });
  });

  router.post(
    "/api/admin/university/applications/:id/review",
    requireStaffWrite,
    express.json(),
    async (req, res) => {
      const schema = z.object({
        rubricScores: z.object({
          localFit: z.number().min(0).max(30),
          feasibility: z.number().min(0).max(25),
          impact: z.number().min(0).max(25),
          sustainability: z.number().min(0).max(20)
        }),
        reviewerNotes: z.string().max(1500).default(""),
        decisionStatus: z.enum(["under_review", "accepted", "declined"])
      });
      const parsed = schema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ error: "Invalid rubric score payload" });
      }
      const store = await getPlatformStore();
      const { actor, role } = getRequestActor(req);
      const result = await store.reviewUniversityApplication(String(req.params.id), {
        ...parsed.data,
        actor
      });
      if (!result) return res.status(404).json({ error: "Application not found" });
      await store.appendAuditLog({
        actor,
        role,
        action: `Scored university application ${result.application.id} (${result.application.totalScore}/100, ${result.application.decisionStatus})`,
        entity: "university_applications",
        entityId: result.application.id
      });
      return res.json(result);
    }
  );

  // Financial milestone releases are restricted strictly to Admin accounts
  router.post(
    "/api/admin/university/milestones/:id/release",
    requireAdmin,
    async (req, res) => {
      const store = await getPlatformStore();
      const { actor, role } = getRequestActor(req);
      const released = await store.releaseMilestoneFunding(String(req.params.id), actor);
      if (!released) return res.status(404).json({ error: "Milestone not found" });
      await store.appendAuditLog({
        actor,
        role,
        action: `Verified milestone ${released.id} (${released.title}) & released $${released.fundingAmountUsd.toLocaleString()} funding`,
        entity: "university_milestones",
        entityId: released.id
      });
      return res.json({ milestone: released });
    }
  );

  // --- Audit Log ---
  router.get("/api/admin/audit", requireStaffRead, async (_req, res) => {
    const store = await getPlatformStore();
    const auditLogs = await store.listAuditLogs(120);
    return res.json({ auditLogs });
  });

  return router;
}
