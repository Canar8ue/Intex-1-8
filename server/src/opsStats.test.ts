import fs from "node:fs";
import http from "node:http";
import os from "node:os";
import path from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { createApp } from "./index.js";
import { createFieldStore, type FieldStore } from "./db/fieldStore.js";
import { createMailStore } from "./db/mailStore.js";
import { createOpsStore, type OpsStore } from "./db/opsStore.js";

const cleanupTasks: (() => Promise<void> | void)[] = [];

async function makeTempEnv() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "srca-ops-test-"));
  const mailStore = await createMailStore({
    sqlitePath: path.join(dir, "mail.sqlite"),
    seedInitialData: false
  });
  const fieldStore: FieldStore = await createFieldStore({
    sqlitePath: path.join(dir, "field.sqlite")
  });
  const opsStore: OpsStore = await createOpsStore({
    sqlitePath: path.join(dir, "ops.sqlite")
  });

  const app = createApp(mailStore, fieldStore, opsStore);
  const server = http.createServer(app);
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  const addr = server.address();
  const baseUrl =
    typeof addr === "object" && addr ? `http://127.0.0.1:${addr.port}` : "http://127.0.0.1:0";

  cleanupTasks.push(async () => {
    await new Promise<void>((resolve) => server.close(() => resolve()));
    await opsStore.close();
    await fieldStore.close();
    await mailStore.close();
    fs.rmSync(dir, { recursive: true, force: true });
  });

  return { baseUrl };
}

afterEach(async () => {
  while (cleanupTasks.length > 0) {
    const task = cleanupTasks.pop();
    if (task) await task();
  }
});

interface OpsSummaryPayload {
  period: string;
  peopleHelped: {
    approvedThisPeriod: number;
    pendingThisPeriod: number;
    allTimeApproved: number;
    fieldReportsThisPeriod: number;
  };
  clockedHours: {
    totalHours: number;
    fieldAppHours: number;
    crewTimesheetHours: number;
    activeStaffCount: number;
  };
  cashFlow: {
    officeInUsd: number;
    fieldRevenueInUsd: number;
    totalInUsd: number;
    officeOutUsd: number;
    fieldExpensesOutUsd: number;
    totalOutUsd: number;
    netUsd: number;
    programDirectPct: number;
  };
  fieldConnection: {
    totalEntries: number;
    approvedCount: number;
    pendingCount: number;
  };
}

