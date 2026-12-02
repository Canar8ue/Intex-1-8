import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import {
  AuditLogEntry,
  CmsPageItem,
  computePublicMetrics,
  CrmInquiry,
  FieldEntry,
  INITIAL_AUDIT_LOGS,
  INITIAL_CMS_PAGES,
  INITIAL_CONFLICTS,
  INITIAL_FIELD_ENTRIES,
  INITIAL_INQUIRIES,
  InquiryStatus,
  OfflineConflict,
  StaffRole
} from "../data/mockSrcaData";
import {
  DEFAULT_SEEDED_FIELD_ACCOUNTS,
  loadOfflineMeta,
  loadOfflineQueue,
  saveOfflineMeta,
  saveOfflineQueue,
  type FieldAccount,
  type OfflineQueueItem
} from "../lib/fieldOfflineDb";
import type { FieldLang } from "../lib/fieldI18n";
import { createSampleTestWebp } from "../lib/imageCompress";

export type { FieldAccount, OfflineQueueItem };

export interface SyncOutcome {
  synced: number;
  deduplicated: number;
  conflicts: number;
  deferredPhotos: number;
  kbUsed: number;
  error?: string;
}

interface PrototypeContextValue {
  role: StaffRole;
  setRole: (role: StaffRole) => void;
  mfaVerified: boolean;
  setMfaVerified: (ok: boolean) => void;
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
  logoutFieldAccount: () => void;
  totalKbSynced: number;
  lastSyncedAt: string | null;
  isSyncing: boolean;
  fieldEntries: FieldEntry[];
  offlineQueue: OfflineQueueItem[];
  conflicts: OfflineConflict[];
  inquiries: CrmInquiry[];
  cmsPages: CmsPageItem[];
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
  updateInquiryStatus: (id: string, status: InquiryStatus) => void;
  overrideInquiryTriage: (id: string, newOwner: string, reason: string) => void;
  approveAndSendDraft: (id: string, editedReply: string) => void;
  saveCmsDraft: (id: string, headline: string, summary: string, publishNow: boolean) => void;
  addFieldEntryFromPwa: (
    entry: Omit<OfflineQueueItem, "id" | "reviewStatus" | "clientUuid">
  ) => Promise<{ savedOffline: boolean; syncedImmediate: boolean }>;
  removeOfflineQueueItem: (clientUuid: string) => void;
  syncOfflineQueue: () => Promise<SyncOutcome>;
  uploadPendingWifiPhotos: () => Promise<number>;
  runTenEntryOfflineTest: () => number;
  triggerOfflineConflictDemo: () => Promise<void>;
  refreshFieldEntries: () => Promise<void>;
}

const PrototypeContext = createContext<PrototypeContextValue | null>(null);

function makeUuid(prefix = "field"): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return `${prefix}-${crypto.randomUUID()}`;
  }
  return `${prefix}-${Date.now()}-${Math.floor(Math.random() * 100000)}`;
}

