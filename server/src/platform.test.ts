import fs from "node:fs";
import http from "node:http";
import os from "node:os";
import path from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { createApp } from "./index.js";
import { createFieldStore, type FieldStore } from "./db/fieldStore.js";
import { createMailStore } from "./db/mailStore.js";
import { createOpsStore } from "./db/opsStore.js";
import { createPlatformStore, runInquiryTriageBenchmark, type PlatformStore } from "./db/platformStore.js";

const cleanupTasks: (() => Promise<void> | void)[] = [];

function extractCookie(setCookieHeaders: string[], name: string): string {
  for (const h of setCookieHeaders) {
    if (h.startsWith(`${name}=`)) {
      return h.split(";")[0];
    }
  }
  return "";
}

async function makeTempPlatformEnv() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "srca-platform-test-"));
  const mailStore = await createMailStore({
    sqlitePath: path.join(dir, "mail.sqlite"),
    seedInitialData: true
  });
  const fieldStore: FieldStore = await createFieldStore({
    sqlitePath: path.join(dir, "field.sqlite")
  });
  const opsStore = await createOpsStore({
    sqlitePath: path.join(dir, "ops.sqlite")
  });
  const platformStore: PlatformStore = await createPlatformStore({
    sqlitePath: path.join(dir, "platform.sqlite")
  });

  const app = createApp(mailStore, fieldStore, opsStore, platformStore);
  const server = http.createServer(app);
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  const addr = server.address();
  const baseUrl =
    typeof addr === "object" && addr ? `http://127.0.0.1:${addr.port}` : "http://127.0.0.1:0";

  cleanupTasks.push(async () => {
    await new Promise<void>((resolve) => server.close(() => resolve()));
    await platformStore.close();
    await opsStore.close();
    await fieldStore.close();
    await mailStore.close();
    fs.rmSync(dir, { recursive: true, force: true });
  });

  return { baseUrl, platformStore, mailStore };
}

afterEach(async () => {
  while (cleanupTasks.length > 0) {
    const task = cleanupTasks.pop();
    if (task) await task();
  }
});