describe("SRCA Business Owner Ops Summary & Field Connection API", () => {
  it("returns period rollups and reflects live Field PWA sync, hours, revenue, expenses, and approval", async () => {
    const { baseUrl } = await makeTempEnv();

    const monthRes = await fetch(`${baseUrl}/api/admin/ops-summary?period=month`);
    expect(monthRes.status).toBe(200);
    const monthBefore = (await monthRes.json()) as OpsSummaryPayload;

    expect(monthBefore.peopleHelped.approvedThisPeriod).toBeGreaterThan(0);
    expect(monthBefore.clockedHours.totalHours).toBeGreaterThan(0);
    expect(monthBefore.cashFlow.totalInUsd).toBeGreaterThan(0);
    expect(monthBefore.cashFlow.totalOutUsd).toBeGreaterThan(0);
    expect(monthBefore.fieldConnection.totalEntries).toBeGreaterThan(0);

    const quarterRes = await fetch(`${baseUrl}/api/admin/ops-summary?period=quarter`);
    const quarterData = (await quarterRes.json()) as OpsSummaryPayload;
    expect(quarterData.cashFlow.totalInUsd).toBeGreaterThanOrEqual(monthBefore.cashFlow.totalInUsd);
    expect(quarterData.clockedHours.totalHours).toBeGreaterThanOrEqual(
      monthBefore.clockedHours.totalHours
    );

    const syncRes = await fetch(`${baseUrl}/api/field/sync`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-srca-role": "editor" },
      body: JSON.stringify({
        entries: [
          {
            clientUuid: "ops-bridge-field-test-1",
            templateType: "business_log",
            projectOrBusiness: "Pilot 1: Café & Shave Ice Shop",
            province: "Guadalcanal",
            siteName: "Honiara",
            pillar: "job-creation",
            entryType: "business metrics",
            date: "2026-12-01",
            peopleServed: 18,
            employeesCount: 4,
            hoursWorked: 6.5,
            monthlyRevenueSbd: 2430,
            monthlyRevenueUsd: 300,
            templateData: { expensesUsd: 75 },
            note: "Live Field PWA shift + café sales + ice supply expense",
            recordedBy: "Mere T."
          }
        ]
      })
    });
    expect(syncRes.status).toBe(201);
    const syncBody = (await syncRes.json()) as { entries: { id: string }[] };
    const newEntryId = syncBody.entries[0].id;

    const afterSyncRes = await fetch(`${baseUrl}/api/admin/ops-summary?period=month`);
    const afterSync = (await afterSyncRes.json()) as OpsSummaryPayload;

    expect(afterSync.peopleHelped.pendingThisPeriod).toBe(
      monthBefore.peopleHelped.pendingThisPeriod + 18
    );
    expect(afterSync.clockedHours.fieldAppHours).toBe(
      monthBefore.clockedHours.fieldAppHours + 6.5
    );
    expect(afterSync.cashFlow.fieldRevenueInUsd).toBe(
      monthBefore.cashFlow.fieldRevenueInUsd + 300
    );
    expect(afterSync.cashFlow.fieldExpensesOutUsd).toBe(
      monthBefore.cashFlow.fieldExpensesOutUsd + 75
    );
    expect(afterSync.fieldConnection.pendingCount).toBe(
      monthBefore.fieldConnection.pendingCount + 1
    );

    const approveRes = await fetch(
      `${baseUrl}/api/field/entries/${encodeURIComponent(newEntryId)}/review`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-srca-role": "admin" },
        body: JSON.stringify({ status: "approved" })
      }
    );
    expect(approveRes.status).toBe(200);

    const afterApproveRes = await fetch(`${baseUrl}/api/admin/ops-summary?period=month`);
    const afterApprove = (await afterApproveRes.json()) as OpsSummaryPayload & {
      monthlyTrend?: Array<{ monthKey: string; label: string; inUsd: number; outUsd: number }>;
    };
    expect(afterApprove.peopleHelped.approvedThisPeriod).toBe(
      monthBefore.peopleHelped.approvedThisPeriod + 18
    );
    expect(Array.isArray(afterApprove.monthlyTrend)).toBe(true);
    expect((afterApprove.monthlyTrend ?? []).length).toBeGreaterThanOrEqual(3);
  });

  it("persists office ledger entries and clocked hours and enforces viewer RBAC", async () => {
    const { baseUrl } = await makeTempEnv();

    const viewerLedger = await fetch(`${baseUrl}/api/admin/ledger`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-srca-role": "viewer" },
      body: JSON.stringify({
        direction: "in",
        category: "Donor Gift",
        description: "Blocked write test",
        amountUsd: 500
      })
    });
    expect(viewerLedger.status).toBe(403);

    const viewerClock = await fetch(`${baseUrl}/api/field/clock`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-srca-role": "viewer" },
      body: JSON.stringify({
        staffName: "Sione K.",
        teamOrSite: "Auki WASH Crew",
        hours: 8
      })
    });
    expect(viewerClock.status).toBe(403);

    const beforeRes = await fetch(`${baseUrl}/api/admin/ops-summary?period=month`);
    const before = (await beforeRes.json()) as OpsSummaryPayload;

    const addLedgerRes = await fetch(`${baseUrl}/api/admin/ledger`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-srca-role": "admin",
        "x-srca-actor": "Tanner Abbott"
      },
      body: JSON.stringify({
        entryDate: "2026-12-01",
        direction: "out",
        category: "Solar Battery Replacements",
        pillar: "education",
        description: "Replacement batteries for Honiara study center",
        amountUsd: 420,
        isProgram: true
      })
    });
    expect(addLedgerRes.status).toBe(201);

    const addHoursRes = await fetch(`${baseUrl}/api/field/clock`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-srca-role": "editor" },
      body: JSON.stringify({
        workDate: "2026-12-01",
        staffName: "Lina R.",
        teamOrSite: "Kirakira Scoping Team",
        pillar: "job-creation",
        hours: 12.5,
        note: "Community sewing workshop setup"
      })
    });
    expect(addHoursRes.status).toBe(201);

    const afterRes = await fetch(`${baseUrl}/api/admin/ops-summary?period=month`);
    const after = (await afterRes.json()) as OpsSummaryPayload;

    expect(after.cashFlow.officeOutUsd).toBe(before.cashFlow.officeOutUsd + 420);
    expect(after.clockedHours.crewTimesheetHours).toBe(
      before.clockedHours.crewTimesheetHours + 12.5
    );
  });
});
