import fs from "node:fs";
import http from "node:http";
import os from "node:os";
import path from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { createApp } from "./index.js";
import { createFieldStore, type FieldStore } from "./db/fieldStore.js";
import { createMailStore } from "./db/mailStore.js";

const TINY_WEBP_DATA_URL =
  "data:image/webp;base64,UklGRh4AAABXRUJQVlA4TBEAAAAvAAAAAAfQ//73v/+BiOh/AAA=";

const cleanupTasks: (() => Promise<void> | void)[] = [];

async function makeTempEnv() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "srca-field-test-"));
  const mailStore = await createMailStore({
    sqlitePath: path.join(dir, "mail.sqlite"),
    seedInitialData: false
  });
  const fieldStore: FieldStore = await createFieldStore({
    sqlitePath: path.join(dir, "field.sqlite")
  });
  const app = createApp(mailStore, fieldStore);
  const server = http.createServer(app);
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  const addr = server.address();
  const baseUrl =
    typeof addr === "object" && addr ? `http://127.0.0.1:${addr.port}` : "http://127.0.0.1:0";

  cleanupTasks.push(async () => {
    await new Promise<void>((resolve) => server.close(() => resolve()));
    await fieldStore.close();
    await mailStore.close();
    fs.rmSync(dir, { recursive: true, force: true });
  });

  return { baseUrl, fieldStore };
}

afterEach(async () => {
  while (cleanupTasks.length > 0) {
    const task = cleanupTasks.pop();
    if (task) await task();
  }
});

