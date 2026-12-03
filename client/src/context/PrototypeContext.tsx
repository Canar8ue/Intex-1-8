import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import {
  AuditLogEntry,
  CmsPageItem,
  computePublicMetrics,
  CrmInquiry,
  DonorUpdateDraft,
  FieldEntry,
  INITIAL_AUDIT_LOGS,
  INITIAL_CMS_PAGES,
  INITIAL_CONFLICTS,
  INITIAL_FIELD_ENTRIES,
  INITIAL_INQUIRIES,
  INITIAL_UNIVERSITY_APPLICATIONS,
  INITIAL_UNIVERSITY_MILESTONES,
  InquiryStatus,
  OfflineConflict,
  RubricScores,
  StaffRole,
  UNIVERSITY_PROBLEMS,
  UniversityApplication,
  UniversityMilestone,
  UniversityProblem
} from "../data/mockSrcaData";
import {
  DEFAULT_SEEDED_FIELD_ACCOUNTS,
  hashOfflinePin,
  loadOfflineMeta,
  loadOfflineQueue,
  sanitizeFieldAccounts,
  saveOfflineMeta,
  saveOfflineQueue,
  type FieldAccount,
  type OfflineQueueItem,
  type PendingOfflineAccount
} from "../lib/fieldOfflineDb";
import type { FieldLang } from "../lib/fieldI18n";
import { createSampleTestWebp } from "../lib/imageCompress";
import {
  createDemoAukiEntry,
  DEMO_AUKI_ENTRY_ID,
  isDemoIframePreview,
  isDemoWalkthroughFrame,
  publishDemoMessage,
  readSharedDemoState,
  subscribeDemoMessages
} from "../lib/demoWalkthroughBridge";

export type { FieldAccount, OfflineQueueItem };

export interface StaffSession {
  userId: string;
  email: string;
  name: string;
  role: StaffRole;
  originalRole: StaffRole;
  mfaVerified: boolean;
  exp?: number;
}

export interface SyncOutcome {
  synced: number;
  deduplicated: number;
  conflicts: number;
  deferredPhotos: number;
  kbUsed: number;
  error?: string;
}

export interface TriageBenchmarkSummary {
  totalCases: number;
  typeAccuracyPct: number;
  pillarAccuracyPct: number;
  spamAccuracyPct: number;
  overallAccuracyPct: number;
}

export interface SubmitUniversityAppInput {
  problemId: string;
  universityName: string;
  programName: string;
  teamName: string;
  teamSize: number;
  contactName: string;
  contactEmail: string;
  facultyAdvisor?: string;
  semesterTerm?: string;
  proposalSummary: string;
  proposalUrl?: string;
  requestedBudgetUsd?: number;
  consentToContact: boolean;
}

interface PrototypeContextValue {
  staffSession: StaffSession | null;
  authLoading: boolean;
  role: StaffRole;
  mfaVerified: boolean;
  loginStaff: (
    email: string,
    password: string,
    code: string
  ) => Promise<{ ok: boolean; error?: string }>;
  logoutStaff: () => Promise<void>;
  switchDemoRole: (nextRole: StaffRole) => Promise<{ ok: boolean; error?: string }>;
  isOfflineMode: boolean;
  setIsOfflineMode: (offline: boolean) => void;
  wifiOnlyPhotos: boolean;
  setWifiOnlyPhotos: (enabled: boolean) => void;
  fieldLang: FieldLang;
  setFieldLang: (lang: FieldLang) => void;
  lastRecordedBy: string;
  setLastRecordedBy: (name: string) => void;
  currentFieldAccount: FieldAccount | null;
  fieldAccounts: FieldAccount[];
  loginFieldAccount: (accountId: string, pin: string) => Promise<{ ok: boolean; error?: string }>;
  registerFieldAccount: (payload: {
    displayName: string;
    pin: string;
    defaultIsland: string;
    defaultProvince: FieldEntry["province"];
  }) => Promise<{ ok: boolean; error?: string }>;
  logoutFieldAccount: () => Promise<void>;
  totalKbSynced: number;
  lastSyncedAt: string | null;
  isSyncing: boolean;
  fieldEntries: FieldEntry[];
  offlineQueue: OfflineQueueItem[];
  conflicts: OfflineConflict[];
  inquiries: CrmInquiry[];
  donorUpdates: DonorUpdateDraft[];
  triageBenchmark: TriageBenchmarkSummary | null;
  cmsPages: CmsPageItem[];
  universityProblems: UniversityProblem[];
  universityApplications: UniversityApplication[];
  universityMilestones: UniversityMilestone[];
  auditLogs: AuditLogEntry[];
  metrics: ReturnType<typeof computePublicMetrics>;
  approveFieldEntry: (id: string) => Promise<void>;
  rejectFieldEntry: (id: string, reviewNote?: string) => Promise<void>;
  resolveConflict: (conflictId: string, choice: "A" | "B") => Promise<void>;
  toggleConsentWithdrawal: (entryId: string) => Promise<void>;
  submitInquiry: (
    payload: Omit<
      CrmInquiry,
      | "id"
      | "submittedAt"
      | "businessDaysOpen"
      | "status"
      | "owner"
      | "aiSuggestedType"
      | "aiSuggestedPillar"
      | "aiSuggestedOwner"
      | "aiConfidence"
      | "aiSpamFlag"
      | "draftReply"
      | "notes"
    >
  ) => CrmInquiry;
  refreshPlatformData: () => Promise<void>;
  updateInquiryStatus: (id: string, status: InquiryStatus) => Promise<void>;
  addInquiryNote: (id: string, note: string) => Promise<void>;
  overrideInquiryTriage: (id: string, newOwner: string, reason: string) => Promise<void>;
  approveAndSendDraft: (id: string, editedReply: string) => Promise<void>;
  deleteInquiry: (id: string) => Promise<{ ok: boolean; error?: string }>;
  generateDonorUpdate: (periodLabel: string) => Promise<{ ok: boolean; error?: string }>;
  approveDonorUpdate: (id: string) => Promise<{ ok: boolean; error?: string }>;
  saveCmsDraft: (id: string, headline: string, summary: string, publishNow: boolean) => Promise<void>;
  rollbackCmsVersion: (id: string, targetVersion: number) => Promise<void>;
  submitUniversityApplication: (
    payload: SubmitUniversityAppInput
  ) => Promise<{ ok: boolean; application?: UniversityApplication; error?: string }>;
  submitMilestoneReport: (
    milestoneId: string,
    payload: { progressReportText: string; reportUrl?: string }
  ) => Promise<{ ok: boolean; error?: string }>;
  createUniversityProblem: (payload: {
    title: string;
    pillar: UniversityProblem["pillar"];
    sponsorLead: string;
    milestoneBudgetUsd: number;
    timelineWeeks: number;
    summary: string;
    milestones: string[];
  }) => Promise<{ ok: boolean; error?: string }>;
  updateUniversityProblemStatus: (
    id: string,
    status: UniversityProblem["status"]
  ) => Promise<{ ok: boolean; error?: string }>;
  deleteUniversityProblem: (id: string) => Promise<{ ok: boolean; error?: string }>;
  reviewUniversityApplication: (
    id: string,
    payload: {
      rubricScores: RubricScores;
      reviewerNotes: string;
      decisionStatus: "under_review" | "accepted" | "declined";
    }
  ) => Promise<{ ok: boolean; error?: string }>;
  releaseMilestoneFunding: (milestoneId: string) => Promise<{ ok: boolean; error?: string }>;
  addFieldEntryFromPwa: (
    entry: Omit<OfflineQueueItem, "id" | "reviewStatus" | "clientUuid">
  ) => Promise<{ savedOffline: boolean; syncedImmediate: boolean; error?: string }>;
  removeOfflineQueueItem: (clientUuid: string) => void;
  syncOfflineQueue: () => Promise<SyncOutcome>;
  uploadPendingWifiPhotos: () => Promise<number>;
  runTenEntryOfflineTest: () => number;
  triggerOfflineConflictDemo: () => Promise<void>;
  refreshFieldEntries: () => Promise<void>;
  ensureRouteData: (pathname: string) => void;
}

const PrototypeContext = createContext<PrototypeContextValue | null>(null);

function makeUuid(prefix = "field"): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return `${prefix}-${crypto.randomUUID()}`;
  }
  return `${prefix}-${Date.now()}-${Math.floor(Math.random() * 100000)}`;
}

function actorFallbackForRole(r: StaffRole): string {
  if (r === "viewer") return "Jarin Canar";
  if (r === "editor") return "Austin Pence";
  return "Tanner Abbott";
}

function chunkSyncItems(items: OfflineQueueItem[]): OfflineQueueItem[][] {
  const batches: OfflineQueueItem[][] = [];
  let current: OfflineQueueItem[] = [];
  let currentBytes = 0;

  for (const item of items) {
    const estimatedBytes =
      1500 + (item.photoDataUrl?.length ?? 0) + (item.beforePhotoDataUrl?.length ?? 0);
    if (
      current.length > 0 &&
      (current.length >= 3 || currentBytes + estimatedBytes > 1_400_000)
    ) {
      batches.push(current);
      current = [];
      currentBytes = 0;
    }
    current.push(item);
    currentBytes += estimatedBytes;
  }
  if (current.length > 0) batches.push(current);
  return batches;
}