export function PrototypeProvider({ children }: { children: React.ReactNode }) {
  const [role, setRole] = useState<StaffRole>("admin");
  const [mfaVerified, setMfaVerified] = useState<boolean>(true);
  const [isOfflineMode, setIsOfflineMode] = useState<boolean>(
    typeof navigator !== "undefined" && navigator.onLine === false
  );
  const [wifiOnlyPhotos, setWifiOnlyPhotosState] = useState<boolean>(false);
  const [fieldLang, setFieldLangState] = useState<FieldLang>("en");
  const [lastRecordedBy, setLastRecordedByState] = useState<string>("");
  const [currentFieldAccount, setCurrentFieldAccount] = useState<FieldAccount | null>(null);
  const [fieldAccounts, setFieldAccounts] = useState<FieldAccount[]>(DEFAULT_SEEDED_FIELD_ACCOUNTS);
  const [totalKbSynced, setTotalKbSynced] = useState<number>(0);
  const [lastSyncedAt, setLastSyncedAt] = useState<string | null>(null);
  const [isSyncing, setIsSyncing] = useState<boolean>(false);

  const [fieldEntries, setFieldEntries] = useState<FieldEntry[]>(INITIAL_FIELD_ENTRIES);
  const [offlineQueue, setOfflineQueue] = useState<OfflineQueueItem[]>([]);
  const [conflicts, setConflicts] = useState<OfflineConflict[]>(INITIAL_CONFLICTS);
  const [inquiries, setInquiries] = useState<CrmInquiry[]>(INITIAL_INQUIRIES);
  const [cmsPages, setCmsPages] = useState<CmsPageItem[]>(INITIAL_CMS_PAGES);
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>(INITIAL_AUDIT_LOGS);

  const hydratedRef = useRef(false);

  const appendAudit = useCallback(
    (action: string, entity: string, overrideRole?: StaffRole) => {
      const next: AuditLogEntry = {
        id: `AUD-${Math.floor(510 + Math.random() * 480)}`,
        actor:
          overrideRole === "viewer"
            ? "Viewer Demo"
            : overrideRole === "editor"
              ? "Austin Pence"
              : "Tanner Abbott",
        role: overrideRole ?? role,
        action,
        entity,
        timestamp: new Date().toISOString().slice(0, 16).replace("T", " ")
      };
      setAuditLogs((prev) => [next, ...prev]);
    },
    [role]
  );

  const refreshFieldEntries = useCallback(async () => {
    if (isOfflineMode) return;
    try {
      const resp = await fetch("/api/field/entries");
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
      // Safe fallback to cached/initial entries when server is offline (e.g. unit tests)
    }
  }, [isOfflineMode]);

  // Hydrate offline queue & meta ONCE on initial mount from IndexedDB, then pull server entries if online
  useEffect(() => {
    let active = true;
    Promise.all([loadOfflineQueue(), loadOfflineMeta()])
      .then(([savedQueue, meta]) => {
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
          setCurrentFieldAccount(meta.currentFieldAccount);
        }
        if (Array.isArray(meta.cachedAccounts) && meta.cachedAccounts.length > 0) {
          setFieldAccounts(meta.cachedAccounts);
        }
        if (typeof meta.isOfflineMode === "boolean") {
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
        if (!meta.isOfflineMode && (typeof navigator === "undefined" || navigator.onLine !== false)) {
          fetch("/api/field/entries")
            .then((r) => (r.ok ? r.json() : null))
            .then((data: { entries?: FieldEntry[]; conflicts?: OfflineConflict[] } | null) => {
              if (!active || !data) return;
              if (Array.isArray(data.entries) && data.entries.length > 0) {
                setFieldEntries(data.entries);
              }
              if (Array.isArray(data.conflicts)) {
                setConflicts(data.conflicts);
              }
            })
            .catch(() => {
              // Ignore offline/unavailable server
            });

          fetch("/api/field/accounts")
            .then((r) => (r.ok ? r.json() : null))
            .then((data: { accounts?: FieldAccount[] } | null) => {
              if (!active || !data) return;
              if (Array.isArray(data.accounts) && data.accounts.length > 0) {
                setFieldAccounts(data.accounts);
              }
            })
            .catch(() => {
              // Offline fallback uses cachedAccounts or defaults
            });
        }
      });

    return () => {
      active = false;
    };
  }, []);

  // Persist IndexedDB queue whenever it changes after initial hydration
  useEffect(() => {
    if (!hydratedRef.current) return;
    saveOfflineQueue(offlineQueue);
  }, [offlineQueue]);

  // Persist meta & cached server snapshot
  useEffect(() => {
    if (!hydratedRef.current) return;
    saveOfflineMeta({
      wifiOnlyPhotos,
      isOfflineMode,
      fieldLang,
      lastRecordedBy,
      currentFieldAccount,
      cachedAccounts: fieldAccounts,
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
    totalKbSynced,
    lastSyncedAt,
    fieldEntries,
    conflicts
  ]);

  // Follow real browser online / offline events
  useEffect(() => {
    if (typeof window === "undefined") return;
    const handleOnline = () => setIsOfflineMode(false);
    const handleOffline = () => setIsOfflineMode(true);
    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);
    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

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
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ accountId, pin }),
        });
        const data = (await res.json()) as { account?: FieldAccount; error?: string };
        if (!res.ok || !data.account) {
          return { ok: false, error: data.error || "Wrong PIN" };
        }
        setCurrentFieldAccount(data.account);
        setLastRecordedByState(data.account.displayName);
        return { ok: true };
      } catch {
        // Fall through to offline demo PIN check when network unreachable
      }
    }
    const found = fieldAccounts.find((a) => a.id === accountId);
    if (found && pin === "1234") {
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
    if (!isOfflineMode) {
      try {
        const res = await fetch("/api/field/accounts/register", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        const data = (await res.json()) as { account?: FieldAccount; error?: string };
        if (!res.ok || !data.account) {
          return { ok: false, error: data.error || "Could not create account." };
        }
        setFieldAccounts((prev) => [...prev, data.account!]);
        setCurrentFieldAccount(data.account);
        setLastRecordedByState(data.account.displayName);
        return { ok: true };
      } catch {
        // Offline local fallback creation
      }
    }
    const localAcc: FieldAccount = {
      id: makeUuid("ACC").toUpperCase(),
      displayName: payload.displayName.trim(),
      role: "field",
      defaultIsland: payload.defaultIsland.trim() || "Honiara",
      defaultProvince: payload.defaultProvince,
      avatarColor: "#0E7C5B",
    };
    setFieldAccounts((prev) => [...prev, localAcc]);
    setCurrentFieldAccount(localAcc);
    setLastRecordedByState(localAcc.displayName);
    return { ok: true };
  };

  const logoutFieldAccount = () => {
    setCurrentFieldAccount(null);
  };

  const approveFieldEntry = async (id: string) => {
    setFieldEntries((prev) =>
      prev.map((e) => (e.id === id ? { ...e, reviewStatus: "approved", reviewNote: undefined } : e))
    );
    appendAudit(`Approved field entry ${id}`, "field_entries");
    try {
      const resp = await fetch(`/api/field/entries/${encodeURIComponent(id)}/review`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-srca-role": role,
          "x-srca-actor": role === "editor" ? "Austin Pence" : "Tanner Abbott"
        },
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
    setFieldEntries((prev) =>
      prev.map((e) =>
        e.id === id ? { ...e, reviewStatus: "rejected", reviewNote: reviewNote || e.reviewNote } : e
      )
    );
    appendAudit(`Rejected field entry ${id}`, "field_entries");
    try {
      const resp = await fetch(`/api/field/entries/${encodeURIComponent(id)}/review`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-srca-role": role,
          "x-srca-actor": role === "editor" ? "Austin Pence" : "Tanner Abbott"
        },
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
    const target = conflicts.find((c) => c.id === conflictId);
    setConflicts((prev) =>
      prev.map((c) => (c.id === conflictId ? { ...c, resolvedChoice: choice } : c))
    );
    if (choice === "B" && target) {
      setFieldEntries((prev) =>
        prev.map((e) =>
          e.id === target.entryId
            ? {
                ...e,
                peopleServed: target.versionB.peopleServed,
                employeesCount: target.versionB.employeesCount,
                note: target.versionB.note
              }
            : e
        )
      );
    }
    appendAudit(`Resolved offline conflict ${conflictId} using Version ${choice}`, "field_entries");
    try {
      const resp = await fetch(`/api/field/conflicts/${encodeURIComponent(conflictId)}/resolve`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-srca-role": role,
          "x-srca-actor": role === "editor" ? "Austin Pence" : "Tanner Abbott"
        },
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
    const existing = fieldEntries.find((e) => e.id === entryId);
    const nextWithdrawn = !existing?.consentWithdrawn;
    setFieldEntries((prev) =>
      prev.map((e) => (e.id === entryId ? { ...e, consentWithdrawn: nextWithdrawn } : e))
    );
    appendAudit(`Toggled consent status for ${entryId}`, "consent_records");
    try {
      const resp = await fetch(`/api/field/entries/${encodeURIComponent(entryId)}/consent`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-srca-role": role,
          "x-srca-actor": role === "editor" ? "Austin Pence" : "Tanner Abbott"
        },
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
        : payload.inquiryType === "donor"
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
      notes: [`Submitted from ${payload.sourcePage}. Auto-reply queued via SES.`]
    };
    setInquiries((prev) => [created, ...prev]);
    appendAudit(`Created inquiry ${created.id} (${created.inquiryType})`, "inquiries");
    return created;
  };

  const updateInquiryStatus = (id: string, status: InquiryStatus) => {
    setInquiries((prev) => prev.map((i) => (i.id === id ? { ...i, status } : i)));
    appendAudit(`Updated inquiry ${id} status to ${status}`, "inquiries");
  };

  const overrideInquiryTriage = (id: string, newOwner: string, reason: string) => {
    setInquiries((prev) =>
      prev.map((i) =>
        i.id === id ? { ...i, owner: newOwner, staffOverrideReason: reason } : i
      )
    );
    appendAudit(`Overrode AI owner for ${id} to ${newOwner}`, "ai_triage_logs");
  };

  const approveAndSendDraft = (id: string, editedReply: string) => {
    setInquiries((prev) =>
      prev.map((i) =>
        i.id === id
          ? {
              ...i,
              draftReply: editedReply,
              replySentByHuman: true,
              status: i.status === "New" ? "Contacted" : i.status,
              businessDaysOpen: 0
            }
          : i
      )
    );
    appendAudit(`Approved & sent human-reviewed reply for ${id}`, "inquiries");
  };

  const saveCmsDraft = (id: string, headline: string, summary: string, publishNow: boolean) => {
    const now = new Date().toISOString().slice(0, 16).replace("T", " ");
    setCmsPages((prev) =>
      prev.map((p) => {
        if (p.id !== id) return p;
        const nextVersion = p.version + 1;
        return {
          ...p,
          headline,
          summary,
          status: publishNow ? "Published" : "Draft",
          version: nextVersion,
          updatedBy: role === "editor" ? "Austin Pence" : "Tanner Abbott",
          updatedAt: now,
          history: [
            {
              version: nextVersion,
              updatedBy: role === "editor" ? "Austin Pence" : "Tanner Abbott",
              updatedAt: now,
              headline
            },
            ...p.history
          ]
        };
      })
    );
    appendAudit(`${publishNow ? "Published" : "Saved draft"} CMS page ${id}`, "cms_pages");
  };

  const sendSyncBatchToApi = useCallback(
    async (items: OfflineQueueItem[], deferPhotos: boolean): Promise<SyncOutcome> => {
      const payloadEntries = items.map((item) => ({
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
        headers: {
          "Content-Type": "application/json",
          "x-srca-role": role === "viewer" ? "editor" : role,
          "x-srca-actor": items[0]?.recordedBy || "Field Officer"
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

      return {
        synced: data.syncedCount,
        deduplicated: data.deduplicatedCount,
        conflicts: data.conflicts.length,
        deferredPhotos: deferPhotos
          ? items.filter((i) => i.photoDataUrl || i.beforePhotoDataUrl).length
          : 0,
        kbUsed
      };
    },
    [role]
  );

  const addFieldEntryFromPwa: PrototypeContextValue["addFieldEntryFromPwa"] = async (entry) => {
    const clientUuid = makeUuid("fld");
    if (entry.recordedBy && entry.recordedBy.trim()) {
      setLastRecordedByState(entry.recordedBy.trim());
    }
    const newItem: OfflineQueueItem = {
      ...entry,
      id: `LOCAL-${clientUuid.slice(-6).toUpperCase()}`,
      clientUuid,
      reviewStatus: "pending",
      queuedLocally: true
    };

    if (isOfflineMode) {
      setOfflineQueue((prev) => [newItem, ...prev]);
      return { savedOffline: true, syncedImmediate: false };
    }

    // Attempt live sync when online; automatically fall back to IndexedDB queue if request fails
    try {
      const outcome = await sendSyncBatchToApi([newItem], wifiOnlyPhotos);
      setTotalKbSynced((prev) => prev + outcome.kbUsed);
      setLastSyncedAt(new Date().toISOString());
      if (wifiOnlyPhotos && (newItem.photoDataUrl || newItem.beforePhotoDataUrl)) {
        // Keep deferred photo item on device awaiting Wi-Fi upload, linked to server entry
        await refreshFieldEntries();
      } else {
        await refreshFieldEntries();
      }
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
      // Auto-transcribe any queued offline audio notes before syncing entries
      const enrichedBatch = await Promise.all(
        pendingToSync.map(async (item) => {
          if (!item.voiceAudioDataUrl || item.voiceNoteTranscript) return item;
          try {
            const voiceResp = await fetch("/api/field/voice-transcribe", {
              method: "POST",
              headers: { "Content-Type": "application/json", "x-srca-role": role },
              body: JSON.stringify({
                audioDataUrl: item.voiceAudioDataUrl,
                language: fieldLang,
                templateHint: item.templateType
              })
            });
            if (!voiceResp.ok) return item;
            const voiceData = (await voiceResp.json()) as {
              transcript?: string;
              draft?: { summaryNotes?: string };
            };
            const transcript = voiceData.transcript || voiceData.draft?.summaryNotes || "";
            if (!transcript) return item;
            const mergedNote = item.note ? `${item.note} (${transcript})` : transcript;
            return {
              ...item,
              voiceNoteTranscript: transcript,
              note: mergedNote
            };
          } catch {
            return item;
          }
        })
      );

      const outcome = await sendSyncBatchToApi(enrichedBatch, wifiOnlyPhotos);
      setTotalKbSynced((prev) => prev + outcome.kbUsed);
      setLastSyncedAt(new Date().toISOString());

      // Refresh from server to get authoritative assigned IDs (`FE-2026-...`)
      const listResp = await fetch("/api/field/entries");
      let serverEntries: FieldEntry[] = [];
      if (listResp.ok) {
        const listData = (await listResp.json()) as {
          entries: FieldEntry[];
          conflicts: OfflineConflict[];
        };
        serverEntries = listData.entries;
        setFieldEntries(listData.entries);
        setConflicts(listData.conflicts);
      }

      if (wifiOnlyPhotos) {
        // Keep only items that still hold deferred photos awaiting Wi-Fi, mapped to their server ID
        setOfflineQueue((prev) =>
          prev.reduce<OfflineQueueItem[]>((acc, item) => {
            const matched = serverEntries.find((s) => s.clientUuid === item.clientUuid);
            if ((item.photoDataUrl || item.beforePhotoDataUrl) && matched) {
              acc.push({
                ...item,
                id: matched.id,
                queuedLocally: false,
                textSyncedAwaitingPhoto: true
              });
            }
            return acc;
          }, [])
        );
      } else {
        setOfflineQueue((prev) => prev.filter((item) => item.textSyncedAwaitingPhoto));
      }

      appendAudit(
        `Synced ${pendingToSync.length} offline field entry(s) (${outcome.kbUsed} KB)`,
        "field_entries"
      );
      return outcome;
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
    try {
      for (const item of waiting) {
        if (item.photoDataUrl) {
          const r = await fetch(`/api/field/entries/${encodeURIComponent(item.id)}/media`, {
            method: "POST",
            headers: { "Content-Type": "application/json", "x-srca-role": "editor" },
            body: JSON.stringify({
              slot: "primary",
              dataUrl: item.photoDataUrl,
              photoLabel: item.photoLabel
            })
          });
          if (r.ok) {
            setTotalKbSynced((prev) => prev + (item.photoCompressedKb ?? 8));
            uploaded += 1;
          }
        }
        if (item.beforePhotoDataUrl) {
          await fetch(`/api/field/entries/${encodeURIComponent(item.id)}/media`, {
            method: "POST",
            headers: { "Content-Type": "application/json", "x-srca-role": "editor" },
            body: JSON.stringify({
              slot: "before",
              dataUrl: item.beforePhotoDataUrl
            })
          });
        }
      }
      setOfflineQueue((prev) => prev.filter((item) => !item.textSyncedAwaitingPhoto));
      await refreshFieldEntries();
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
        role,
        setRole,
        mfaVerified,
        setMfaVerified,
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
        cmsPages,
        auditLogs,
        metrics,
        approveFieldEntry,
        rejectFieldEntry,
        resolveConflict,
        toggleConsentWithdrawal,
        submitInquiry,
        updateInquiryStatus,
        overrideInquiryTriage,
        approveAndSendDraft,
        saveCmsDraft,
        addFieldEntryFromPwa,
        removeOfflineQueueItem,
        syncOfflineQueue,
        uploadPendingWifiPhotos,
        runTenEntryOfflineTest,
        triggerOfflineConflictDemo,
        refreshFieldEntries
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