describe("SRCA Field Operations & Offline Sync API", () => {
  it("passes 10-entry offline acceptance test with WebP media and strict clientUuid deduplication", async () => {
    const { baseUrl } = await makeTempEnv();

    const batch = Array.from({ length: 10 }, (_, idx) => ({
      clientUuid: `offline-batch-entry-${idx + 1}`,
      templateType: idx % 2 === 0 ? "wash_build" : "business_log",
      projectOrBusiness:
        idx % 2 === 0
          ? "Home WASH Stations (Honiara & Guadalcanal)"
          : "Pilot 1: Café & Shave Ice Shop",
      province: "Guadalcanal",
      siteName: "Honiara",
      pillar: idx % 2 === 0 ? "basic-human-needs" : "job-creation",
      entryType: idx % 2 === 0 ? "people served" : "business metrics",
      date: "2026-12-01",
      gps: `-9.44${idx}, 159.96${idx}`,
      peopleServed: 5 + idx,
      waterSystemsBuilt: idx % 2 === 0 ? 1 : 0,
      employeesCount: idx % 2 === 1 ? 3 : 0,
      hoursWorked: idx % 2 === 1 ? 24 : 0,
      monthlyRevenueSbd: idx % 2 === 1 ? 1620 : 0,
      photoLabel: `offline-capture-${idx + 1}.webp`,
      photoDataUrl: TINY_WEBP_DATA_URL,
      consentPersonName: `Honiara Team Lead ${idx + 1}`,
      isMinor: false,
      note: `Recorded in airplane mode #${idx + 1}`,
      recordedBy: "Field Officer A"
    }));

    const syncRes = await fetch(`${baseUrl}/api/field/sync`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-srca-role": "editor" },
      body: JSON.stringify({ entries: batch })
    });
    expect(syncRes.status).toBe(201);
    const syncBody = (await syncRes.json()) as {
      syncedCount: number;
      deduplicatedCount: number;
      entries: { id: string; reviewStatus: string; photoUrl?: string; monthlyRevenueUsd: number }[];
    };
    expect(syncBody.syncedCount).toBe(10);
    expect(syncBody.deduplicatedCount).toBe(0);
    expect(syncBody.entries).toHaveLength(10);
    expect(syncBody.entries.every((e) => e.reviewStatus === "pending")).toBe(true);
    expect(syncBody.entries[1].monthlyRevenueUsd).toBe(200); // 1620 SBD / 8.1

    // Re-syncing the exact same offline batch must deduplicate cleanly with 0 duplicates
    const retryRes = await fetch(`${baseUrl}/api/field/sync`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-srca-role": "editor" },
      body: JSON.stringify({ entries: batch })
    });
    expect(retryRes.status).toBe(201);
    const retryBody = (await retryRes.json()) as {
      syncedCount: number;
      deduplicatedCount: number;
    };
    expect(retryBody.deduplicatedCount).toBe(10);
    expect(retryBody.syncedCount).toBe(0);

    // Verify compressed WebP image is served from DB media endpoint
    const mediaPath = syncBody.entries[0].photoUrl!;
    expect(mediaPath).toMatch(/^\/api\/field\/media\/MED-/);
    const mediaRes = await fetch(`${baseUrl}${mediaPath}`);
    expect(mediaRes.status).toBe(200);
    expect(mediaRes.headers.get("content-type")).toBe("image/webp");

    // Verify 7 seeded + 10 synced = 17 total rows
    const listRes = await fetch(`${baseUrl}/api/field/entries`);
    const listBody = (await listRes.json()) as { entries: unknown[] };
    expect(listBody.entries).toHaveLength(17);
  });

  it("supports two-phase Data-Saver sync (text first, photo later on Wi-Fi)", async () => {
    const { baseUrl } = await makeTempEnv();

    const res1 = await fetch(`${baseUrl}/api/field/sync`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        clientUuid: "wifi-deferred-1",
        templateType: "home_repair",
        projectOrBusiness: "Cyclone-Safe Home Repairs & Widow Support",
        province: "Malaita",
        siteName: "Auki",
        pillar: "basic-human-needs",
        entryType: "visit",
        date: "2026-12-01",
        peopleServed: 6,
        photoPendingWifi: true,
        consentPersonName: "Widow Family Household",
        note: "Timber bracing installed; awaiting Wi-Fi to upload repair photos.",
        recordedBy: "Auki Crew"
      })
    });
    expect(res1.status).toBe(201);
    const body1 = (await res1.json()) as {
      entries: { id: string; photoPendingWifi: boolean; photoUrl?: string }[];
    };
    const entryId = body1.entries[0].id;
    expect(body1.entries[0].photoPendingWifi).toBe(true);
    expect(body1.entries[0].photoUrl).toBeUndefined();

    const res2 = await fetch(`${baseUrl}/api/field/entries/${entryId}/media`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        slot: "primary",
        dataUrl: TINY_WEBP_DATA_URL,
        photoLabel: "auki-home-after.webp"
      })
    });
    expect(res2.status).toBe(200);
    const body2 = (await res2.json()) as {
      entry: { photoPendingWifi: boolean; photoUrl?: string; photoLabel?: string };
    };
    expect(body2.entry.photoPendingWifi).toBe(false);
    expect(body2.entry.photoUrl).toMatch(/^\/api\/field\/media\/MED-/);
    expect(body2.entry.photoLabel).toBe("auki-home-after.webp");
  });

  it("detects stale-revision offline edits as side-by-side conflicts and applies chosen Version B", async () => {
    const { baseUrl } = await makeTempEnv();

    const conflictSync = await fetch(`${baseUrl}/api/field/sync`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        clientUuid: "conflict-edit-offline-1",
        targetEntryId: "FE-2026-043",
        baseRevision: 0,
        projectOrBusiness: "Outer-Island WASH & Home Repair Follow-Up",
        province: "Malaita",
        siteName: "Auki",
        pillar: "basic-human-needs",
        entryType: "visit",
        date: "2026-12-01",
        peopleServed: 38,
        note: "Updated headcount after outer-village census (38 served).",
        recordedBy: "Malaita Crew Lead B"
      })
    });
    expect(conflictSync.status).toBe(201);
    const syncData = (await conflictSync.json()) as {
      conflicts: { id: string; entryId: string }[];
    };
    expect(syncData.conflicts).toHaveLength(1);
    const conflictId = syncData.conflicts[0].id;

    // Server record FE-2026-043 must NOT have been silently overwritten yet
    const beforeResolve = await (await fetch(`${baseUrl}/api/field/entries`)).json() as {
      entries: { id: string; peopleServed: number }[];
    };
    const untouched = beforeResolve.entries.find((e) => e.id === "FE-2026-043");
    expect(untouched?.peopleServed).toBe(24);

    // Resolve choosing Version B
    const resolveRes = await fetch(`${baseUrl}/api/field/conflicts/${conflictId}/resolve`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-srca-role": "admin" },
      body: JSON.stringify({ choice: "B" })
    });
    expect(resolveRes.status).toBe(200);
    const resolvedBody = (await resolveRes.json()) as {
      entries: { id: string; peopleServed: number; note: string }[];
      conflict: { resolvedChoice: string };
    };
    expect(resolvedBody.conflict.resolvedChoice).toBe("B");
    const updated = resolvedBody.entries.find((e) => e.id === "FE-2026-043");
    expect(updated?.peopleServed).toBe(38);
    expect(updated?.note).toContain("38 served");
  });

  it("enforces guardian consent on minors, blocks viewer writes, and immediately revokes media on consent withdrawal", async () => {
    const { baseUrl } = await makeTempEnv();

    // Missing guardian name when isMinor + photoDataUrl must return 400
    const badMinorRes = await fetch(`${baseUrl}/api/field/sync`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        clientUuid: "minor-no-guardian-1",
        templateType: "p13_education",
        projectOrBusiness: "Church P-13 School Fees & Supplies",
        province: "Guadalcanal",
        siteName: "Honiara",
        pillar: "education",
        entryType: "people served",
        date: "2026-12-01",
        peopleServed: 1,
        photoDataUrl: TINY_WEBP_DATA_URL,
        consentPersonName: "Student A",
        isMinor: true,
        recordedBy: "Education Officer"
      })
    });
    expect(badMinorRes.status).toBe(400);

    // Valid minor entry with guardianName succeeds
    const okMinorRes = await fetch(`${baseUrl}/api/field/sync`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        clientUuid: "minor-with-guardian-1",
        templateType: "p13_education",
        projectOrBusiness: "Church P-13 School Fees & Supplies",
        province: "Guadalcanal",
        siteName: "Honiara",
        pillar: "education",
        entryType: "people served",
        date: "2026-12-01",
        peopleServed: 1,
        photoDataUrl: TINY_WEBP_DATA_URL,
        consentPersonName: "Student A",
        isMinor: true,
        guardianName: "Mary T. (Parent)",
        recordedBy: "Education Officer"
      })
    });
    expect(okMinorRes.status).toBe(201);
    const created = ((await okMinorRes.json()) as {
      entries: { id: string; photoUrl: string }[];
    }).entries[0];

    // Viewer role cannot approve or withdraw consent
    const viewerReview = await fetch(`${baseUrl}/api/field/entries/${created.id}/review`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-srca-role": "viewer" },
      body: JSON.stringify({ status: "approved" })
    });
    expect(viewerReview.status).toBe(403);

    // Admin approves, then withdraws consent -> media immediately returns 403
    const adminReview = await fetch(`${baseUrl}/api/field/entries/${created.id}/review`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-srca-role": "admin" },
      body: JSON.stringify({ status: "approved" })
    });
    expect(adminReview.status).toBe(200);
    expect((await fetch(`${baseUrl}${created.photoUrl}`)).status).toBe(200);

    const withdrawRes = await fetch(`${baseUrl}/api/field/entries/${created.id}/consent`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-srca-role": "admin" },
      body: JSON.stringify({ withdrawn: true })
    });
    expect(withdrawRes.status).toBe(200);
    expect((await fetch(`${baseUrl}${created.photoUrl}`)).status).toBe(403);
  });

  it("scrubs beneficiary PII and extracts structured drafts from English & Pijin voice notes", async () => {
    const { baseUrl } = await makeTempEnv();

    const statusRes = await fetch(`${baseUrl}/api/field/voice-status`);
    expect(statusRes.status).toBe(200);
    const statusBody = (await statusRes.json()) as {
      zaiConfigured: boolean;
      deepseekConfigured: boolean;
    };
    expect(typeof statusBody.zaiConfigured).toBe("boolean");
    expect(typeof statusBody.deepseekConfigured).toBe("boolean");

    // 1. Pijin WASH voice note containing email, phone, and child name -> PII scrubbed
    const washRes = await fetch(`${baseUrl}/api/field/voice-transcribe`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-srca-role": "editor" },
      body: JSON.stringify({
        language: "pis",
        transcriptText:
          "Mifala fixim wara borehole lo Auki fo 24 households. Flow hem gud tumas. Child: John Keni, phone +677 7491234, email john@example.com."
      })
    });
    expect(washRes.status).toBe(200);
    const washBody = (await washRes.json()) as {
      transcript: string;
      draft: {
        templateType: string;
        province: string;
        beneficiaries: number;
        minorPresent: boolean;
      };
    };
    expect(washBody.transcript).not.toContain("John Keni");
    expect(washBody.transcript).not.toContain("7491234");
    expect(washBody.transcript).not.toContain("john@example.com");
    expect(washBody.draft.templateType).toBe("wash_build");
    expect(washBody.draft.province).toBe("Malaita");
    expect(washBody.draft.beneficiaries).toBe(24);
    expect(washBody.draft.minorPresent).toBe(true);

    // 2. Business SBD log in Honiara -> extracts monthlyRevenueSbd and Guadalcanal
    const bizRes = await fetch(`${baseUrl}/api/field/voice-transcribe`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-srca-role": "editor" },
      body: JSON.stringify({
        language: "en",
        transcriptText:
          "Visited our community solar shop in Honiara. 6 people trained today and weekly sales reached SBD 4200."
      })
    });
    expect(bizRes.status).toBe(200);
    const bizBody = (await bizRes.json()) as {
      draft: {
        templateType: string;
        province: string;
        monthlyRevenueSbd?: number;
        beneficiaries: number;
      };
    };
    expect(bizBody.draft.templateType).toBe("business_log");
    expect(bizBody.draft.province).toBe("Guadalcanal");
    expect(bizBody.draft.monthlyRevenueSbd).toBe(4200);
    expect(bizBody.draft.beneficiaries).toBe(6);

    // 3. Viewer role blocked from voice endpoint
    const viewerVoice = await fetch(`${baseUrl}/api/field/voice-transcribe`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-srca-role": "viewer" },
      body: JSON.stringify({ transcriptText: "Helped 8 students in Kirakira school." })
    });
    expect(viewerVoice.status).toBe(403);

    // 4. Voice note with no count defaults beneficiaries to 1
    const noCountVoice = await fetch(`${baseUrl}/api/field/voice-transcribe`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-srca-role": "editor" },
      body: JSON.stringify({ transcriptText: "Checked water borehole in Ulawa today." })
    });
    expect(noCountVoice.status).toBe(200);
    const noCountBody = (await noCountVoice.json()) as { draft: { beneficiaries: number } };
    expect(noCountBody.draft.beneficiaries).toBe(1);
  });

  it("lists seeded worker accounts without pinHash, verifies PIN login, and registers new accounts", async () => {
    const { baseUrl } = await makeTempEnv();

    const listRes = await fetch(`${baseUrl}/api/field/accounts`);
    expect(listRes.status).toBe(200);
    const listBody = (await listRes.json()) as {
      accounts: Array<Record<string, unknown>>;
    };
    expect(listBody.accounts.length).toBeGreaterThanOrEqual(4);
    expect(listBody.accounts[0]).not.toHaveProperty("pinHash");
    expect(listBody.accounts[0]).not.toHaveProperty("pin_hash");

    // Wrong PIN returns 401
    const badLogin = await fetch(`${baseUrl}/api/field/accounts/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ accountId: "ACC-MERE", pin: "9999" })
    });
    expect(badLogin.status).toBe(401);

    // Valid PIN returns 200 with account
    const okLogin = await fetch(`${baseUrl}/api/field/accounts/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ accountId: "ACC-MERE", pin: "1234" })
    });
    expect(okLogin.status).toBe(200);
    const okBody = (await okLogin.json()) as { account: { id: string; displayName: string } };
    expect(okBody.account.displayName).toBe("Mere T.");

    // Register new account and verify login
    const regRes = await fetch(`${baseUrl}/api/field/accounts/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        displayName: "Peter M.",
        pin: "4321",
        defaultIsland: "Gizo",
        defaultProvince: "Western Province"
      })
    });
    expect(regRes.status).toBe(201);
    const regBody = (await regRes.json()) as { account: { id: string; displayName: string } };
    expect(regBody.account.displayName).toBe("Peter M.");

    const loginNew = await fetch(`${baseUrl}/api/field/accounts/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ accountId: regBody.account.id, pin: "4321" })
    });
    expect(loginNew.status).toBe(200);
  });

  it("records approvedAt and approvedBy when approving a field entry and clears them on rejection", async () => {
    const { baseUrl } = await makeTempEnv();

    const approveRes = await fetch(`${baseUrl}/api/field/entries/FE-2026-043/review`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-srca-role": "admin",
        "x-srca-actor": "Tanner Abbott"
      },
      body: JSON.stringify({ status: "approved" })
    });
    expect(approveRes.status).toBe(200);
    const approveBody = (await approveRes.json()) as {
      entry: { reviewStatus: string; approvedAt?: string; approvedBy?: string };
    };
    expect(approveBody.entry.reviewStatus).toBe("approved");
    expect(approveBody.entry.approvedAt).toBeTruthy();
    expect(approveBody.entry.approvedBy).toBe("Tanner Abbott");

    const rejectRes = await fetch(`${baseUrl}/api/field/entries/FE-2026-043/review`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-srca-role": "admin" },
      body: JSON.stringify({ status: "rejected", reviewNote: "Recount" })
    });
    expect(rejectRes.status).toBe(200);
    const rejectBody = (await rejectRes.json()) as {
      entry: { reviewStatus: string; approvedAt?: string };
    };
    expect(rejectBody.entry.reviewStatus).toBe("rejected");
    expect(rejectBody.entry.approvedAt).toBeUndefined();
  });

  it("computes /api/public/impact-summary strictly from approved entries and updates live on approval", async () => {
    const { baseUrl } = await makeTempEnv();

    const beforeRes = await fetch(`${baseUrl}/api/public/impact-summary`);
    expect(beforeRes.status).toBe(200);
    const before = (await beforeRes.json()) as {
      peopleServed: number;
      washStationsBuilt: number;
      washPeopleServed: number;
      childrenInSchool: number;
      localEmployees: number;
    };
    expect(before.peopleServed).toBe(1602);
    expect(before.washStationsBuilt).toBe(105);
    expect(before.washPeopleServed).toBe(450);

    // Sync a new pending WASH entry helping 3 people — must NOT affect public summary before approval
    const syncRes = await fetch(`${baseUrl}/api/field/sync`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-srca-role": "editor" },
      body: JSON.stringify({
        clientUuid: "public-summary-live-test-1",
        templateType: "wash_build",
        projectOrBusiness: "Home WASH Stations (Honiara & Guadalcanal)",
        province: "Malaita",
        siteName: "Auki",
        pillar: "basic-human-needs",
        entryType: "people served",
        date: "2026-12-03",
        peopleServed: 3,
        waterSystemsBuilt: 1,
        note: "Installed rainwater tank for Auki family.",
        recordedBy: "Sione K."
      })
    });
    expect(syncRes.status).toBe(201);
    const syncedId = ((await syncRes.json()) as { entries: { id: string }[] }).entries[0].id;

    const whilePending = (await (await fetch(`${baseUrl}/api/public/impact-summary`)).json()) as {
      peopleServed: number;
      washStationsBuilt: number;
    };
    expect(whilePending.peopleServed).toBe(1602);
    expect(whilePending.washStationsBuilt).toBe(105);

    // Approve in Admin -> /api/public/impact-summary updates immediately to 1605 and 106!
    const approveRes = await fetch(`${baseUrl}/api/field/entries/${syncedId}/review`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-srca-role": "admin" },
      body: JSON.stringify({ status: "approved" })
    });
    expect(approveRes.status).toBe(200);

    const after = (await (await fetch(`${baseUrl}/api/public/impact-summary`)).json()) as {
      peopleServed: number;
      washStationsBuilt: number;
      washPeopleServed: number;
      asOfDate: string;
    };
    expect(after.peopleServed).toBe(1605);
    expect(after.washStationsBuilt).toBe(106);
    expect(after.washPeopleServed).toBe(453);
    expect(after.asOfDate).toBe("December 2026");

    // Admin-only DELETE removes test entry cleanly; editor/viewer blocked with 403
    const editorDel = await fetch(`${baseUrl}/api/field/entries/${syncedId}`, {
      method: "DELETE",
      headers: { "x-srca-role": "editor" }
    });
    expect(editorDel.status).toBe(403);

    const adminDel = await fetch(`${baseUrl}/api/field/entries/${syncedId}`, {
      method: "DELETE",
      headers: { "x-srca-role": "admin" }
    });
    expect(adminDel.status).toBe(200);

    const afterDelete = (await (await fetch(`${baseUrl}/api/public/impact-summary`)).json()) as {
      peopleServed: number;
      washStationsBuilt: number;
    };
    expect(afterDelete.peopleServed).toBe(1602);
    expect(afterDelete.washStationsBuilt).toBe(105);
  });
});