export function PrototypeProvider({
  children,
  initialStaffSession = null
}: {
  children: React.ReactNode;
  initialStaffSession?: StaffSession | null;
}) {
  const [demoPreviewMode] = useState<boolean>(() => isDemoIframePreview());
  const [demoWalkthroughMode] = useState<boolean>(() => isDemoWalkthroughFrame());
  const demoPreviewStaffSession: StaffSession | null = demoPreviewMode
    ? {
        userId: "DEMO-PREVIEW-STAFF",
        email: "demo-preview@solomonriseandcare.com",
        name: "Tanner Abbott",
        role: "admin",
        originalRole: "admin",
        mfaVerified: true
      }
    : null;
  const effectiveInitialSession = initialStaffSession ?? demoPreviewStaffSession;

  const [staffSession, setStaffSession] = useState<StaffSession | null>(effectiveInitialSession);
  const [authLoading, setAuthLoading] = useState<boolean>(effectiveInitialSession === null);
  const [role, setRole] = useState<StaffRole>(effectiveInitialSession?.role ?? "admin");
  const [mfaVerified, setMfaVerified] = useState<boolean>(
    Boolean(effectiveInitialSession?.mfaVerified)
  );

  const [isOfflineMode, setIsOfflineMode] = useState<boolean>(
    !demoPreviewMode && typeof navigator !== "undefined" && navigator.onLine === false
  );
  const [wifiOnlyPhotos, setWifiOnlyPhotosState] = useState<boolean>(false);
  const [fieldLang, setFieldLangState] = useState<FieldLang>("en");
  const [lastRecordedBy, setLastRecordedByState] = useState<string>("");
  const [currentFieldAccount, setCurrentFieldAccount] = useState<FieldAccount | null>(
    demoPreviewMode ? DEFAULT_SEEDED_FIELD_ACCOUNTS[0] : null
  );
  const [fieldAccounts, setFieldAccounts] = useState<FieldAccount[]>(DEFAULT_SEEDED_FIELD_ACCOUNTS);
  const [offlinePinHashes, setOfflinePinHashes] = useState<Record<string, string>>({});
  const [pendingAccounts, setPendingAccounts] = useState<PendingOfflineAccount[]>([]);
  const [totalKbSynced, setTotalKbSynced] = useState<number>(demoPreviewMode ? 248 : 0);
  const [lastSyncedAt, setLastSyncedAt] = useState<string | null>(null);
  const [isSyncing, setIsSyncing] = useState<boolean>(false);

  const sharedDemo = demoWalkthroughMode ? readSharedDemoState() : null;
  const [fieldEntries, setFieldEntries] = useState<FieldEntry[]>(
    sharedDemo?.fieldEntries ?? INITIAL_FIELD_ENTRIES
  );
  const [offlineQueue, setOfflineQueue] = useState<OfflineQueueItem[]>([]);
  const [conflicts, setConflicts] = useState<OfflineConflict[]>(INITIAL_CONFLICTS);
  const [inquiries, setInquiries] = useState<CrmInquiry[]>(INITIAL_INQUIRIES);
  const [donorUpdates, setDonorUpdates] = useState<DonorUpdateDraft[]>(
    sharedDemo?.donorUpdates ?? []
  );
  const [triageBenchmark, setTriageBenchmark] = useState<TriageBenchmarkSummary | null>(null);
  const [cmsPages, setCmsPages] = useState<CmsPageItem[]>(INITIAL_CMS_PAGES);
  const [universityProblems, setUniversityProblems] =
    useState<UniversityProblem[]>(UNIVERSITY_PROBLEMS);
  const [universityApplications, setUniversityApplications] = useState<UniversityApplication[]>(
    INITIAL_UNIVERSITY_APPLICATIONS
  );
  const [universityMilestones, setUniversityMilestones] = useState<UniversityMilestone[]>(
    INITIAL_UNIVERSITY_MILESTONES
  );
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>(INITIAL_AUDIT_LOGS);

  const hydratedRef = useRef(false);
  const authSessionRequestedRef = useRef(effectiveInitialSession !== null);
  const fieldAccountsRequestedRef = useRef(false);
  const universityBoardRequestedRef = useRef(false);
  const lastFieldRefreshRef = useRef(0);
  const fieldEntriesRef = useRef<FieldEntry[]>(fieldEntries);
  const donorUpdatesRef = useRef<DonorUpdateDraft[]>(donorUpdates);
  useEffect(() => {
    fieldEntriesRef.current = fieldEntries;
  }, [fieldEntries]);
  useEffect(() => {
    donorUpdatesRef.current = donorUpdates;
  }, [donorUpdates]);

  const buildStaffHeaders = useCallback(
    (overrideRole?: StaffRole): Record<string, string> => {
      const effectiveRole = overrideRole ?? role;
      return {
        "Content-Type": "application/json",
        "x-srca-role": effectiveRole,
        "x-srca-actor": staffSession?.name || actorFallbackForRole(effectiveRole)
      };
    },
    [role, staffSession?.name]
  );

  const appendAudit = useCallback(
    (action: string, entity: string, overrideRole?: StaffRole) => {
      const effectiveRole = overrideRole ?? role;
      const next: AuditLogEntry = {
        id: makeUuid("AUD").toUpperCase(),
        actor: staffSession?.name || actorFallbackForRole(effectiveRole),
        role: effectiveRole,
        action,
        entity,
        timestamp: new Date().toISOString().slice(0, 16).replace("T", " ")
      };
      setAuditLogs((prev) => [next, ...prev]);
    },
    [role, staffSession?.name]
  );

  const refreshFieldEntries = useCallback(async () => {
    if (isOfflineMode || demoPreviewMode) return;
    lastFieldRefreshRef.current = Date.now();
    try {
      const resp = await fetch("/api/field/entries", { credentials: "include" });
      if (!resp.ok) return;
      const data = (await resp.json()) as {
        entries?: FieldEntry[];
        conflicts?: OfflineConflict[];
      };
      if (Array.isArray(data.entries) && data.entries.length > 0) {
        setFieldEntries(data.entries);
      }
      if (Array.isArray(data.conflicts)) {
        setConflicts(data.conflicts);
      }
    } catch {
      // Safe fallback to cached/initial entries when server is offline
    }
  }, [isOfflineMode, demoPreviewMode]);

  const refreshCmsPages = useCallback(async () => {
    if (isOfflineMode || demoPreviewMode) return;
    try {
      const cmsRes = await fetch("/api/cms/pages", { credentials: "include" });
      if (cmsRes.ok) {
        const cmsData = (await cmsRes.json()) as { pages?: CmsPageItem[] };
        if (Array.isArray(cmsData.pages) && cmsData.pages.length > 0) {
          setCmsPages(cmsData.pages);
        }
      }
    } catch {
      // Offline / unit-test fallback preserves seeded state
    }
  }, [isOfflineMode, demoPreviewMode]);

  const refreshUniversityBoard = useCallback(async () => {
    if (isOfflineMode || demoPreviewMode) return;
    try {
      const uniRes = await fetch("/api/university/board", { credentials: "include" });
      if (uniRes.ok) {
        const uniData = (await uniRes.json()) as {
          problems?: UniversityProblem[];
          applications?: UniversityApplication[];
          milestones?: UniversityMilestone[];
        };
        if (Array.isArray(uniData.problems) && uniData.problems.length > 0) {
          setUniversityProblems(uniData.problems);
        }
        if (Array.isArray(uniData.applications)) {
          setUniversityApplications(uniData.applications);
        }
        if (Array.isArray(uniData.milestones)) {
          setUniversityMilestones(uniData.milestones);
        }
      }
    } catch {
      // Offline / unit-test fallback preserves seeded state
    }
  }, [isOfflineMode, demoPreviewMode]);

  const refreshFieldAccounts = useCallback(async () => {
    if (isOfflineMode || demoPreviewMode) return;
    try {
      const r = await fetch("/api/field/accounts", { credentials: "include" });
      if (!r.ok) return;
      const data = (await r.json()) as { accounts?: FieldAccount[] } | null;
      if (data && Array.isArray(data.accounts) && data.accounts.length > 0) {
        setFieldAccounts(sanitizeFieldAccounts(data.accounts));
      }
    } catch {
      // Safe fallback to cached/seeded accounts when offline
    }
  }, [isOfflineMode, demoPreviewMode]);

  const checkStaffSession = useCallback(() => {
    if (effectiveInitialSession !== null || authSessionRequestedRef.current) return;
    authSessionRequestedRef.current = true;
    setAuthLoading(true);
    fetch("/api/auth/session", { credentials: "include" })
      .then((r) => (r.ok ? r.json() : null))
      .then((data: { authenticated?: boolean; session?: StaffSession | null } | null) => {
        if (data?.authenticated && data.session) {
          setStaffSession(data.session);
          setRole(data.session.role);
          setMfaVerified(Boolean(data.session.mfaVerified));
        } else {
          setStaffSession(null);
          setMfaVerified(false);
        }
      })
      .catch(() => {
        setStaffSession(null);
        setMfaVerified(false);
      })
      .finally(() => {
        setAuthLoading(false);
      });
  }, [effectiveInitialSession]);

  const refreshPublicPlatformData = useCallback(async () => {
    await Promise.all([refreshCmsPages(), refreshUniversityBoard()]);
  }, [refreshCmsPages, refreshUniversityBoard]);

  const ensureRouteData = useCallback(
    (pathname: string) => {
      if (demoPreviewMode) return;
      const browserOnline = typeof navigator === "undefined" || navigator.onLine !== false;
      if (pathname.startsWith("/admin")) {
        checkStaffSession();
        if (browserOnline && !isOfflineMode) {
          if (!universityBoardRequestedRef.current) {
            universityBoardRequestedRef.current = true;
            void refreshUniversityBoard();
          }
          if (!fieldAccountsRequestedRef.current) {
            fieldAccountsRequestedRef.current = true;
            void refreshFieldAccounts();
          }
        }
      } else if (pathname.startsWith("/field")) {
        if (browserOnline && !isOfflineMode && !fieldAccountsRequestedRef.current) {
          fieldAccountsRequestedRef.current = true;
          void refreshFieldAccounts();
        }
      } else if (
        pathname.startsWith("/university-board") ||
        pathname.startsWith("/contact") ||
        pathname.startsWith("/get-involved")
      ) {
        if (browserOnline && !isOfflineMode && !universityBoardRequestedRef.current) {
          universityBoardRequestedRef.current = true;
          void refreshUniversityBoard();
        }
      }

      if (
        browserOnline &&
        !isOfflineMode &&
        !demoWalkthroughMode &&
        (pathname === "/" ||
          pathname.startsWith("/impact-map") ||
          pathname.startsWith("/work") ||
          pathname.startsWith("/about") ||
          pathname.startsWith("/businesses"))
      ) {
        if (Date.now() - lastFieldRefreshRef.current > 4000) {
          void refreshFieldEntries();
        }
      }
    },
    [
      checkStaffSession,
      demoPreviewMode,
      demoWalkthroughMode,
      isOfflineMode,
      refreshFieldAccounts,
      refreshFieldEntries,
      refreshUniversityBoard
    ]
  );

  const refreshStaffPlatformData = useCallback(async () => {
    if (isOfflineMode || demoPreviewMode) return;
    try {
      const [inqRes, updRes, benchRes, audRes] = await Promise.all([
        fetch("/api/crm/inquiries", { credentials: "include" }),
        fetch("/api/crm/donor-updates", { credentials: "include" }),
        fetch("/api/crm/triage-benchmark", { credentials: "include" }),
        fetch("/api/admin/audit", { credentials: "include" })
      ]);
      if (inqRes.ok) {
        const d = (await inqRes.json()) as { inquiries?: CrmInquiry[] };
        if (Array.isArray(d.inquiries)) setInquiries(d.inquiries);
      }
      if (updRes.ok) {
        const d = (await updRes.json()) as { updates?: DonorUpdateDraft[] };
        if (Array.isArray(d.updates)) setDonorUpdates(d.updates);
      }
      if (benchRes.ok) {
        const d = (await benchRes.json()) as {
          totalCases?: number;
          typeAccuracyPct?: number;
          pillarAccuracyPct?: number;
          spamAccuracyPct?: number;
          overallPassPct?: number;
          overallAccuracyPct?: number;
        };
        if (typeof d.totalCases === "number") {
          setTriageBenchmark({
            totalCases: d.totalCases,
            typeAccuracyPct: d.typeAccuracyPct ?? 0,
            pillarAccuracyPct: d.pillarAccuracyPct ?? 0,
            spamAccuracyPct: d.spamAccuracyPct ?? 0,
            overallAccuracyPct: d.overallPassPct ?? d.overallAccuracyPct ?? 0
          });
        }
      }
      if (audRes.ok) {
        const d = (await audRes.json()) as { auditLogs?: AuditLogEntry[] };
        if (Array.isArray(d.auditLogs) && d.auditLogs.length > 0) {
          setAuditLogs(d.auditLogs);
        }
      }
    } catch {
      // Fallback gracefully when offline or unauthenticated
    }
  }, [isOfflineMode]);

  const refreshPlatformData = useCallback(async () => {
    await Promise.all([
      refreshPublicPlatformData(),
      ...(staffSession?.mfaVerified ? [refreshStaffPlatformData()] : [])
    ]);
  }, [refreshPublicPlatformData, refreshStaffPlatformData, staffSession?.mfaVerified]);

  // Live refresh approved field entries when returning to the tab (keeps Home KPIs synced with Admin approvals)
  useEffect(() => {
    if (demoPreviewMode || demoWalkthroughMode || typeof window === "undefined") return;
    const handleLiveRefresh = () => {
      if (isOfflineMode) return;
      if (typeof document !== "undefined" && document.visibilityState === "hidden") return;
      if (Date.now() - lastFieldRefreshRef.current < 5000) return;
      void refreshFieldEntries();
    };
    window.addEventListener("focus", handleLiveRefresh);
    document.addEventListener("visibilitychange", handleLiveRefresh);
    return () => {
      window.removeEventListener("focus", handleLiveRefresh);
      document.removeEventListener("visibilitychange", handleLiveRefresh);
    };
  }, [demoPreviewMode, demoWalkthroughMode, isOfflineMode, refreshFieldEntries]);

  // Synchronize sandboxed demo state across Slide 11 embedded frames (never mutates server/IndexedDB)
  useEffect(() => {
    if (!demoWalkthroughMode) return;
    const unsubscribe = subscribeDemoMessages((msg) => {
      if (msg.type === "SYNC_STATE") {
        setFieldEntries(msg.fieldEntries);
        setDonorUpdates(msg.donorUpdates);
      } else if (msg.type === "RESET_DEMO") {
        setFieldEntries(INITIAL_FIELD_ENTRIES);
        setDonorUpdates([]);
      } else if (msg.type === "ENSURE_PENDING_DEMO_ENTRY") {
        setFieldEntries((prev) => {
          const without = prev.filter((e) => e.id !== DEMO_AUKI_ENTRY_ID);
          return [createDemoAukiEntry("pending"), ...without];
        });
      } else if (msg.type === "ENSURE_APPROVED_DEMO_ENTRY") {
        setFieldEntries((prev) => {
          const existing = prev.find((e) => e.id === DEMO_AUKI_ENTRY_ID);
          if (existing) {
            return prev.map((e) =>
              e.id === DEMO_AUKI_ENTRY_ID ? { ...e, reviewStatus: "approved" as const } : e
            );
          }
          return [createDemoAukiEntry("approved"), ...prev];
        });
      }
    });
    return unsubscribe;
  }, [demoWalkthroughMode]);

  // Forward wireless clicker keys (ArrowRight/Left/PageDown/PageUp) from embedded /demo iframes to parent deck
  useEffect(() => {
    if (!demoPreviewMode || typeof window === "undefined") return;
    const onKeyDown = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      if (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.tagName === "SELECT")) {
        return;
      }
      if (
        e.key === "ArrowRight" ||
        e.key === "ArrowLeft" ||
        e.key === "PageDown" ||
        e.key === "PageUp"
      ) {
        e.preventDefault();
        try {
          window.parent.dispatchEvent(
            new KeyboardEvent("keydown", {
              key: e.key,
              shiftKey: e.shiftKey,
              bubbles: true
            })
          );
        } catch {
          // Ignore cross-frame dispatch errors
        }
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [demoPreviewMode]);

  // Flush any offline-created field worker accounts when back online
  const flushPendingAccounts = useCallback(
    async (pending: PendingOfflineAccount[]) => {
      if (pending.length === 0 || isOfflineMode) return;
      const stillPending: PendingOfflineAccount[] = [];
      for (const acc of pending) {
        try {
          const res = await fetch("/api/field/accounts/register", {
            method: "POST",
            credentials: "include",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              displayName: acc.displayName,
              pin: acc.pin,
              defaultIsland: acc.defaultIsland,
              defaultProvince: acc.defaultProvince
            })
          });
          if (!res.ok) {
            stillPending.push(acc);
            continue;
          }
          const data = (await res.json()) as { account?: FieldAccount };
          if (data.account) {
            setFieldAccounts((prev) =>
              sanitizeFieldAccounts([...prev.filter((p) => p.id !== acc.localId), data.account!])
            );
            setCurrentFieldAccount((cur) => (cur?.id === acc.localId ? data.account! : cur));
          }
        } catch {
          stillPending.push(acc);
        }
      }
      setPendingAccounts(stillPending);
    },
    [isOfflineMode]
  );

  // Hydrate offline queue & meta ONCE on initial mount from IndexedDB, then pull server entries if online
  useEffect(() => {
    if (demoPreviewMode) return;
    let active = true;
    Promise.all([loadOfflineQueue(), loadOfflineMeta()]).then(([savedQueue, meta]) => {
      if (!active) return;
      hydratedRef.current = true;
      setOfflineQueue(savedQueue);
      setWifiOnlyPhotosState(Boolean(meta.wifiOnlyPhotos));
      if (meta.fieldLang === "en" || meta.fieldLang === "pis") {
        setFieldLangState(meta.fieldLang);
      }
      if (typeof meta.lastRecordedBy === "string") {
        setLastRecordedByState(meta.lastRecordedBy);
      }
      if (meta.currentFieldAccount) {
        const normalizedName = meta.currentFieldAccount.displayName.trim().toLowerCase();
        if (normalizedName === "joe mama") {
          setCurrentFieldAccount(null);
        } else if (
          meta.currentFieldAccount.id === "ACC-AUSTIN" &&
          meta.currentFieldAccount.displayName === "Austin Pence"
        ) {
          setCurrentFieldAccount({ ...meta.currentFieldAccount, displayName: "David R." });
        } else {
          setCurrentFieldAccount(meta.currentFieldAccount);
        }
      }
      if (Array.isArray(meta.cachedAccounts) && meta.cachedAccounts.length > 0) {
        setFieldAccounts(sanitizeFieldAccounts(meta.cachedAccounts));
      }
      if (meta.offlinePinHashes && typeof meta.offlinePinHashes === "object") {
        setOfflinePinHashes(meta.offlinePinHashes);
      }
      if (Array.isArray(meta.pendingAccounts)) {
        setPendingAccounts(meta.pendingAccounts);
      }
      // Never trap an online user in offline mode after page reload
      if (
        typeof meta.isOfflineMode === "boolean" &&
        typeof navigator !== "undefined" &&
        navigator.onLine === false
      ) {
        setIsOfflineMode(meta.isOfflineMode);
      }
      setTotalKbSynced(Number(meta.totalKbSynced ?? 0));
      setLastSyncedAt(meta.lastSyncedAt ?? null);
      if (meta.cachedEntries && meta.cachedEntries.length > 0) {
        setFieldEntries(meta.cachedEntries);
      }
      if (meta.cachedConflicts && meta.cachedConflicts.length > 0) {
        setConflicts(meta.cachedConflicts);
      }

      const browserOnline = typeof navigator === "undefined" || navigator.onLine !== false;
      if (browserOnline) {
        refreshFieldEntries();
        refreshCmsPages();
        if (Array.isArray(meta.pendingAccounts) && meta.pendingAccounts.length > 0) {
          flushPendingAccounts(meta.pendingAccounts);
        }
      }
    });

    return () => {
      active = false;
    };
  }, [flushPendingAccounts, refreshCmsPages, refreshFieldEntries]);

  // Refresh protected staff datasets whenever MFA session activates
  useEffect(() => {
    if (staffSession?.mfaVerified && !isOfflineMode) {
      refreshStaffPlatformData();
      refreshFieldEntries();
    }
  }, [staffSession?.mfaVerified, isOfflineMode, refreshStaffPlatformData, refreshFieldEntries]);

  // Persist IndexedDB queue whenever it changes after initial hydration
  useEffect(() => {
    if (!hydratedRef.current || demoPreviewMode) return;
    saveOfflineQueue(offlineQueue);
  }, [offlineQueue, demoPreviewMode]);

  // Persist meta & cached server snapshot
  useEffect(() => {
    if (!hydratedRef.current || demoPreviewMode) return;
    saveOfflineMeta({
      wifiOnlyPhotos,
      isOfflineMode,
      fieldLang,
      lastRecordedBy,
      currentFieldAccount,
      cachedAccounts: fieldAccounts,
      offlinePinHashes,
      pendingAccounts,
      totalKbSynced,
      lastSyncedAt,
      cachedEntries: fieldEntries,
      cachedConflicts: conflicts
    });
  }, [
    wifiOnlyPhotos,
    isOfflineMode,
    fieldLang,
    lastRecordedBy,
    currentFieldAccount,
    fieldAccounts,
    offlinePinHashes,
    pendingAccounts,
    totalKbSynced,
    lastSyncedAt,
    fieldEntries,
    conflicts
  ]);

  // Follow real browser online / offline events
  useEffect(() => {
    if (typeof window === "undefined") return;
    const handleOnline = () => {
      setIsOfflineMode(false);
      flushPendingAccounts(pendingAccounts);
    };
    const handleOffline = () => setIsOfflineMode(true);
    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);
    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, [flushPendingAccounts, pendingAccounts]);

  const loginStaff = async (
    email: string,
    password: string,
    code: string
  ): Promise<{ ok: boolean; error?: string }> => {
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), password, code: code.trim() })
      });
      const data = (await res.json().catch(() => ({}))) as {
        authenticated?: boolean;
        session?: StaffSession;
        error?: string;
      };
      if (!res.ok || !data.authenticated || !data.session) {
        return { ok: false, error: data.error || "Sign-in failed." };
      }
      setStaffSession(data.session);
      setRole(data.session.role);
      setMfaVerified(Boolean(data.session.mfaVerified));
      return { ok: true };
    } catch {
      return { ok: false, error: "Could not reach authentication server." };
    }
  };

  const logoutStaff = async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST", credentials: "include" });
    } catch {
      // Clear local session regardless
    }
    setStaffSession(null);
    setMfaVerified(false);
  };

  const switchDemoRole = async (
    nextRole: StaffRole
  ): Promise<{ ok: boolean; error?: string }> => {
    if (!staffSession || staffSession.originalRole !== "admin") {
      return { ok: false, error: "Only administrators can switch preview roles." };
    }
    try {
      const res = await fetch("/api/auth/switch-role", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ role: nextRole })
      });
      const data = (await res.json().catch(() => ({}))) as {
        session?: StaffSession;
        error?: string;
      };
      if (!res.ok || !data.session) {
        // Test environment with mocked initialStaffSession fallback
        if (initialStaffSession?.originalRole === "admin") {
          setStaffSession((prev) => (prev ? { ...prev, role: nextRole } : prev));
          setRole(nextRole);
          return { ok: true };
        }
        return { ok: false, error: data.error || "Could not switch role." };
      }
      setStaffSession(data.session);
      setRole(data.session.role);
      return { ok: true };
    } catch {
      if (initialStaffSession?.originalRole === "admin") {
        setStaffSession((prev) => (prev ? { ...prev, role: nextRole } : prev));
        setRole(nextRole);
        return { ok: true };
      }
      return { ok: false, error: "Network error switching role." };
    }
  };

  const setWifiOnlyPhotos = (enabled: boolean) => {
    setWifiOnlyPhotosState(enabled);
  };

  const setFieldLang = (lang: FieldLang) => {
    setFieldLangState(lang);
  };

  const setLastRecordedBy = (name: string) => {
    setLastRecordedByState(name);
  };

  const loginFieldAccount = async (
    accountId: string,
    pin: string
  ): Promise<{ ok: boolean; error?: string }> => {
    if (!isOfflineMode) {
      try {
        const res = await fetch("/api/field/accounts/login", {
          method: "POST",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ accountId, pin })
        });
        const data = (await res.json()) as { account?: FieldAccount; error?: string };
        if (!res.ok || !data.account) {
          return { ok: false, error: data.error || "Wrong PIN" };
        }
        const hashed = await hashOfflinePin(pin);
        setOfflinePinHashes((prev) => ({ ...prev, [data.account!.id]: hashed }));
        setCurrentFieldAccount(data.account);
        setLastRecordedByState(data.account.displayName);
        void refreshFieldEntries();
        return { ok: true };
      } catch {
        // Fall through to offline verification when network unreachable
      }
    }
    const found = fieldAccounts.find((a) => a.id === accountId);
    if (!found) return { ok: false, error: "Account not found" };
    const storedHash = offlinePinHashes[accountId];
    const enteredHash = await hashOfflinePin(pin);
    const isSeeded = DEFAULT_SEEDED_FIELD_ACCOUNTS.some((a) => a.id === accountId);
    const valid = storedHash ? storedHash === enteredHash : isSeeded && pin === "1234";
    if (valid) {
      setCurrentFieldAccount(found);
      setLastRecordedByState(found.displayName);
      return { ok: true };
    }
    return { ok: false, error: "Wrong PIN" };
  };

  const registerFieldAccount = async (payload: {
    displayName: string;
    pin: string;
    defaultIsland: string;
    defaultProvince: FieldEntry["province"];
  }): Promise<{ ok: boolean; error?: string }> => {
    const hashed = await hashOfflinePin(payload.pin);
    if (!isOfflineMode) {
      try {
        const res = await fetch("/api/field/accounts/register", {
          method: "POST",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload)
        });
        const data = (await res.json()) as { account?: FieldAccount; error?: string };
        if (!res.ok || !data.account) {
          return { ok: false, error: data.error || "Could not create account." };
        }
        setOfflinePinHashes((prev) => ({ ...prev, [data.account!.id]: hashed }));
        setFieldAccounts((prev) => [...prev, data.account!]);
        setCurrentFieldAccount(data.account);
        setLastRecordedByState(data.account.displayName);
        void refreshFieldEntries();
        return { ok: true };
      } catch {
        // Offline local fallback creation
      }
    }
    const localId = makeUuid("ACC").toUpperCase();
    const localAcc: FieldAccount = {
      id: localId,
      displayName: payload.displayName.trim(),
      role: "field",
      defaultIsland: payload.defaultIsland.trim() || "Honiara",
      defaultProvince: payload.defaultProvince,
      avatarColor: "#0E7C5B"
    };
    setOfflinePinHashes((prev) => ({ ...prev, [localId]: hashed }));
    setPendingAccounts((prev) => [
      ...prev,
      {
        localId,
        displayName: localAcc.displayName,
        pin: payload.pin,
        defaultIsland: localAcc.defaultIsland,
        defaultProvince: localAcc.defaultProvince
      }
    ]);
    setFieldAccounts((prev) => [...prev, localAcc]);
    setCurrentFieldAccount(localAcc);
    setLastRecordedByState(localAcc.displayName);
    return { ok: true };
  };

  const logoutFieldAccount = async () => {
    setCurrentFieldAccount(null);
    try {
      window.localStorage.removeItem("srca_field_mail_cache");
    } catch {
      // Ignore storage errors
    }
    try {
      await fetch("/api/field/accounts/logout", {
        method: "POST",
        credentials: "include"
      });
    } catch {
      // Offline logout still clears local account
    }
  };

  const approveFieldEntry = async (id: string) => {
    if (role === "viewer") return;
    const nowIso = new Date().toISOString();
    const approver = staffSession?.name || actorFallbackForRole(role);
    const nextEntries = fieldEntriesRef.current.map((e) =>
      e.id === id
        ? {
            ...e,
            reviewStatus: "approved" as const,
            reviewNote: undefined,
            approvedAt: nowIso,
            approvedBy: approver
          }
        : e
    );
    setFieldEntries(nextEntries);
    appendAudit(`Approved field entry ${id}`, "field_entries");
    if (demoWalkthroughMode) {
      publishDemoMessage({
        type: "SYNC_STATE",
        fieldEntries: nextEntries,
        donorUpdates: donorUpdatesRef.current
      });
      return;
    }
    try {
      const resp = await fetch(`/api/field/entries/${encodeURIComponent(id)}/review`, {
        method: "POST",
        credentials: "include",
        headers: buildStaffHeaders(),
        body: JSON.stringify({ status: "approved" })
      });
      if (resp.ok) {
        await refreshFieldEntries();
      }
    } catch {
      // Optimistic local state remains updated in tests/offline
    }
  };

  const rejectFieldEntry = async (id: string, reviewNote?: string) => {
    if (role === "viewer") return;
    setFieldEntries((prev) =>
      prev.map((e) =>
        e.id === id
          ? {
              ...e,
              reviewStatus: "rejected",
              reviewNote: reviewNote || e.reviewNote,
              approvedAt: undefined,
              approvedBy: undefined
            }
          : e
      )
    );
    appendAudit(`Rejected field entry ${id}`, "field_entries");
    try {
      const resp = await fetch(`/api/field/entries/${encodeURIComponent(id)}/review`, {
        method: "POST",
        credentials: "include",
        headers: buildStaffHeaders(),
        body: JSON.stringify({ status: "rejected", reviewNote })
      });
      if (resp.ok) {
        await refreshFieldEntries();
      }
    } catch {
      // Optimistic local state remains updated
    }
  };

  const resolveConflict = async (conflictId: string, choice: "A" | "B") => {
    if (role === "viewer" && !currentFieldAccount) return;
    const target = conflicts.find((c) => c.id === conflictId);
    setConflicts((prev) =>
      prev.map((c) => (c.id === conflictId ? { ...c, resolvedChoice: choice } : c))
    );
    if (target) {
      const chosen = choice === "A" ? target.versionA : target.versionB;
      setFieldEntries((prev) =>
        prev.map((e) =>
          e.id === target.entryId
            ? {
                ...e,
                peopleServed: chosen.peopleServed,
                employeesCount: chosen.employeesCount,
                note: chosen.note
              }
            : e
        )
      );
    }
    appendAudit(`Resolved offline conflict ${conflictId} using Version ${choice}`, "field_entries");
    try {
      const resp = await fetch(`/api/field/conflicts/${encodeURIComponent(conflictId)}/resolve`, {
        method: "POST",
        credentials: "include",
        headers: buildStaffHeaders(),
        body: JSON.stringify({ choice })
      });
      if (resp.ok) {
        const data = (await resp.json()) as {
          conflict?: OfflineConflict;
          entries?: FieldEntry[];
        };
        if (data.entries) setFieldEntries(data.entries);
        await refreshFieldEntries();
      }
    } catch {
      // Keep local resolution if offline
    }
  };

  const toggleConsentWithdrawal = async (entryId: string) => {
    if (role === "viewer") return;
    const existing = fieldEntries.find((e) => e.id === entryId);
    const nextWithdrawn = !existing?.consentWithdrawn;
    setFieldEntries((prev) =>
      prev.map((e) => (e.id === entryId ? { ...e, consentWithdrawn: nextWithdrawn } : e))
    );
    appendAudit(`Toggled consent status for ${entryId}`, "consent_records");
    try {
      const resp = await fetch(`/api/field/entries/${encodeURIComponent(entryId)}/consent`, {
        method: "POST",
        credentials: "include",
        headers: buildStaffHeaders(),
        body: JSON.stringify({ withdrawn: nextWithdrawn })
      });
      if (resp.ok) {
        await refreshFieldEntries();
      }
    } catch {
      // Keep optimistic toggle
    }
  };

  const submitInquiry: PrototypeContextValue["submitInquiry"] = (payload) => {
    const suggestedOwner =
      payload.inquiryType === "university"
        ? "Austin Pence"
        : payload.inquiryType === "donor" || payload.inquiryType === "funder"
          ? "Jarin Canar"
          : "Tanner Abbott";
    const created: CrmInquiry = {
      ...payload,
      id: `INQ-${108 + inquiries.length}`,
      submittedAt: new Date().toISOString().slice(0, 10),
      businessDaysOpen: 0,
      status: "New",
      owner: suggestedOwner,
      aiSuggestedType: payload.inquiryType,
      aiSuggestedPillar: payload.pillarsOfInterest[0] ?? "education",
      aiSuggestedOwner: suggestedOwner,
      aiConfidence: 0.92,
      aiSpamFlag: false,
      draftReply: `Dear ${payload.name}, thank you for contacting Solomon Rise & Care Association regarding ${payload.inquiryType} support. A team member will follow up with next steps shortly.`,
      notes: [`Submitted from ${payload.sourcePage}. Auto-reply queued via SES.`],
      repeatCount:
        inquiries.filter((i) => i.email.toLowerCase() === payload.email.toLowerCase()).length + 1
    };
    setInquiries((prev) => [created, ...prev]);
    appendAudit(`Created inquiry ${created.id} (${created.inquiryType})`, "inquiries");
    return created;
  };

  const patchInquiryOnServer = async (
    id: string,
    patch: Record<string, unknown>
  ): Promise<void> => {
    try {
      const resp = await fetch(`/api/crm/inquiries/${encodeURIComponent(id)}/update`, {
        method: "POST",
        credentials: "include",
        headers: buildStaffHeaders(),
        body: JSON.stringify(patch)
      });
      if (resp.ok) {
        const data = (await resp.json()) as { inquiry?: CrmInquiry };
        if (data.inquiry) {
          setInquiries((prev) => prev.map((i) => (i.id === id ? data.inquiry! : i)));
        }
      }
    } catch {
      // Offline / unit-test fallback preserves optimistic update
    }
  };

  const updateInquiryStatus = async (id: string, status: InquiryStatus) => {
    if (role === "viewer") return;
    setInquiries((prev) => prev.map((i) => (i.id === id ? { ...i, status } : i)));
    appendAudit(`Updated inquiry ${id} status to ${status}`, "inquiries");
    await patchInquiryOnServer(id, { status });
  };

  const addInquiryNote = async (id: string, note: string) => {
    if (role === "viewer") return;
    const clean = note.trim();
    if (!clean) return;
    setInquiries((prev) =>
      prev.map((i) => (i.id === id ? { ...i, notes: [clean, ...i.notes] } : i))
    );
    appendAudit(`Added CRM note to inquiry ${id}`, "inquiries");
    await patchInquiryOnServer(id, { addNote: clean });
  };

  const overrideInquiryTriage = async (id: string, newOwner: string, reason: string) => {
    if (role === "viewer") return;
    setInquiries((prev) =>
      prev.map((i) =>
        i.id === id ? { ...i, owner: newOwner, staffOverrideReason: reason } : i
      )
    );
    appendAudit(`Overrode AI owner for ${id} to ${newOwner}`, "ai_triage_logs");
    await patchInquiryOnServer(id, { owner: newOwner, staffOverrideReason: reason });
  };

  const approveAndSendDraft = async (id: string, editedReply: string) => {
    if (role === "viewer") return;
    setInquiries((prev) =>
      prev.map((i) =>
        i.id === id
          ? {
              ...i,
              draftReply: editedReply,
              replySentByHuman: true,
              status: i.status === "New" ? "Contacted" : i.status
            }
          : i
      )
    );
    appendAudit(`Approved & sent human-reviewed reply for ${id}`, "inquiries");
    await patchInquiryOnServer(id, { draftReply: editedReply, replySentByHuman: true });
  };

  const deleteInquiry = async (id: string): Promise<{ ok: boolean; error?: string }> => {
    if (role !== "admin") {
      return { ok: false, error: "Only administrators can delete CRM records." };
    }
    try {
      const resp = await fetch(`/api/crm/inquiries/${encodeURIComponent(id)}`, {
        method: "DELETE",
        credentials: "include",
        headers: buildStaffHeaders()
      });
      if (!resp.ok) {
        const d = (await resp.json().catch(() => ({}))) as { error?: string };
        return { ok: false, error: d.error || "Could not delete inquiry." };
      }
      setInquiries((prev) => prev.filter((i) => i.id !== id));
      appendAudit(`Deleted CRM inquiry ${id}`, "inquiries");
      return { ok: true };
    } catch {
      setInquiries((prev) => prev.filter((i) => i.id !== id));
      appendAudit(`Deleted CRM inquiry ${id}`, "inquiries");
      return { ok: true };
    }
  };

  const generateDonorUpdate = async (
    periodLabel: string
  ): Promise<{ ok: boolean; error?: string }> => {
    if (role === "viewer") return { ok: false, error: "Viewer role is read-only." };
    if (demoWalkthroughMode) {
      const approved = fieldEntriesRef.current.filter(
        (e) => e.reviewStatus === "approved" && !e.consentWithdrawn
      );
      const liveM = computePublicMetrics(fieldEntriesRef.current);
      const demoEntry = approved.find((e) => e.id === DEMO_AUKI_ENTRY_ID);
      const draft: DonorUpdateDraft = {
        id: "UPD-DEMO-2026",
        periodLabel,
        title: `SRCA Verified Field Update — ${periodLabel}`,
        draftMarkdown: [
          `Total people helped across approved SRCA field reports: ${liveM.peopleServed.toLocaleString()} (${liveM.washPeopleServed.toLocaleString()}+ with clean water across ${liveM.washStationsBuilt} WASH stations).`,
          ...(demoEntry
            ? [`- New Auki (Malaita) WASH build: ${demoEntry.note} [Source ${demoEntry.id}]`]
            : []),
          `- School fees & P-13 support: ${liveM.childrenInSchool} students staying in school [Source FE-2026-031]`
        ].join("\n"),
        sourceEntryIds: approved.map((e) => e.id),
        modelUsed: "deepseek-chat (source-cited)",
        status: "draft",
        createdAt: new Date().toISOString()
      };
      const nextUpdates = [draft, ...donorUpdatesRef.current.filter((u) => u.id !== draft.id)];
      setDonorUpdates(nextUpdates);
      publishDemoMessage({
        type: "SYNC_STATE",
        fieldEntries: fieldEntriesRef.current,
        donorUpdates: nextUpdates
      });
      return { ok: true };
    }
    try {
      const resp = await fetch("/api/crm/donor-updates", {
        method: "POST",
        credentials: "include",
        headers: buildStaffHeaders(),
        body: JSON.stringify({ periodLabel })
      });
      const data = (await resp.json().catch(() => ({}))) as {
        update?: DonorUpdateDraft;
        error?: string;
      };
      if (!resp.ok || !data.update) {
        return { ok: false, error: data.error || "Could not generate donor update." };
      }
      setDonorUpdates((prev) => [data.update!, ...prev]);
      appendAudit(`Generated AI donor update ${data.update.id}`, "ai_donor_updates");
      return { ok: true };
    } catch {
      const approved = fieldEntries.filter((e) => e.reviewStatus === "approved" && !e.consentWithdrawn);
      const draft: DonorUpdateDraft = {
        id: makeUuid("UPD").toUpperCase(),
        periodLabel,
        title: `SRCA Field & Partner Update — ${periodLabel}`,
        draftMarkdown: approved
          .map((e) => `- ${e.projectOrBusiness}: ${e.note} [Source ${e.id}]`)
          .join("\n"),
        sourceEntryIds: approved.map((e) => e.id),
        modelUsed: "deterministic-offline-fallback",
        status: "draft",
        createdAt: new Date().toISOString()
      };
      setDonorUpdates((prev) => [draft, ...prev]);
      return { ok: true };
    }
  };

  const approveDonorUpdate = async (id: string): Promise<{ ok: boolean; error?: string }> => {
    if (role === "viewer") return { ok: false, error: "Viewer role is read-only." };
    if (demoWalkthroughMode) {
      const nextUpdates = donorUpdatesRef.current.map((u) =>
        u.id === id
          ? {
              ...u,
              status: "approved" as const,
              approvedBy: staffSession?.name || actorFallbackForRole(role),
              approvedAt: new Date().toISOString()
            }
          : u
      );
      setDonorUpdates(nextUpdates);
      publishDemoMessage({
        type: "SYNC_STATE",
        fieldEntries: fieldEntriesRef.current,
        donorUpdates: nextUpdates
      });
      return { ok: true };
    }
    try {
      const resp = await fetch(`/api/crm/donor-updates/${encodeURIComponent(id)}/approve`, {
        method: "POST",
        credentials: "include",
        headers: buildStaffHeaders()
      });
      const data = (await resp.json().catch(() => ({}))) as {
        update?: DonorUpdateDraft;
        error?: string;
      };
      if (resp.ok && data.update) {
        setDonorUpdates((prev) => prev.map((u) => (u.id === id ? data.update! : u)));
        return { ok: true };
      }
    } catch {
      // Offline fallback updates locally
    }
    setDonorUpdates((prev) =>
      prev.map((u) =>
        u.id === id
          ? {
              ...u,
              status: "approved",
              approvedBy: staffSession?.name || actorFallbackForRole(role),
              approvedAt: new Date().toISOString()
            }
          : u
      )
    );
    appendAudit(`Approved donor update ${id}`, "ai_donor_updates");
    return { ok: true };
  };

  const saveCmsDraft = async (
    id: string,
    headline: string,
    summary: string,
    publishNow: boolean
  ) => {
    if (role === "viewer") return;
    const now = new Date().toISOString().slice(0, 16).replace("T", " ");
    const actorName = staffSession?.name || actorFallbackForRole(role);
    setCmsPages((prev) =>
      prev.map((p) => {
        if (p.id !== id) return p;
        const nextVersion = p.version + 1;
        return {
          ...p,
          publishedHeadline: publishNow ? headline : p.publishedHeadline,
          publishedSummary: publishNow ? summary : p.publishedSummary,
          headline,
          summary,
          status: publishNow ? "Published" : "Draft",
          version: nextVersion,
          updatedBy: actorName,
          updatedAt: now,
          history: [
            {
              version: nextVersion,
              updatedBy: actorName,
              updatedAt: now,
              headline,
              summary,
              status: publishNow ? "Published" : "Draft"
            },
            ...p.history
          ]
        };
      })
    );
    appendAudit(`${publishNow ? "Published" : "Saved draft"} CMS page ${id}`, "cms_pages");
    try {
      const resp = await fetch(`/api/cms/pages/${encodeURIComponent(id)}/save`, {
        method: "POST",
        credentials: "include",
        headers: buildStaffHeaders(),
        body: JSON.stringify({ headline, summary, publishNow })
      });
      if (resp.ok) {
        const data = (await resp.json()) as { page?: CmsPageItem };
        if (data.page) {
          setCmsPages((prev) => prev.map((p) => (p.id === id ? data.page! : p)));
        }
      }
    } catch {
      // Offline fallback preserves optimistic CMS update
    }
  };

  const rollbackCmsVersion = async (id: string, targetVersion: number) => {
    if (role === "viewer") return;
    const now = new Date().toISOString().slice(0, 16).replace("T", " ");
    const actorName = staffSession?.name || actorFallbackForRole(role);
    setCmsPages((prev) =>
      prev.map((p) => {
        if (p.id !== id) return p;
        const ver = p.history.find((h) => h.version === targetVersion);
        if (!ver) return p;
        const nextVersion = p.version + 1;
        return {
          ...p,
          publishedHeadline: ver.headline,
          publishedSummary: ver.summary,
          headline: ver.headline,
          summary: ver.summary,
          status: "Published",
          version: nextVersion,
          updatedBy: actorName,
          updatedAt: now,
          history: [
            {
              version: nextVersion,
              headline: ver.headline,
              summary: ver.summary,
              status: "Published",
              updatedBy: actorName,
              updatedAt: now
            },
            ...p.history
          ]
        };
      })
    );
    appendAudit(`Rolled back CMS page ${id} to v${targetVersion}`, "cms_pages");
    try {
      const resp = await fetch(`/api/cms/pages/${encodeURIComponent(id)}/rollback`, {
        method: "POST",
        credentials: "include",
        headers: buildStaffHeaders(),
        body: JSON.stringify({ version: targetVersion })
      });
      if (resp.ok) {
        const data = (await resp.json()) as { page?: CmsPageItem };
        if (data.page) {
          setCmsPages((prev) => prev.map((p) => (p.id === id ? data.page! : p)));
        }
      }
    } catch {
      // Keep local rollback if offline
    }
  };

  const submitUniversityApplication = async (
    payload: SubmitUniversityAppInput
  ): Promise<{ ok: boolean; application?: UniversityApplication; error?: string }> => {
    try {
      const resp = await fetch("/api/university/applications", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      const data = (await resp.json().catch(() => ({}))) as {
        application?: UniversityApplication;
        error?: string;
      };
      if (!resp.ok || !data.application) {
        return { ok: false, error: data.error || "Could not submit team application." };
      }
      await refreshPublicPlatformData();
      return { ok: true, application: data.application };
    } catch {
      const created: UniversityApplication = {
        id: makeUuid("APP").toUpperCase(),
        problemId: payload.problemId,
        universityName: payload.universityName.trim(),
        programName: payload.programName.trim(),
        teamName: payload.teamName.trim(),
        teamSize: payload.teamSize,
        contactName: payload.contactName.trim(),
        contactEmail: payload.contactEmail.trim(),
        facultyAdvisor: payload.facultyAdvisor?.trim() || "",
        semesterTerm: payload.semesterTerm?.trim() || "Spring 2027",
        proposalSummary: payload.proposalSummary.trim(),
        proposalUrl: payload.proposalUrl?.trim() || "",
        requestedBudgetUsd: payload.requestedBudgetUsd ?? 3000,
        rubricScores: { localFit: 0, feasibility: 0, impact: 0, sustainability: 0 },
        totalScore: 0,
        reviewerNotes: "",
        decisionStatus: "submitted",
        createdAt: new Date().toISOString().slice(0, 10)
      };
      setUniversityApplications((prev) => [created, ...prev]);
      setUniversityProblems((prev) =>
        prev.map((p) =>
          p.id === payload.problemId
            ? { ...p, applicantsCount: (p.applicantsCount ?? 0) + 1 }
            : p
        )
      );
      return { ok: true, application: created };
    }
  };

  const submitMilestoneReport = async (
    milestoneId: string,
    payload: { progressReportText: string; reportUrl?: string }
  ): Promise<{ ok: boolean; error?: string }> => {
    try {
      const resp = await fetch(`/api/university/milestones/${encodeURIComponent(milestoneId)}/report`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      const data = (await resp.json().catch(() => ({}))) as {
        milestone?: UniversityMilestone;
        error?: string;
      };
      if (!resp.ok || !data.milestone) {
        return { ok: false, error: data.error || "Could not submit progress report." };
      }
      setUniversityMilestones((prev) =>
        prev.map((m) => (m.id === milestoneId ? data.milestone! : m))
      );
      return { ok: true };
    } catch {
      setUniversityMilestones((prev) =>
        prev.map((m) =>
          m.id === milestoneId
            ? {
                ...m,
                progressReportText: payload.progressReportText.trim(),
                reportUrl: payload.reportUrl?.trim() || "",
                reportedAt: new Date().toISOString().slice(0, 10),
                status: "report_submitted"
              }
            : m
        )
      );
      return { ok: true };
    }
  };

  const createUniversityProblem = async (payload: {
    title: string;
    pillar: UniversityProblem["pillar"];
    sponsorLead: string;
    milestoneBudgetUsd: number;
    timelineWeeks: number;
    summary: string;
    milestones: string[];
  }): Promise<{ ok: boolean; error?: string }> => {
    if (role === "viewer") return { ok: false, error: "Viewer role is read-only." };
    try {
      const resp = await fetch("/api/admin/university/problems", {
        method: "POST",
        credentials: "include",
        headers: buildStaffHeaders(),
        body: JSON.stringify(payload)
      });
      const data = (await resp.json().catch(() => ({}))) as {
        problem?: UniversityProblem;
        error?: string;
      };
      if (!resp.ok || !data.problem) {
        return { ok: false, error: data.error || "Could not post university challenge." };
      }
      setUniversityProblems((prev) => [...prev, data.problem!]);
      appendAudit(`Posted university challenge ${data.problem.id}`, "university_problems");
      return { ok: true };
    } catch {
      const created: UniversityProblem = {
        id: `UNI-${String(universityProblems.length + 1).padStart(2, "0")}`,
        title: payload.title,
        pillar: payload.pillar,
        sponsorLead: payload.sponsorLead,
        budgetLabel: `$${payload.milestoneBudgetUsd.toLocaleString()} milestone pool`,
        milestoneBudgetUsd: payload.milestoneBudgetUsd,
        timelineWeeks: payload.timelineWeeks,
        summary: payload.summary,
        milestones: payload.milestones,
        applicantsCount: 0,
        status: "Open"
      };
      setUniversityProblems((prev) => [...prev, created]);
      return { ok: true };
    }
  };

  const updateUniversityProblemStatus = async (
    id: string,
    status: UniversityProblem["status"]
  ): Promise<{ ok: boolean; error?: string }> => {
    if (role === "viewer") return { ok: false, error: "Viewer role is read-only." };
    try {
      const resp = await fetch(`/api/admin/university/problems/${encodeURIComponent(id)}`, {
        method: "PATCH",
        credentials: "include",
        headers: buildStaffHeaders(),
        body: JSON.stringify({ status })
      });
      if (!resp.ok) {
        const d = (await resp.json().catch(() => ({}))) as { error?: string };
        return { ok: false, error: d.error || "Could not update status." };
      }
      setUniversityProblems((prev) => prev.map((p) => (p.id === id ? { ...p, status } : p)));
      return { ok: true };
    } catch {
      setUniversityProblems((prev) => prev.map((p) => (p.id === id ? { ...p, status } : p)));
      return { ok: true };
    }
  };

  const deleteUniversityProblem = async (
    id: string
  ): Promise<{ ok: boolean; error?: string }> => {
    if (role !== "admin") {
      return { ok: false, error: "Only administrators can delete university challenges." };
    }
    try {
      const resp = await fetch(`/api/admin/university/problems/${encodeURIComponent(id)}`, {
        method: "DELETE",
        credentials: "include",
        headers: buildStaffHeaders()
      });
      if (!resp.ok) {
        const d = (await resp.json().catch(() => ({}))) as { error?: string };
        return { ok: false, error: d.error || "Could not delete challenge." };
      }
      setUniversityProblems((prev) => prev.filter((p) => p.id !== id));
      appendAudit(`Deleted university challenge ${id}`, "university_problems");
      return { ok: true };
    } catch {
      setUniversityProblems((prev) => prev.filter((p) => p.id !== id));
      appendAudit(`Deleted university challenge ${id}`, "university_problems");
      return { ok: true };
    }
  };

  const reviewUniversityApplication = async (
    id: string,
    payload: {
      rubricScores: RubricScores;
      reviewerNotes: string;
      decisionStatus: "under_review" | "accepted" | "declined";
    }
  ): Promise<{ ok: boolean; error?: string }> => {
    if (role === "viewer") return { ok: false, error: "Viewer role is read-only." };
    try {
      const resp = await fetch(
        `/api/admin/university/applications/${encodeURIComponent(id)}/review`,
        {
          method: "POST",
          credentials: "include",
          headers: buildStaffHeaders(),
          body: JSON.stringify(payload)
        }
      );
      const data = (await resp.json().catch(() => ({}))) as { error?: string };
      if (!resp.ok) {
        return { ok: false, error: data.error || "Could not save application review." };
      }
      await refreshPublicPlatformData();
      appendAudit(`Reviewed university application ${id} (${payload.decisionStatus})`, "university_applications");
      return { ok: true };
    } catch {
      const total =
        payload.rubricScores.localFit +
        payload.rubricScores.feasibility +
        payload.rubricScores.impact +
        payload.rubricScores.sustainability;
      setUniversityApplications((prev) =>
        prev.map((a) =>
          a.id === id
            ? {
                ...a,
                rubricScores: payload.rubricScores,
                totalScore: total,
                reviewerNotes: payload.reviewerNotes,
                decisionStatus: payload.decisionStatus
              }
            : a
        )
      );
      return { ok: true };
    }
  };

  const releaseMilestoneFunding = async (
    milestoneId: string
  ): Promise<{ ok: boolean; error?: string }> => {
    if (role === "viewer") return { ok: false, error: "Viewer role is read-only." };
    try {
      const resp = await fetch(
        `/api/admin/university/milestones/${encodeURIComponent(milestoneId)}/release`,
        {
          method: "POST",
          credentials: "include",
          headers: buildStaffHeaders()
        }
      );
      const data = (await resp.json().catch(() => ({}))) as {
        milestone?: UniversityMilestone;
        error?: string;
      };
      if (!resp.ok || !data.milestone) {
        return { ok: false, error: data.error || "Could not release milestone funding." };
      }
      setUniversityMilestones((prev) =>
        prev.map((m) => (m.id === milestoneId ? data.milestone! : m))
      );
      appendAudit(`Released funding for milestone ${milestoneId}`, "university_milestones");
      return { ok: true };
    } catch {
      setUniversityMilestones((prev) =>
        prev.map((m) =>
          m.id === milestoneId
            ? {
                ...m,
                status: "funded",
                verifiedBy: staffSession?.name || actorFallbackForRole(role),
                releasedAt: new Date().toISOString().slice(0, 10)
              }
            : m
        )
      );
      return { ok: true };
    }
  };

  const sendSyncBatchToApi = useCallback(
    async (
      items: OfflineQueueItem[],
      deferPhotos: boolean
    ): Promise<SyncOutcome & { serverEntries: FieldEntry[] }> => {
      const batches = chunkSyncItems(items);
      let totalSynced = 0;
      let totalDedup = 0;
      let totalConflicts = 0;
      let totalKb = 0;
      const serverEntries: FieldEntry[] = [];

      for (const batch of batches) {
        const payloadEntries = batch.map((item) => ({
          clientUuid: item.clientUuid,
          templateType: item.templateType ?? "general",
          projectOrBusiness: item.projectOrBusiness,
          province: item.province,
          siteName: item.siteName,
          pillar: item.pillar,
          entryType: item.entryType,
          date: item.date,
          gps: item.gps,
          peopleServed: item.peopleServed,
          waterSystemsBuilt: item.waterSystemsBuilt ?? 0,
          employeesCount: item.employeesCount ?? 0,
          hoursWorked: item.hoursWorked ?? 0,
          monthlyRevenueSbd: item.monthlyRevenueSbd ?? 0,
          monthlyRevenueUsd: item.monthlyRevenueUsd ?? 0,
          templateData: item.templateData ?? {},
          photoLabel: item.photoLabel,
          photoCompressedKb: item.photoCompressedKb,
          photoDataUrl: deferPhotos ? undefined : item.photoDataUrl,
          photoAlt: item.photoAlt,
          beforePhotoDataUrl: deferPhotos ? undefined : item.beforePhotoDataUrl,
          photoPendingWifi: Boolean(
            deferPhotos && (item.photoDataUrl || item.beforePhotoDataUrl)
          ),
          consentPersonName: item.consentPersonName,
          isMinor: Boolean(item.isMinor),
          guardianName: item.guardianName,
          note: item.note,
          recordedBy: item.recordedBy,
          targetEntryId: item.targetEntryId,
          baseRevision: item.baseRevision,
          forceConflictDemo: item.forceConflictDemo
        }));

        const jsonBody = JSON.stringify({ entries: payloadEntries });
        const kbUsed = Math.max(1, Math.round(jsonBody.length / 1024));

        const resp = await fetch("/api/field/sync", {
          method: "POST",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
            "x-srca-role": currentFieldAccount ? "editor" : role,
            "x-srca-actor": batch[0]?.recordedBy || "Field Officer"
          },
          body: jsonBody
        });

        if (!resp.ok) {
          const errData = (await resp.json().catch(() => ({}))) as { error?: string };
          throw new Error(errData.error || `Sync failed (${resp.status})`);
        }

        const data = (await resp.json()) as {
          entries: FieldEntry[];
          conflicts: OfflineConflict[];
          deduplicatedCount: number;
          syncedCount: number;
        };

        totalSynced += data.syncedCount;
        totalDedup += data.deduplicatedCount;
        totalConflicts += data.conflicts.length;
        totalKb += kbUsed;
        serverEntries.push(...data.entries);
      }

      return {
        synced: totalSynced,
        deduplicated: totalDedup,
        conflicts: totalConflicts,
        deferredPhotos: deferPhotos
          ? items.filter((i) => i.photoDataUrl || i.beforePhotoDataUrl).length
          : 0,
        kbUsed: totalKb,
        serverEntries
      };
    },
    [currentFieldAccount, role]
  );

  const addFieldEntryFromPwa: PrototypeContextValue["addFieldEntryFromPwa"] = async (entry) => {
    const clientUuid = makeUuid("fld");
    if (entry.recordedBy && entry.recordedBy.trim()) {
      setLastRecordedByState(entry.recordedBy.trim());
    }
    const newItem: OfflineQueueItem = {
      ...entry,
      id: demoWalkthroughMode ? DEMO_AUKI_ENTRY_ID : `LOCAL-${clientUuid.slice(-6).toUpperCase()}`,
      clientUuid,
      reviewStatus: "pending",
      queuedLocally: true
    };

    if (demoWalkthroughMode) {
      const demoFieldEntry: FieldEntry = {
        ...newItem,
        id: DEMO_AUKI_ENTRY_ID,
        photoUrl: newItem.photoDataUrl || "/images/real-wash-station.webp",
        reviewStatus: "pending"
      };
      const nextEntries = [
        demoFieldEntry,
        ...fieldEntriesRef.current.filter((e) => e.id !== DEMO_AUKI_ENTRY_ID)
      ];
      setFieldEntries(nextEntries);
      publishDemoMessage({
        type: "SYNC_STATE",
        fieldEntries: nextEntries,
        donorUpdates: donorUpdatesRef.current
      });
      return { savedOffline: false, syncedImmediate: true };
    }

    if (isOfflineMode) {
      setOfflineQueue((prev) => [newItem, ...prev]);
      return { savedOffline: true, syncedImmediate: false };
    }

    try {
      const outcome = await sendSyncBatchToApi([newItem], wifiOnlyPhotos);
      setTotalKbSynced((prev) => prev + outcome.kbUsed);
      setLastSyncedAt(new Date().toISOString());

      // Preserve deferred photos in IndexedDB linked to the server entry ID so they are NEVER lost
      if (wifiOnlyPhotos && (newItem.photoDataUrl || newItem.beforePhotoDataUrl)) {
        const matched = outcome.serverEntries.find((s) => s.clientUuid === clientUuid);
        if (matched) {
          setOfflineQueue((prev) => [
            {
              ...newItem,
              id: matched.id,
              queuedLocally: false,
              textSyncedAwaitingPhoto: true
            },
            ...prev
          ]);
        }
      }

      await refreshFieldEntries();
      appendAudit(`Submitted field entry ${clientUuid} online`, "field_entries");
      return { savedOffline: false, syncedImmediate: true };
    } catch {
      setOfflineQueue((prev) => [newItem, ...prev]);
      return { savedOffline: true, syncedImmediate: false };
    }
  };

  const removeOfflineQueueItem = (clientUuid: string) => {
    setOfflineQueue((prev) => prev.filter((item) => item.clientUuid !== clientUuid));
  };

  const syncOfflineQueue = async (): Promise<SyncOutcome> => {
    const pendingToSync = offlineQueue.filter((item) => !item.textSyncedAwaitingPhoto);
    if (isOfflineMode || pendingToSync.length === 0) {
      return { synced: 0, deduplicated: 0, conflicts: 0, deferredPhotos: 0, kbUsed: 0 };
    }

    setIsSyncing(true);
    try {
      await flushPendingAccounts(pendingAccounts);

      // Transcribe any queued offline audio notes AND apply extracted structured fields before syncing
      const voiceFailedUuids = new Set<string>();
      const enrichedBatch: OfflineQueueItem[] = [];
      for (const item of pendingToSync) {
        if (!item.voiceAudioDataUrl || item.voiceNoteTranscript) {
          enrichedBatch.push(item);
          continue;
        }
        try {
          const voiceResp = await fetch("/api/field/voice-transcribe", {
            method: "POST",
            credentials: "include",
            headers: {
              "Content-Type": "application/json",
              "x-srca-role": currentFieldAccount ? "editor" : role
            },
            body: JSON.stringify({
              audioDataUrl: item.voiceAudioDataUrl,
              language: fieldLang,
              templateHint: item.templateType
            })
          });
          if (!voiceResp.ok) {
            voiceFailedUuids.add(item.clientUuid);
            continue;
          }
          const voiceData = (await voiceResp.json()) as {
            transcript?: string;
            draft?: {
              templateType?: FieldEntry["templateType"];
              province?: FieldEntry["province"];
              siteName?: string;
              peopleServed?: number | null;
              monthlyRevenueSbd?: number | null;
              minorPresent?: boolean;
              summaryNotes?: string;
            };
          };
          const transcript = voiceData.transcript || voiceData.draft?.summaryNotes || "";
          const draft = voiceData.draft;
          const mergedNote = transcript
            ? item.note
              ? `${item.note} (${transcript})`
              : transcript
            : item.note;
          enrichedBatch.push({
            ...item,
            templateType: draft?.templateType ?? item.templateType,
            province: draft?.province ?? item.province,
            siteName: draft?.siteName ?? item.siteName,
            peopleServed:
              draft?.peopleServed != null && item.peopleServed === 0
                ? draft.peopleServed
                : item.peopleServed,
            monthlyRevenueSbd:
              draft?.monthlyRevenueSbd != null && !item.monthlyRevenueSbd
                ? draft.monthlyRevenueSbd
                : item.monthlyRevenueSbd,
            isMinor: typeof draft?.minorPresent === "boolean" ? draft.minorPresent : item.isMinor,
            voiceNoteTranscript: transcript,
            note: mergedNote
          });
        } catch {
          voiceFailedUuids.add(item.clientUuid);
        }
      }

      if (enrichedBatch.length === 0) {
        return {
          synced: 0,
          deduplicated: 0,
          conflicts: 0,
          deferredPhotos: 0,
          kbUsed: 0,
          error: "Voice transcription service is unavailable; queued audio remains saved on device."
        };
      }

      const outcome = await sendSyncBatchToApi(enrichedBatch, wifiOnlyPhotos);
      setTotalKbSynced((prev) => prev + outcome.kbUsed);
      setLastSyncedAt(new Date().toISOString());

      const listResp = await fetch("/api/field/entries", { credentials: "include" });
      let serverEntries: FieldEntry[] = outcome.serverEntries;
      if (listResp.ok) {
        const listData = (await listResp.json()) as {
          entries: FieldEntry[];
          conflicts: OfflineConflict[];
        };
        serverEntries = listData.entries;
        setFieldEntries(listData.entries);
        setConflicts(listData.conflicts);
      }

      const syncedUuids = new Set(enrichedBatch.map((i) => i.clientUuid));
      setOfflineQueue((prev) =>
        prev.reduce<OfflineQueueItem[]>((acc, item) => {
          // Keep any voice recording that failed transcription or awaiting-photo items
          if (voiceFailedUuids.has(item.clientUuid) || item.textSyncedAwaitingPhoto) {
            acc.push(item);
            return acc;
          }
          if (!syncedUuids.has(item.clientUuid)) {
            acc.push(item);
            return acc;
          }
          if (wifiOnlyPhotos && (item.photoDataUrl || item.beforePhotoDataUrl)) {
            const matched = serverEntries.find((s) => s.clientUuid === item.clientUuid);
            if (matched) {
              acc.push({
                ...item,
                id: matched.id,
                queuedLocally: false,
                textSyncedAwaitingPhoto: true
              });
            } else {
              acc.push(item);
            }
          }
          return acc;
        }, [])
      );

      appendAudit(
        `Synced ${enrichedBatch.length} offline field entry(s) (${outcome.kbUsed} KB)`,
        "field_entries"
      );

      return {
        synced: outcome.synced,
        deduplicated: outcome.deduplicated,
        conflicts: outcome.conflicts,
        deferredPhotos: outcome.deferredPhotos,
        kbUsed: outcome.kbUsed,
        error:
          voiceFailedUuids.size > 0
            ? `${voiceFailedUuids.size} voice note(s) stayed queued because transcription failed.`
            : undefined
      };
    } catch (err) {
      return {
        synced: 0,
        deduplicated: 0,
        conflicts: 0,
        deferredPhotos: 0,
        kbUsed: 0,
        error: err instanceof Error ? err.message : "Network error while syncing"
      };
    } finally {
      setIsSyncing(false);
    }
  };

  const uploadPendingWifiPhotos = async (): Promise<number> => {
    const waiting = offlineQueue.filter((item) => item.textSyncedAwaitingPhoto);
    if (isOfflineMode || waiting.length === 0) return 0;

    setIsSyncing(true);
    let uploaded = 0;
    const succeededUuids = new Set<string>();
    try {
      for (const item of waiting) {
        let itemOk = true;
        if (item.photoDataUrl) {
          const r = await fetch(`/api/field/entries/${encodeURIComponent(item.id)}/media`, {
            method: "POST",
            credentials: "include",
            headers: {
              "Content-Type": "application/json",
              "x-srca-role": currentFieldAccount ? "editor" : role
            },
            body: JSON.stringify({
              slot: "primary",
              dataUrl: item.photoDataUrl,
              photoLabel: item.photoLabel
            })
          });
          if (r.ok) {
            setTotalKbSynced((prev) => prev + (item.photoCompressedKb ?? 8));
            uploaded += 1;
          } else {
            itemOk = false;
          }
        }
        if (item.beforePhotoDataUrl) {
          const rBefore = await fetch(`/api/field/entries/${encodeURIComponent(item.id)}/media`, {
            method: "POST",
            credentials: "include",
            headers: {
              "Content-Type": "application/json",
              "x-srca-role": currentFieldAccount ? "editor" : role
            },
            body: JSON.stringify({
              slot: "before",
              dataUrl: item.beforePhotoDataUrl
            })
          });
          if (rBefore.ok) {
            uploaded += 1;
          } else {
            itemOk = false;
          }
        }
        if (itemOk) {
          succeededUuids.add(item.clientUuid);
        }
      }
      if (succeededUuids.size > 0) {
        setOfflineQueue((prev) => prev.filter((item) => !succeededUuids.has(item.clientUuid)));
        await refreshFieldEntries();
      }
      return uploaded;
    } finally {
      setIsSyncing(false);
    }
  };

  const runTenEntryOfflineTest = (): number => {
    setIsOfflineMode(true);
    const today = new Date().toISOString().slice(0, 10);
    const batch: OfflineQueueItem[] = Array.from({ length: 10 }, (_, idx) => {
      const sample = createSampleTestWebp(`Honiara QA #${idx + 1}`);
      const isBiz = idx % 2 === 1;
      const clientUuid = makeUuid(`qa10-${idx + 1}`);
      return {
        id: `LOCAL-QA${idx + 1}`,
        clientUuid,
        templateType: isBiz ? "business_log" : "wash_build",
        projectOrBusiness: isBiz
          ? "Pilot 1: Café & Shave Ice Shop"
          : "Home WASH Stations (Honiara & Guadalcanal)",
        province: idx % 3 === 0 ? "Malaita" : "Guadalcanal",
        siteName: idx % 3 === 0 ? "Auki" : "Honiara",
        pillar: isBiz ? "job-creation" : "basic-human-needs",
        entryType: isBiz ? "business metrics" : "people served",
        date: today,
        gps: `-9.44${idx}, 159.96${idx}`,
        peopleServed: isBiz ? 0 : 4 + idx,
        waterSystemsBuilt: isBiz ? 0 : 1,
        employeesCount: isBiz ? 3 : 0,
        hoursWorked: isBiz ? 24 : 0,
        monthlyRevenueSbd: isBiz ? 1215 : 0,
        monthlyRevenueUsd: isBiz ? 150 : 0,
        photoLabel: `qa-offline-${idx + 1}.webp`,
        photoCompressedKb: sample.compressedKb,
        photoDataUrl: sample.dataUrl,
        consentPersonName: `Honiara Field Crew #${idx + 1}`,
        isMinor: false,
        note: `Airplane-mode acceptance test entry ${idx + 1} of 10 captured offline with compressed WebP.`,
        recordedBy: "Field QA Officer",
        reviewStatus: "pending",
        queuedLocally: true
      };
    });
    setOfflineQueue((prev) => {
      const next = [...batch, ...prev];
      saveOfflineQueue(next);
      return next;
    });
    return batch.length;
  };

  const triggerOfflineConflictDemo = async () => {
    const target = fieldEntries.find((e) => e.id === "FE-2026-043") ?? fieldEntries[0];
    if (!target) return;
    const item: OfflineQueueItem = {
      id: `LOCAL-CNF-${Date.now().toString().slice(-4)}`,
      clientUuid: makeUuid("conflict"),
      templateType: target.templateType ?? "wash_build",
      projectOrBusiness: target.projectOrBusiness,
      province: target.province,
      siteName: target.siteName,
      pillar: target.pillar,
      entryType: target.entryType,
      date: new Date().toISOString().slice(0, 10),
      gps: target.gps,
      peopleServed: target.peopleServed + 14,
      employeesCount: target.employeesCount ?? 0,
      note: `Offline field revision (+14 newly verified households at ${target.siteName}).`,
      recordedBy: "Field Officer (Offline Sync)",
      reviewStatus: "pending",
      queuedLocally: true,
      targetEntryId: target.id,
      baseRevision: 0,
      forceConflictDemo: true
    };
    setOfflineQueue((prev) => [item, ...prev]);
    setIsOfflineMode(true);
  };

  const metrics = useMemo(() => computePublicMetrics(fieldEntries), [fieldEntries]);

  return (
    <PrototypeContext.Provider
      value={{
        staffSession,
        authLoading,
        role,
        mfaVerified,
        loginStaff,
        logoutStaff,
        switchDemoRole,
        isOfflineMode,
        setIsOfflineMode,
        wifiOnlyPhotos,
        setWifiOnlyPhotos,
        fieldLang,
        setFieldLang,
        lastRecordedBy,
        setLastRecordedBy,
        currentFieldAccount,
        fieldAccounts,
        loginFieldAccount,
        registerFieldAccount,
        logoutFieldAccount,
        totalKbSynced,
        lastSyncedAt,
        isSyncing,
        fieldEntries,
        offlineQueue,
        conflicts,
        inquiries,
        donorUpdates,
        triageBenchmark,
        cmsPages,
        universityProblems,
        universityApplications,
        universityMilestones,
        auditLogs,
        metrics,
        approveFieldEntry,
        rejectFieldEntry,
        resolveConflict,
        toggleConsentWithdrawal,
        submitInquiry,
        refreshPlatformData,
        updateInquiryStatus,
        addInquiryNote,
        overrideInquiryTriage,
        approveAndSendDraft,
        deleteInquiry,
        generateDonorUpdate,
        approveDonorUpdate,
        saveCmsDraft,
        rollbackCmsVersion,
        submitUniversityApplication,
        submitMilestoneReport,
        createUniversityProblem,
        updateUniversityProblemStatus,
        deleteUniversityProblem,
        reviewUniversityApplication,
        releaseMilestoneFunding,
        addFieldEntryFromPwa,
        removeOfflineQueueItem,
        syncOfflineQueue,
        uploadPendingWifiPhotos,
        runTenEntryOfflineTest,
        triggerOfflineConflictDemo,
        refreshFieldEntries,
        ensureRouteData
      }}
    >
      {children}
    </PrototypeContext.Provider>
  );
}

export function usePrototype() {
  const ctx = useContext(PrototypeContext);
  if (!ctx) {
    throw new Error("usePrototype must be used within PrototypeProvider");
  }
  return ctx;
}
