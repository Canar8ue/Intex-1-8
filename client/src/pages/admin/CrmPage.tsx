import { useEffect, useState } from "react";
import {
  ArrowLeft,
  Bot,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Download,
  Mail,
  MessageSquarePlus,
  Search,
  Send,
  Sparkles,
  Trash2
} from "lucide-react";
import { ConfirmDialog } from "../../components/ui/ConfirmDialog";
import { usePrototype } from "../../context/PrototypeContext";
import { CrmInquiry, InquiryStatus, PILLAR_LABELS } from "../../data/mockSrcaData";

const STATUSES: InquiryStatus[] = [
  "New",
  "Contacted",
  "In conversation",
  "Partner/Donor",
  "Closed"
];

function safeCsvCell(value: unknown): string {
  const s = String(value ?? "");
  const clean = /^[=+\-@\t\r]/.test(s) ? `'${s}` : s;
  return `"${clean.replace(/"/g, '""')}"`;
}

export function CrmPage() {
  const {
    inquiries,
    donorUpdates,
    triageBenchmark,
    role,
    updateInquiryStatus,
    addInquiryNote,
    overrideInquiryTriage,
    approveAndSendDraft,
    deleteInquiry,
    generateDonorUpdate,
    approveDonorUpdate
  } = usePrototype();

  const isViewer = role === "viewer";
  const [crmTab, setCrmTab] = useState<"contacts" | "updates">("contacts");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [typeFilter, setTypeFilter] = useState<string>("all");
  const [pillarFilter, setPillarFilter] = useState<string>("all");
  const [ownerFilter, setOwnerFilter] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [selectedId, setSelectedId] = useState<string>(inquiries[0]?.id ?? "");
  const [mobileDetailOpen, setMobileDetailOpen] = useState<boolean>(false);
  const [showOverride, setShowOverride] = useState<boolean>(false);
  const [confirmDeleteTarget, setConfirmDeleteTarget] = useState<CrmInquiry | null>(null);

  const [draftText, setDraftText] = useState<string>(inquiries[0]?.draftReply ?? "");
  const [overrideOwner, setOverrideOwner] = useState<string>(inquiries[0]?.owner ?? "Austin Pence");
  const [overrideReason, setOverrideReason] = useState<string>("");
  const [newNote, setNewNote] = useState<string>("");

  const [updatePeriod, setUpdatePeriod] = useState<string>("November–December 2026");
  const [updateBusy, setUpdateBusy] = useState(false);
  const [crmBanner, setCrmBanner] = useState<string | null>(null);

  const owners = Array.from(new Set(inquiries.map((i) => i.owner))).sort();

  const query = searchQuery.trim().toLowerCase();
  const filtered = inquiries.filter((i) => {
    if (statusFilter !== "all" && i.status !== statusFilter) return false;
    if (typeFilter !== "all" && i.inquiryType !== typeFilter) return false;
    if (pillarFilter !== "all" && !i.pillarsOfInterest.includes(pillarFilter as never)) return false;
    if (ownerFilter !== "all" && i.owner !== ownerFilter) return false;
    if (!query) return true;
    return (
      i.name.toLowerCase().includes(query) ||
      i.email.toLowerCase().includes(query) ||
      (i.organizationAndRole ?? "").toLowerCase().includes(query) ||
      i.message.toLowerCase().includes(query)
    );
  });

  const selected = filtered.find((i) => i.id === selectedId) ?? filtered[0] ?? null;

  useEffect(() => {
    if (selected) {
      setDraftText(selected.draftReply);
      setOverrideOwner(selected.owner);
      setOverrideReason("");
    }
  }, [selected?.id, selected?.owner]);

  const selectInquiry = (id: string) => {
    setSelectedId(id);
    setMobileDetailOpen(true);
    const found = inquiries.find((i) => i.id === id);
    if (found) {
      setDraftText(found.draftReply);
      setOverrideOwner(found.owner);
      setOverrideReason("");
    }
  };

  const exportCsv = async () => {
    if (role !== "admin") return;
    try {
      const resp = await fetch("/api/crm/export.csv", { credentials: "include" });
      if (resp.ok) {
        const csvText = await resp.text();
        const blob = new Blob([csvText], { type: "text/csv;charset=utf-8;" });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = "srca-crm-inquiries.csv";
        link.click();
        URL.revokeObjectURL(url);
        return;
      }
    } catch {
      // Fallback to client-side safe export when offline/test
    }
    const rows = [
      ["ID", "Name", "Email", "Type", "Pillars", "Status", "Owner", "BusinessDaysOpen", "RepeatCount"],
      ...filtered.map((i) => [
        i.id,
        i.name,
        i.email,
        i.inquiryType,
        i.pillarsOfInterest.join("; "),
        i.status,
        i.owner,
        String(i.businessDaysOpen),
        String(i.repeatCount ?? 1)
      ])
    ];
    const csv = rows.map((r) => r.map(safeCsvCell).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "srca-crm-inquiries.csv";
    link.click();
    URL.revokeObjectURL(url);
  };

  const overdueCount = inquiries.filter(
    (i) => i.businessDaysOpen >= 5 && i.status === "New"
  ).length;

  return (
    <div className="space-y-5">
      <section className="rounded-2xl border border-[#E2E8EE] bg-white p-4 sm:p-5 shadow-2xs space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-[#111820]">
              Donors &amp; Contacts
            </h1>
            <p className="mt-0.5 text-xs sm:text-sm text-[#4E5D6C]">
              Track donor, partner, and university inquiries and prepare verified donor updates.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex rounded-full border border-[#E2E8EE] bg-[#F7F9FB] p-0.5" role="tablist">
              <button
                type="button"
                role="tab"
                aria-selected={crmTab === "contacts"}
                onClick={() => setCrmTab("contacts")}
                className={`min-h-[34px] rounded-full px-3.5 py-1 text-xs font-semibold cursor-pointer ${
                  crmTab === "contacts"
                    ? "bg-[#0F4477] text-white"
                    : "text-[#4E5D6C] hover:text-[#111820]"
                }`}
              >
                Inquiries &amp; Contacts ({inquiries.length})
              </button>
              <button
                type="button"
                role="tab"
                data-demo-target="crm-tab-updates"
                aria-selected={crmTab === "updates"}
                onClick={() => setCrmTab("updates")}
                className={`min-h-[34px] rounded-full px-3.5 py-1 text-xs font-semibold cursor-pointer ${
                  crmTab === "updates"
                    ? "bg-[#0F4477] text-white"
                    : "text-[#4E5D6C] hover:text-[#111820]"
                }`}
              >
                Donor Updates ({donorUpdates.length})
              </button>
            </div>

            {overdueCount > 0 && (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FEF3F2] px-3 py-1.5 text-xs font-semibold text-[#B42318] tabular-nums">
                <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{overdueCount} overdue</span>
              </span>
            )}
            <button
              type="button"
              disabled={role !== "admin"}
              onClick={exportCsv}
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full border border-[#E2E8EE] bg-[#F7F9FB] px-3.5 py-1.5 text-xs font-semibold text-[#111820] hover:bg-[#EDF2F7] disabled:opacity-45 cursor-pointer transition-colors"
            >
              <Download className="h-3.5 w-3.5 text-[#0F4477]" aria-hidden="true" />
              <span>{role === "admin" ? "Export CSV" : "Export CSV (Admin)"}</span>
            </button>
          </div>
        </div>

        {crmTab === "contacts" && (
          <div className="flex flex-col gap-3 border-t border-[#E2E8EE] pt-4">
            <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
              <div
                className="flex overflow-x-auto no-scrollbar items-center gap-1.5 pb-1 sm:flex-wrap sm:overflow-visible sm:pb-0"
                role="group"
                aria-label="Filter CRM by status"
              >
                <button
                  type="button"
                  onClick={() => setStatusFilter("all")}
                  className={`min-h-[34px] shrink-0 rounded-full border px-3 py-1.5 text-xs font-medium cursor-pointer transition-colors ${
                    statusFilter === "all"
                      ? "border-[#0F4477] bg-[#0F4477] text-white"
                      : "border-[#E2E8EE] bg-white text-[#4E5D6C] hover:text-[#111820]"
                  }`}
                >
                  All ({inquiries.length})
                </button>
                {STATUSES.map((s) => {
                  const count = inquiries.filter((i) => i.status === s).length;
                  return (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setStatusFilter(s)}
                      className={`min-h-[34px] shrink-0 rounded-full border px-3 py-1.5 text-xs font-medium cursor-pointer transition-colors ${
                        statusFilter === s
                          ? "border-[#0F4477] bg-[#0F4477] text-white"
                          : "border-[#E2E8EE] bg-white text-[#4E5D6C] hover:text-[#111820]"
                      }`}
                    >
                      {s} ({count})
                    </button>
                  );
                })}
              </div>

              <label className="flex min-h-[38px] w-full lg:max-w-xs items-center gap-2 rounded-full border border-[#E2E8EE] bg-[#F7F9FB] px-3.5 py-1.5 focus-within:border-[#0D4F8B] focus-within:ring-2 focus-within:ring-[#0D4F8B]/40">
                <Search className="h-3.5 w-3.5 text-[#4E5D6C] shrink-0" aria-hidden="true" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search contact, org, or message..."
                  aria-label="Search CRM inquiries"
                  className="w-full bg-transparent text-xs text-[#111820] focus-visible:outline-none"
                />
              </label>
            </div>

            <div className="grid gap-2.5 sm:grid-cols-3">
              <label className="text-xs">
                <span className="font-medium text-[#4E5D6C]">Type</span>
                <select
                  value={typeFilter}
                  onChange={(e) => setTypeFilter(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-[#E2E8EE] bg-[#F7F9FB] px-3 py-2 text-xs text-[#111820]"
                >
                  <option value="all">All Inquiry Types</option>
                  <option value="donor">Donor</option>
                  <option value="funder">Institutional Funder</option>
                  <option value="university">University</option>
                  <option value="business">Business Partner</option>
                  <option value="volunteer/mentor">Volunteer / Mentor</option>
                  <option value="other">Other</option>
                </select>
              </label>
              <label className="text-xs">
                <span className="font-medium text-[#4E5D6C]">Program Area</span>
                <select
                  value={pillarFilter}
                  onChange={(e) => setPillarFilter(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-[#E2E8EE] bg-[#F7F9FB] px-3 py-2 text-xs text-[#111820]"
                >
                  <option value="all">All Areas</option>
                  {(Object.keys(PILLAR_LABELS) as (keyof typeof PILLAR_LABELS)[]).map((p) => (
                    <option key={p} value={p}>
                      {PILLAR_LABELS[p]}
                    </option>
                  ))}
                </select>
              </label>
              <label className="text-xs">
                <span className="font-medium text-[#4E5D6C]">Owner</span>
                <select
                  value={ownerFilter}
                  onChange={(e) => setOwnerFilter(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-[#E2E8EE] bg-[#F7F9FB] px-3 py-2 text-xs text-[#111820]"
                >
                  <option value="all">All Staff Owners</option>
                  {owners.map((o) => (
                    <option key={o} value={o}>
                      {o}
                    </option>
                  ))}
                </select>
              </label>
            </div>
          </div>
        )}
      </section>

      {crmTab === "contacts" && (
        <div className="grid gap-6 xl:grid-cols-[1.35fr_1fr] items-start">
        <div
          className={`rounded-2xl border border-[#E2E8EE] bg-white shadow-2xs overflow-hidden ${
            mobileDetailOpen ? "hidden xl:block" : "block"
          }`}
        >
          {filtered.length === 0 ? (
            <div className="p-10 text-center text-sm text-[#4E5D6C]">
              No inquiries match the current filters.
            </div>
          ) : (
            <div>
              <div className="hidden md:grid md:grid-cols-[1.35fr_1.15fr_140px_92px] border-b border-[#E2E8EE] bg-[#F7F9FB] text-[11px] font-semibold uppercase tracking-wider text-[#4E5D6C]">
                <div className="px-4 py-3.5">Contact</div>
                <div className="px-4 py-3.5">AI Triage &amp; Owner</div>
                <div className="px-4 py-3.5">Status</div>
                <div className="px-4 py-3.5 text-right">SLA</div>
              </div>
              <ul className="divide-y divide-[#E2E8EE]">
                {filtered.map((item) => {
                  const isOverdue = item.businessDaysOpen >= 5 && item.status === "New";
                  const isSelected = selected?.id === item.id;
                  return (
                    <li
                      key={item.id}
                      onClick={() => selectInquiry(item.id)}
                      className={`cursor-pointer transition-colors p-4 md:p-0 md:grid md:grid-cols-[1.35fr_1.15fr_140px_92px] md:items-center ${
                        isSelected ? "bg-[#EBF2F9]" : "hover:bg-[#F7F9FB]"
                      }`}
                    >
                      <div className="md:px-4 md:py-3.5 flex items-start justify-between gap-2 md:block">
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <p className="font-semibold text-sm text-[#111820]">{item.name}</p>
                            {(item.repeatCount ?? 1) > 1 && (
                              <span className="rounded-full bg-[#E8F4EE] px-2 py-0.5 text-[10px] font-semibold text-[#175C3E]">
                                Repeat ({item.repeatCount}x)
                              </span>
                            )}
                          </div>
                          <p className="mt-0.5 text-xs text-[#4E5D6C] truncate">
                            {item.organizationAndRole ?? item.email}
                          </p>
                        </div>
                        <div className="md:hidden shrink-0 text-xs tabular-nums">
                          {isOverdue ? (
                            <span className="inline-flex items-center rounded-full bg-[#FEF3F2] px-2.5 py-0.5 font-semibold text-[#B42318]">
                              {item.businessDaysOpen}d overdue
                            </span>
                          ) : (
                            <span className="text-[#4E5D6C]">{item.businessDaysOpen}d</span>
                          )}
                        </div>
                      </div>

                      <div className="mt-2.5 md:mt-0 md:px-4 md:py-3.5 text-xs flex flex-wrap items-center justify-between gap-2 md:block">
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#EBF2F9] px-2 py-0.5 font-semibold capitalize text-[#0F4477]">
                          <Bot className="h-3 w-3" aria-hidden="true" />
                          <span>
                            {item.aiSuggestedType} ({Math.round(item.aiConfidence * 100)}%)
                          </span>
                        </span>
                        <p className="md:mt-1 text-[#4E5D6C]">Owner: {item.owner}</p>
                      </div>

                      <div className="mt-3 md:mt-0 md:px-4 md:py-3.5 flex items-center justify-between gap-2 md:block">
                        <select
                          value={item.status}
                          disabled={isViewer}
                          onClick={(e) => e.stopPropagation()}
                          onChange={(e) =>
                            updateInquiryStatus(item.id, e.target.value as InquiryStatus)
                          }
                          aria-label={`Status for ${item.name}`}
                          className="min-h-[34px] rounded-lg border border-[#E2E8EE] bg-white px-2.5 py-1 text-xs font-medium text-[#111820] disabled:opacity-60"
                        >
                          {STATUSES.map((s) => (
                            <option key={s} value={s}>
                              {s}
                            </option>
                          ))}
                        </select>
                        <span className="md:hidden text-xs font-semibold text-[#0F4477]">
                          Tap to view →
                        </span>
                      </div>

                      <div className="hidden md:block px-4 py-3.5 text-right text-xs tabular-nums">
                        {isOverdue ? (
                          <span className="inline-flex items-center rounded-full bg-[#FEF3F2] px-2.5 py-1 font-semibold text-[#B42318]">
                            {item.businessDaysOpen}d overdue
                          </span>
                        ) : (
                          <span className="text-[#4E5D6C]">{item.businessDaysOpen}d</span>
                        )}
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>
          )}
        </div>

        {selected && (
          <aside
            className={`rounded-2xl border border-[#E2E8EE] bg-white p-4 sm:p-6 shadow-2xs space-y-5 xl:sticky xl:top-22 ${
              mobileDetailOpen ? "block" : "hidden xl:block"
            }`}
          >
            <button
              type="button"
              onClick={() => setMobileDetailOpen(false)}
              className="xl:hidden inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-[#E2E8EE] bg-[#F7F9FB] px-3.5 py-1.5 text-xs font-semibold text-[#0F4477] hover:bg-[#EBF2F9] cursor-pointer"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Back to inquiries</span>
            </button>
            <div className="border-b border-[#E2E8EE] pb-4">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#4E5D6C] tabular-nums">
                <span>
                  {selected.id} · Submitted {selected.submittedAt} · {selected.countryOrState}
                </span>
                <span className="inline-flex items-center gap-1 text-[#0F4477] font-medium">
                  <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{selected.email}</span>
                </span>
              </div>
              <div className="mt-1.5 flex items-center justify-between gap-2">
                <h2 className="text-lg font-bold text-[#111820]">{selected.name}</h2>
                {role === "admin" && (
                  <button
                    type="button"
                    onClick={() => setConfirmDeleteTarget(selected)}
                    aria-label={`Delete ${selected.id}`}
                    className="inline-flex items-center gap-1 rounded-full border border-[#B42318]/30 px-2.5 py-1 text-[11px] font-semibold text-[#B42318] hover:bg-[#FEF3F2] cursor-pointer"
                  >
                    <Trash2 className="h-3 w-3" aria-hidden="true" />
                    <span>Delete</span>
                  </button>
                )}
              </div>
              {selected.organizationAndRole && (
                <p className="text-xs font-medium text-[#4E5D6C]">{selected.organizationAndRole}</p>
              )}
              <p className="mt-3 rounded-xl border border-[#E2E8EE] bg-[#F7F9FB] p-3.5 text-sm leading-relaxed text-[#111820]">
                {selected.message}
              </p>
            </div>

            <div className="rounded-xl border border-[#D2E0EE] bg-[#EBF2F9]/60 p-3.5 text-xs space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="flex items-center gap-1.5 font-semibold text-[#0F4477]">
                  <Bot className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>
                    Assigned to <strong className="text-[#111820]">{selected.owner}</strong> (
                    {selected.aiSuggestedPillar})
                  </span>
                </span>
                <button
                  type="button"
                  onClick={() => setShowOverride((v) => !v)}
                  className="inline-flex items-center gap-1 font-semibold text-[#0F4477] hover:underline cursor-pointer"
                >
                  <span>Reassign</span>
                  {showOverride ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
                </button>
              </div>
              {selected.staffOverrideReason && (
                <p className="font-medium text-[#946208]">
                  Reassigned: {selected.staffOverrideReason}
                </p>
              )}
              {showOverride && (
                <div className="space-y-2 pt-1">
                  <div className="flex gap-2">
                    <select
                      value={overrideOwner}
                      disabled={isViewer}
                      onChange={(e) => setOverrideOwner(e.target.value)}
                      aria-label="Select override owner"
                      className="flex-1 rounded-lg border border-[#E2E8EE] bg-white px-2.5 py-1.5 text-xs text-[#111820] disabled:opacity-60"
                    >
                      <option value="Tanner Abbott">Tanner Abbott</option>
                      <option value="Austin Pence">Austin Pence</option>
                      <option value="Jarin Canar">Jarin Canar</option>
                    </select>
                    <button
                      type="button"
                      disabled={isViewer}
                      onClick={() =>
                        overrideInquiryTriage(
                          selected.id,
                          overrideOwner,
                          overrideReason.trim() || `Reassigned by ${role} during CRM review`
                        )
                      }
                      className="rounded-full border border-[#E2E8EE] bg-white px-3.5 py-1.5 font-semibold text-[#111820] hover:bg-[#F7F9FB] cursor-pointer disabled:opacity-45"
                    >
                      Save Owner
                    </button>
                  </div>
                  <input
                    type="text"
                    disabled={isViewer}
                    value={overrideReason}
                    onChange={(e) => setOverrideReason(e.target.value)}
                    placeholder="Optional note..."
                    className="w-full rounded-lg border border-[#E2E8EE] bg-white px-2.5 py-1.5 text-xs text-[#111820] disabled:opacity-60"
                  />
                </div>
              )}
            </div>

            {/* Staff Notes Log */}
            <div className="space-y-2.5 border-t border-[#E2E8EE] pt-4 text-xs">
              <p className="font-semibold text-[#111820]">
                Staff Notes ({selected.notes.length})
              </p>
              <ul className="space-y-1.5 max-h-32 overflow-y-auto">
                {selected.notes.map((n, idx) => (
                  <li
                    key={idx}
                    className="rounded-lg border border-[#E2E8EE] bg-[#F7F9FB] px-3 py-2 text-[#4E5D6C]"
                  >
                    {n}
                  </li>
                ))}
              </ul>
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  if (!newNote.trim() || isViewer) return;
                  await addInquiryNote(selected.id, newNote);
                  setNewNote("");
                }}
                className="flex gap-2"
              >
                <input
                  type="text"
                  disabled={isViewer}
                  value={newNote}
                  onChange={(e) => setNewNote(e.target.value)}
                  placeholder="Add internal CRM note..."
                  className="flex-1 rounded-lg border border-[#E2E8EE] bg-[#F7F9FB] px-3 py-1.5 text-xs text-[#111820] disabled:opacity-60"
                />
                <button
                  type="submit"
                  disabled={isViewer || !newNote.trim()}
                  className="inline-flex items-center gap-1 rounded-full border border-[#E2E8EE] bg-white px-3 py-1.5 font-semibold text-[#0F4477] hover:bg-[#EBF2F9] disabled:opacity-45 cursor-pointer"
                >
                  <MessageSquarePlus className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Add Note</span>
                </button>
              </form>
            </div>

            <div className="space-y-2.5 border-t border-[#E2E8EE] pt-4">
              <div className="flex items-center justify-between gap-2">
                <label htmlFor="crm-draft-reply" className="text-xs font-semibold text-[#111820]">
                  Human-in-the-Loop Draft Reply
                </label>
                {selected.replySentByHuman && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#E8F4EE] px-2.5 py-0.5 text-[11px] font-semibold text-[#175C3E]">
                    <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                    <span>Sent</span>
                  </span>
                )}
              </div>
              <textarea
                id="crm-draft-reply"
                rows={4}
                disabled={isViewer}
                value={draftText}
                onChange={(e) => setDraftText(e.target.value)}
                className="w-full rounded-xl border border-[#E2E8EE] bg-[#F7F9FB] p-3 text-xs leading-relaxed text-[#111820] focus:bg-white disabled:opacity-60"
              />
              <button
                type="button"
                disabled={isViewer}
                onClick={() => approveAndSendDraft(selected.id, draftText)}
                className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#0F4477] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#0B335A] disabled:opacity-45 cursor-pointer transition-colors"
              >
                <Send className="h-3.5 w-3.5" aria-hidden="true" />
                <span>
                  {selected.replySentByHuman ? "Reply Approved & Sent" : "Approve & Send Reply"}
                </span>
              </button>
            </div>
          </aside>
        )}
        </div>
      )}

      {/* TAB 2: AI Donor Update Generator from Approved Field Entries */}
      {crmTab === "updates" && (
        <section
          data-demo-target="crm-donor-section"
          className="rounded-2xl border border-[#E2E8EE] bg-white p-4 sm:p-6 shadow-2xs space-y-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-bold text-[#111820]">
                Donor Update Generator
              </h2>
              <p className="mt-1 text-xs text-[#4E5D6C]">
                Creates a newsletter draft from approved field reports with source IDs. Staff must
                approve every draft before sending.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <select
                value={updatePeriod}
                disabled={isViewer}
                onChange={(e) => setUpdatePeriod(e.target.value)}
                aria-label="Donor update reporting period"
                className="rounded-xl border border-[#E2E8EE] bg-[#F7F9FB] px-3 py-2 text-xs text-[#111820]"
              >
                <option value="November–December 2026">November–December 2026</option>
                <option value="Q4 2026">Q4 2026</option>
                <option value="FY 2026 Summary">FY 2026 Summary</option>
              </select>
              <button
                type="button"
                data-demo-target="crm-generate-donor"
                disabled={isViewer || updateBusy}
                onClick={async () => {
                  setUpdateBusy(true);
                  setCrmBanner(null);
                  const res = await generateDonorUpdate(updatePeriod);
                  setUpdateBusy(false);
                  if (!res.ok) setCrmBanner(res.error || "Could not generate donor update.");
                }}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full bg-[#0F4477] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0B335A] disabled:opacity-45 cursor-pointer"
              >
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{updateBusy ? "Drafting..." : "Generate Draft Update"}</span>
              </button>
            </div>
          </div>

          {triageBenchmark && (
            <p className="text-[11px] text-[#4E5D6C]">
              AI inquiry sorting benchmark: {triageBenchmark.overallAccuracyPct}% accuracy across{" "}
              {triageBenchmark.totalCases} test cases.
            </p>
          )}

          {crmBanner && (
            <div className="rounded-xl border border-[#B42318]/25 bg-[#FEF3F2] px-3.5 py-2 text-xs font-semibold text-[#B42318]">
              {crmBanner}
            </div>
          )}

          {donorUpdates.length === 0 ? (
            <div className="rounded-xl border border-[#E2E8EE] bg-[#F7F9FB] p-8 text-center text-xs text-[#4E5D6C]">
              No donor update drafts yet. Click Generate Draft Update to create one from approved
              field reports.
            </div>
          ) : (
            <div className="grid gap-4 lg:grid-cols-2">
              {donorUpdates.map((upd) => (
                <article
                  key={upd.id}
                  className="rounded-xl border border-[#E2E8EE] bg-[#F7F9FB] p-4 space-y-2.5 text-xs"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-bold text-[#111820]">{upd.title}</span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 font-semibold ${
                        upd.status === "approved"
                          ? "bg-[#E8F4EE] text-[#175C3E]"
                          : "bg-[#FBF5E6] text-[#946208]"
                      }`}
                    >
                      {upd.status === "approved" ? `Approved by ${upd.approvedBy}` : "Draft"}
                    </span>
                  </div>
                  <pre className="whitespace-pre-wrap font-sans leading-relaxed text-[#4E5D6C] bg-white rounded-lg border border-[#E2E8EE] p-3">
                    {upd.draftMarkdown}
                  </pre>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[11px] text-[#4E5D6C]">
                      Sources: {upd.sourceEntryIds.join(", ")}
                    </span>
                    {upd.status !== "approved" && (
                      <button
                        type="button"
                        data-demo-target="crm-approve-draft"
                        disabled={isViewer}
                        onClick={() => approveDonorUpdate(upd.id)}
                        className="rounded-full bg-[#175C3E] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#11452F] disabled:opacity-45 cursor-pointer"
                      >
                        Approve Draft
                      </button>
                    )}
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      )}

      <ConfirmDialog
        open={Boolean(confirmDeleteTarget)}
        title="Delete inquiry?"
        description={
          confirmDeleteTarget
            ? `Are you sure you want to delete ${confirmDeleteTarget.name} (${confirmDeleteTarget.id})? This cannot be undone.`
            : ""
        }
        confirmLabel="Yes, delete"
        cancelLabel="Cancel"
        tone="danger"
        onCancel={() => setConfirmDeleteTarget(null)}
        onConfirm={async () => {
          if (!confirmDeleteTarget) return;
          const target = confirmDeleteTarget;
          setConfirmDeleteTarget(null);
          const res = await deleteInquiry(target.id);
          if (!res.ok) setCrmBanner(res.error || "Could not delete.");
        }}
      />
    </div>
  );
}