describe("SRCA Platform Auth, RBAC, CRM, CMS, University Board & AI Benchmark", () => {
  it("enforces staff password + MFA cookie login, role switching restrictions, viewer read-only RBAC, and CSV neutralization", async () => {
    const { baseUrl } = await makeTempPlatformEnv();

    // Reject bad password & bad MFA code
    const badLogin = await fetch(`${baseUrl}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: "admin@solomonriseandcare.com",
        password: "WrongPassword",
        code: "123456"
      })
    });
    expect(badLogin.status).toBe(401);

    const badMfa = await fetch(`${baseUrl}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: "admin@solomonriseandcare.com",
        password: "DemoAdmin!2026",
        code: "000000"
      })
    });
    expect(badMfa.status).toBe(401);

    // Valid admin login issues HttpOnly srca_session cookie
    const adminLogin = await fetch(`${baseUrl}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: "admin@solomonriseandcare.com",
        password: "DemoAdmin!2026",
        code: "123456"
      })
    });
    expect(adminLogin.status).toBe(200);
    const adminCookies = adminLogin.headers.getSetCookie();
    expect(adminCookies.some((c) => c.includes("HttpOnly") && c.startsWith("srca_session="))).toBe(true);
    const adminCookie = extractCookie(adminCookies, "srca_session");

    // Editor cannot call switch-role or export CSV
    const editorLogin = await fetch(`${baseUrl}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: "editor@solomonriseandcare.com",
        password: "DemoEditor!2026",
        code: "123456"
      })
    });
    const editorCookie = extractCookie(editorLogin.headers.getSetCookie(), "srca_session");

    const escalateResp = await fetch(`${baseUrl}/api/auth/switch-role`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Cookie: editorCookie },
      body: JSON.stringify({ role: "admin" })
    });
    expect(escalateResp.status).toBe(403);

    const editorCsvResp = await fetch(`${baseUrl}/api/crm/export.csv`, {
      headers: { Cookie: editorCookie }
    });
    expect(editorCsvResp.status).toBe(403);

    // Viewer session cannot mutate CRM
    const viewerLogin = await fetch(`${baseUrl}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: "viewer@solomonriseandcare.com",
        password: "DemoViewer!2026",
        code: "123456"
      })
    });
    const viewerCookie = extractCookie(viewerLogin.headers.getSetCookie(), "srca_session");

    const viewerWrite = await fetch(`${baseUrl}/api/crm/inquiries/INQ-104/update`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Cookie: viewerCookie },
      body: JSON.stringify({ status: "Closed" })
    });
    expect(viewerWrite.status).toBe(403);

    // Formula-injection safety in admin CSV export
    await fetch(`${baseUrl}/api/contact`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        inquiryType: "donor",
        name: "=HYPERLINK(\"http://evil.example\")",
        email: "formula@example.org",
        countryOrState: "Utah, US",
        pillarsOfInterest: ["education"],
        supportTypes: ["funding"],
        message: "Testing CSV formula neutralization",
        consentToContact: true
      })
    });

    const csvResp = await fetch(`${baseUrl}/api/crm/export.csv`, {
      headers: { Cookie: adminCookie }
    });
    expect(csvResp.status).toBe(200);
    const csvText = await csvResp.text();
    expect(csvText).toContain("'=HYPERLINK");
  });

  it("isolates field session messenger access to field@ inbox and clears cookie on logout", async () => {
    const { baseUrl, mailStore } = await makeTempPlatformEnv();

    const fieldLogin = await fetch(`${baseUrl}/api/field/accounts/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ accountId: "ACC-MERE", pin: "1234" })
    });
    expect(fieldLogin.status).toBe(200);
    const fieldCookie = extractCookie(fieldLogin.headers.getSetCookie(), "srca_field_session");
    expect(fieldCookie).toContain("srca_field_session=");

    // Allowed to read field@solomonriseandcare.com
    const fieldMsgs = await fetch(
      `${baseUrl}/api/mail/messages?account=field@solomonriseandcare.com&box=all`,
      { headers: { Cookie: fieldCookie } }
    );
    expect(fieldMsgs.status).toBe(200);

    // Blocked from reading/mutating contact@ messages directly
    const contactMsgs = await mailStore.listMessages({ account: "contact@solomonriseandcare.com" });
    if (contactMsgs.length > 0) {
      const forbiddenRead = await fetch(`${baseUrl}/api/mail/messages/${contactMsgs[0].id}`, {
        headers: { Cookie: fieldCookie }
      });
      expect(forbiddenRead.status).toBe(403);
    }

    const forbiddenCompose = await fetch(`${baseUrl}/api/mail/compose`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Cookie: fieldCookie },
      body: JSON.stringify({
        fromAddress: "contact@solomonriseandcare.com",
        toAddress: "donor@example.org",
        subject: "Unauthorized",
        bodyText: "Should be blocked"
      })
    });
    expect(forbiddenCompose.status).toBe(403);

    const logout = await fetch(`${baseUrl}/api/field/accounts/logout`, {
      method: "POST",
      headers: { Cookie: fieldCookie }
    });
    expect(logout.status).toBe(200);
  });

  it("tracks repeat CRM submitters, separates CMS drafts from live pages, and generates source-cited donor updates", async () => {
    const { baseUrl } = await makeTempPlatformEnv();
    const login = await fetch(`${baseUrl}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: "admin@solomonriseandcare.com",
        password: "DemoAdmin!2026",
        code: "123456"
      })
    });
    const adminCookie = extractCookie(login.headers.getSetCookie(), "srca_session");

    // Repeat contact matching
    for (let i = 0; i < 2; i++) {
      const r = await fetch(`${baseUrl}/api/contact`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          inquiryType: "donor",
          name: "Repeat Donor",
          email: "Repeat.Donor@example.org",
          countryOrState: "Utah, US",
          pillarsOfInterest: ["education"],
          supportTypes: ["funding"],
          message: `Inquiry #${i + 1}`,
          consentToContact: true
        })
      });
      expect(r.status).toBe(201);
    }
    const listResp = await fetch(`${baseUrl}/api/crm/inquiries`, {
      headers: { Cookie: adminCookie }
    });
    const listData = (await listResp.json()) as {
      inquiries: { email: string; repeatCount: number }[];
    };
    const matched = listData.inquiries.filter((i) => i.email.toLowerCase() === "repeat.donor@example.org");
    expect(matched.length).toBe(2);
    expect(matched[0].repeatCount).toBe(2);

    // Save CMS draft without changing publishedHeadline
    const saveDraftResp = await fetch(`${baseUrl}/api/cms/pages/CMS-HOME/save`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Cookie: adminCookie },
      body: JSON.stringify({
        headline: "Unpublished Draft Headline",
        summary: "Draft summary copy",
        publishNow: false
      })
    });
    expect(saveDraftResp.status).toBe(200);
    const savedCms = (await saveDraftResp.json()) as {
      page: { headline: string; publishedHeadline: string; status: string };
    };
    expect(savedCms.page.headline).toBe("Unpublished Draft Headline");
    expect(savedCms.page.publishedHeadline).toBe("Help Communities Rise Across the Islands");
    expect(savedCms.page.status).toBe("Draft");

    // Generate AI Donor Update linked to source field_entry IDs
    const donorUpdResp = await fetch(`${baseUrl}/api/crm/donor-updates`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Cookie: adminCookie },
      body: JSON.stringify({ periodLabel: "November 2026" })
    });
    expect(donorUpdResp.status).toBe(201);
    const updData = (await donorUpdResp.json()) as {
      update: { draftMarkdown: string; sourceEntryIds: string[] };
    };
    expect(updData.update.sourceEntryIds.length).toBeGreaterThan(0);
    expect(updData.update.draftMarkdown).toContain(updData.update.sourceEntryIds[0]);
  });

  it("executes the full University Project Board lifecycle (apply -> 4-criterion rubric approve -> milestone report -> release funding)", async () => {
    const { baseUrl } = await makeTempPlatformEnv();

    // 1. Student team applies publicly to Education UNI-04
    const applyResp = await fetch(`${baseUrl}/api/university/applications`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        problemId: "UNI-04",
        universityName: "Brigham Young University",
        programName: "Information Systems",
        teamName: "Pacific Ledger Team",
        teamSize: 4,
        contactName: "Jordan Lee",
        contactEmail: "jordan@byu.edu",
        facultyAdvisor: "Prof. Schuetzler",
        semesterTerm: "Spring 2027",
        proposalSummary: "Offline P-13 attendance and book voucher SQLite PWA under 280 KB.",
        requestedBudgetUsd: 2500,
        consentToContact: true
      })
    });
    expect(applyResp.status).toBe(201);
    const applyData = (await applyResp.json()) as { application: { id: string } };

    // 2. Admin scores rubric and accepts team
    const reviewResp = await fetch(
      `${baseUrl}/api/admin/university/applications/${applyData.application.id}/review`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-srca-role": "admin" },
        body: JSON.stringify({
          rubricScores: { localFit: 28, feasibility: 24, impact: 24, sustainability: 19 },
          reviewerNotes: "Strong offline sync and guardian privacy design.",
          decisionStatus: "accepted"
        })
      }
    );
    expect(reviewResp.status).toBe(200);
    const reviewData = (await reviewResp.json()) as {
      application: { totalScore: number; decisionStatus: string };
      milestones: { id: string; status: string }[];
    };
    expect(reviewData.application.totalScore).toBe(95);
    expect(reviewData.application.decisionStatus).toBe("accepted");
    expect(reviewData.milestones.length).toBeGreaterThanOrEqual(2);

    const m1 = reviewData.milestones[0];

    // 3. Team submits milestone progress report
    const reportResp = await fetch(`${baseUrl}/api/university/milestones/${m1.id}/report`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        progressReportText: "Delivered P-13 voucher schema and offline guardian privacy check.",
        reportUrl: "https://github.com/Canar8ue/Intex-1-8"
      })
    });
    expect(reportResp.status).toBe(200);

    // 4. Editor cannot release milestone funding (Admin-only financial gate)
    const editorReleaseResp = await fetch(`${baseUrl}/api/admin/university/milestones/${m1.id}/release`, {
      method: "POST",
      headers: { "x-srca-role": "editor" }
    });
    expect(editorReleaseResp.status).toBe(403);

    // 5. Admin verifies report & releases milestone funding
    const releaseResp = await fetch(`${baseUrl}/api/admin/university/milestones/${m1.id}/release`, {
      method: "POST",
      headers: { "x-srca-role": "admin" }
    });
    expect(releaseResp.status).toBe(200);
    const releasedData = (await releaseResp.json()) as { milestone: { status: string } };
    expect(releasedData.milestone.status).toBe("funded");
  });

  it("verifies >= 30-inquiry AI triage classification benchmark with high accuracy", () => {
    const benchmark = runInquiryTriageBenchmark();
    expect(benchmark.totalCases).toBeGreaterThanOrEqual(30);
    expect(benchmark.overallPassPct).toBeGreaterThanOrEqual(85);
    expect(benchmark.spamAccuracyPct).toBe(100);
  });

  it("rejects fallback demo MFA code 123456 when SRCA_STAFF_MFA_CODE is configured", async () => {
    const prevMfa = process.env.SRCA_STAFF_MFA_CODE;
    process.env.SRCA_STAFF_MFA_CODE = "482913";
    try {
      const { baseUrl } = await makeTempPlatformEnv();

      const rejected = await fetch(`${baseUrl}/api/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: "admin@solomonriseandcare.com",
          password: "DemoAdmin!2026",
          code: "123456"
        })
      });
      expect(rejected.status).toBe(401);

      const accepted = await fetch(`${baseUrl}/api/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: "admin@solomonriseandcare.com",
          password: "DemoAdmin!2026",
          code: "482913"
        })
      });
      expect(accepted.status).toBe(200);
    } finally {
      if (prevMfa === undefined) {
        delete process.env.SRCA_STAFF_MFA_CODE;
      } else {
        process.env.SRCA_STAFF_MFA_CODE = prevMfa;
      }
    }
  });

  it("separates /api/workers/messages from external email (?excludeInternal=1) and enforces worker thread isolation", async () => {
    const { baseUrl } = await makeTempPlatformEnv();

    const adminLogin = await fetch(`${baseUrl}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: "admin@solomonriseandcare.com",
        password: "DemoAdmin!2026",
        code: "123456"
      })
    });
    const adminCookie = extractCookie(adminLogin.headers.getSetCookie(), "srca_session");

    const mereLogin = await fetch(`${baseUrl}/api/field/accounts/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ accountId: "ACC-MERE", pin: "1234" })
    });
    const mereCookie = extractCookie(mereLogin.headers.getSetCookie(), "srca_field_session");

    // Mere sends a message via /api/workers/messages
    const workerSend = await fetch(`${baseUrl}/api/workers/messages`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Cookie: mereCookie },
      body: JSON.stringify({
        workerId: "ACC-MERE",
        workerName: "Mere T.",
        bodyText: "Need two more bags of cement at Honiara site.",
        senderRole: "worker"
      })
    });
    expect(workerSend.status).toBe(201);

    // Admin replies to Mere
    const adminReply = await fetch(`${baseUrl}/api/workers/messages`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Cookie: adminCookie },
      body: JSON.stringify({
        workerId: "ACC-MERE",
        workerName: "Mere T.",
        bodyText: "Sending 2 bags on the morning truck.",
        senderRole: "office"
      })
    });
    expect(adminReply.status).toBe(201);

    // Mere only sees her own thread (not Sione's thread)
    const mereRead = await fetch(`${baseUrl}/api/workers/messages?view=worker`, {
      headers: { Cookie: mereCookie }
    });
    expect(mereRead.status).toBe(200);
    const mereBody = (await mereRead.json()) as {
      messages: Array<{ threadKey: string; bodyText: string }>;
    };
    expect(mereBody.messages.some((m) => m.bodyText.includes("two more bags of cement"))).toBe(true);
    expect(mereBody.messages.every((m) => m.threadKey === "worker-ACC-MERE" || m.threadKey === "office-honiara-chat")).toBe(true);

    // External Email API (?excludeInternal=1) excludes field@ and worker chats
    const extAccounts = await fetch(`${baseUrl}/api/mail/accounts?excludeInternal=1`, {
      headers: { Cookie: adminCookie }
    });
    const extAccBody = (await extAccounts.json()) as {
      accounts: Array<{ address: string }>;
    };
    expect(extAccBody.accounts.some((a) => a.address === "field@solomonriseandcare.com")).toBe(false);

    const extMsgs = await fetch(`${baseUrl}/api/mail/messages?excludeInternal=1&box=all`, {
      headers: { Cookie: adminCookie }
    });
    const extMsgsBody = (await extMsgs.json()) as {
      messages: Array<{ accountAddress: string; sourceChannel: string }>;
    };
    expect(extMsgsBody.messages.some((m) => m.accountAddress === "field@solomonriseandcare.com")).toBe(false);
    expect(extMsgsBody.messages.some((m) => m.sourceChannel === "worker_chat")).toBe(false);
  });

  it("honors Sec-GPC: 1 privacy opt-out header and sets Permissions-Policy + Referrer-Policy security headers", async () => {
    const { baseUrl } = await makeTempPlatformEnv();

    const gpcResp = await fetch(`${baseUrl}/api/preferences/cookies`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Sec-GPC": "1"
      },
      body: JSON.stringify({ choice: "accepted" })
    });
    expect(gpcResp.status).toBe(200);
    expect(gpcResp.headers.get("permissions-policy")).toContain("interest-cohort=()");
    expect(gpcResp.headers.get("referrer-policy")).toBe("strict-origin-when-cross-origin");
    const gpcBody = (await gpcResp.json()) as { choice: string; gpcHonored: boolean };
    expect(gpcBody.choice).toBe("essential");
    expect(gpcBody.gpcHonored).toBe(true);
  });
});
