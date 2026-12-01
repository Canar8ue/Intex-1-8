import React, { createContext, useContext, useMemo, useState } from "react";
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

interface OfflineQueueItem extends FieldEntry {
  queuedLocally: boolean;
  voiceNoteTranscript?: string;
}

interface PrototypeContextValue {
  role: StaffRole;
  setRole: (role: StaffRole) => void;
  mfaVerified: boolean;
  setMfaVerified: (ok: boolean) => void;
  isOfflineMode: boolean;
  setIsOfflineMode: (offline: boolean) => void;
  fieldEntries: FieldEntry[];
  offlineQueue: OfflineQueueItem[];
  conflicts: OfflineConflict[];
  inquiries: CrmInquiry[];
  cmsPages: CmsPageItem[];
  auditLogs: AuditLogEntry[];
  metrics: ReturnType<typeof computePublicMetrics>;
  approveFieldEntry: (id: string) => void;
  rejectFieldEntry: (id: string) => void;
  resolveConflict: (conflictId: string, choice: "A" | "B") => void;
  toggleConsentWithdrawal: (entryId: string) => void;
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
  addFieldEntryFromPwa: (entry: Omit<OfflineQueueItem, "id" | "reviewStatus">) => void;
  syncOfflineQueue: () => number;
}

const PrototypeContext = createContext<PrototypeContextValue | null>(null);

export function PrototypeProvider({ children }: { children: React.ReactNode }) {
  const [role, setRole] = useState<StaffRole>("admin");
  const [mfaVerified, setMfaVerified] = useState<boolean>(true);
  const [isOfflineMode, setIsOfflineMode] = useState<boolean>(false);
  const [fieldEntries, setFieldEntries] = useState<FieldEntry[]>(INITIAL_FIELD_ENTRIES);
  const [offlineQueue, setOfflineQueue] = useState<OfflineQueueItem[]>([
    {
      id: "LOCAL-Q1",
      projectOrBusiness: "Honiara Home WASH Check (Offline Demo)",
      province: "Guadalcanal",
      siteName: "Honiara",
      pillar: "basic-human-needs",
      entryType: "visit",
      date: "2026-11-30",
      gps: "-9.4412, 159.9618",
      peopleServed: 5,
      waterSystemsBuilt: 1,
      photoLabel: "honiara-wash-demo.webp",
      photoCompressedKb: 41,
      consentPersonName: "SR&C WASH Crew (Offline Demo)",
      isMinor: false,
      note: "Sample offline entry for airplane-mode sync verification.",
      voiceNoteTranscript: "Rainwater catchment inspection queued while offline.",
      recordedBy: "Honiara Field Lead",
      reviewStatus: "pending",
      queuedLocally: true
    }
  ]);
  const [conflicts, setConflicts] = useState<OfflineConflict[]>(INITIAL_CONFLICTS);
  const [inquiries, setInquiries] = useState<CrmInquiry[]>(INITIAL_INQUIRIES);
  const [cmsPages, setCmsPages] = useState<CmsPageItem[]>(INITIAL_CMS_PAGES);
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>(INITIAL_AUDIT_LOGS);

  const appendAudit = (action: string, entity: string, overrideRole?: StaffRole) => {
    const next: AuditLogEntry = {
      id: `AUD-${Math.floor(510 + Math.random() * 480)}`,
      actor: overrideRole === "viewer" ? "Viewer Demo" : overrideRole === "editor" ? "Austin Pence" : "Tanner Abbott",
      role: overrideRole ?? role,
      action,
      entity,
      timestamp: new Date().toISOString().slice(0, 16).replace("T", " ")
    };
    setAuditLogs((prev) => [next, ...prev]);
  };

  const approveFieldEntry = (id: string) => {
    setFieldEntries((prev) =>
      prev.map((e) => (e.id === id ? { ...e, reviewStatus: "approved" } : e))
    );
    appendAudit(`Approved field entry ${id}`, "field_entries");
  };

  const rejectFieldEntry = (id: string) => {
    setFieldEntries((prev) =>
      prev.map((e) => (e.id === id ? { ...e, reviewStatus: "rejected" } : e))
    );
    appendAudit(`Rejected field entry ${id}`, "field_entries");
  };

  const resolveConflict = (conflictId: string, choice: "A" | "B") => {
    setConflicts((prev) =>
      prev.map((c) => (c.id === conflictId ? { ...c, resolvedChoice: choice } : c))
    );
    appendAudit(`Resolved offline conflict ${conflictId} using Version ${choice}`, "field_entries");
  };

  const toggleConsentWithdrawal = (entryId: string) => {
    setFieldEntries((prev) =>
      prev.map((e) =>
        e.id === entryId ? { ...e, consentWithdrawn: !e.consentWithdrawn } : e
      )
    );
    appendAudit(`Toggled consent status for ${entryId}`, "consent_records");
  };

  const submitInquiry: PrototypeContextValue["submitInquiry"] = (payload) => {
    const suggestedOwner =
      payload.inquiryType === "university" ? "Austin Pence" : payload.inquiryType === "donor" ? "Jarin Canar" : "Tanner Abbott";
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
            { version: nextVersion, updatedBy: role === "editor" ? "Austin Pence" : "Tanner Abbott", updatedAt: now, headline },
            ...p.history
          ]
        };
      })
    );
    appendAudit(`${publishNow ? "Published" : "Saved draft"} CMS page ${id}`, "cms_pages");
  };

  const addFieldEntryFromPwa = (entry: Omit<OfflineQueueItem, "id" | "reviewStatus">) => {
    const newId = isOfflineMode ? `LOCAL-${offlineQueue.length + 1}` : `FE-2026-0${45 + fieldEntries.length}`;
    const built: OfflineQueueItem = {
      ...entry,
      id: newId,
      reviewStatus: "pending"
    };
    if (isOfflineMode) {
      setOfflineQueue((prev) => [built, ...prev]);
    } else {
      setFieldEntries((prev) => [built, ...prev]);
      appendAudit(`Submitted field entry ${built.id} directly online`, "field_entries");
    }
  };

  const syncOfflineQueue = () => {
    if (isOfflineMode || offlineQueue.length === 0) return 0;
    const count = offlineQueue.length;
    const promoted: FieldEntry[] = offlineQueue.map((item, idx) => ({
      ...item,
      id: `FE-2026-0${45 + fieldEntries.length + idx}`
    }));
    setFieldEntries((prev) => [...promoted, ...prev]);
    setOfflineQueue([]);
    appendAudit(`Synced ${count} offline field entries from Field PWA`, "field_entries");
    return count;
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
        syncOfflineQueue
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
