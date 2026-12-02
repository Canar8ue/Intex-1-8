import { useEffect, useState } from "react";
import { Bot, CheckCircle2, Clock, Download, Mail, Search, Send } from "lucide-react";
import { BusinessStatsSection } from "../../components/admin/BusinessStatsSection";
import { usePrototype } from "../../context/PrototypeContext";
import { InquiryStatus } from "../../data/mockSrcaData";

const STATUSES: InquiryStatus[] = [
  "New",
  "Contacted",
  "In conversation",
  "Partner/Donor",
  "Closed"
];

export function CrmPage() {
  const { inquiries, role, updateInquiryStatus, overrideInquiryTriage, approveAndSendDraft } =
    usePrototype();
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [selectedId, setSelectedId] = useState<string>(inquiries[0]?.id ?? "");
  const [draftText, setDraftText] = useState<string>(inquiries[0]?.draftReply ?? "");
  const [overrideOwner, setOverrideOwner] = useState<string>("Austin Pence");

  const query = searchQuery.trim().toLowerCase();
  const filtered = inquiries.filter((i) => {
    const matchesStatus = statusFilter === "all" || i.status === statusFilter;
    if (!matchesStatus) return false;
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
    }
  }, [selected?.id]);

  const selectInquiry = (id: string) => {
    setSelectedId(id);
    const found = inquiries.find((i) => i.id === id);
    if (found) setDraftText(found.draftReply);
  };

  const exportCsv = () => {
    if (role !== "admin") return;
    const rows = [
      ["ID", "Name", "Email", "Type", "Status", "Owner", "DaysOpen"],
      ...filtered.map((i) => [
        i.id,
        i.name,
        i.email,
        i.inquiryType,
        i.status,
        i.owner,
        String(i.businessDaysOpen)
      ])
    ];
    const csv = rows.map((r) => r.map((c) => `"${c.replace(/"/g, '""')}"`).join(",")).join("\n");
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
    <div className="space-y-6">
      <section className="rounded-2xl border border-[#E2E8EE] bg-white p-6 shadow-2xs space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-[#111820]">
              Lite CRM &amp; AI Inquiry Triage
            </h1>
            <p className="mt-1 text-sm text-[#4E5D6C]">
              DeepSeek classifies incoming inquiries and drafts replies. Staff review and approve
              every external message.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {overdueCount > 0 && (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FEF3F2] px-3 py-1.5 text-xs font-semibold text-[#B42318] tabular-nums">
                <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{overdueCount} SLA overdue (&gt;5d)</span>
              </span>
            )}
            <button
              type="button"
              disabled={role !== "admin"}
              onClick={exportCsv}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#E2E8EE] bg-[#F7F9FB] px-4 py-2 text-xs font-semibold text-[#111820] hover:bg-[#EDF2F7] disabled:opacity-45 cursor-pointer transition-colors"
            >
              <Download className="h-3.5 w-3.5 text-[#0F4477]" aria-hidden="true" />
              <span>{role === "admin" ? "Export CSV" : "Export CSV (Admin only)"}</span>
            </button>
          </div>
        </div>

        <div className="flex flex-col gap-3 border-t border-[#E2E8EE] pt-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filter CRM by status">
            <button
              type="button"
              onClick={() => setStatusFilter("all")}
              className={`rounded-full border px-3 py-1.5 text-xs font-medium cursor-pointer transition-colors ${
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
                  className={`rounded-full border px-3 py-1.5 text-xs font-medium cursor-pointer transition-colors ${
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

          <label className="flex w-full lg:max-w-xs items-center gap-2 rounded-full border border-[#E2E8EE] bg-[#F7F9FB] px-3.5 py-1.5">
            <Search className="h-3.5 w-3.5 text-[#4E5D6C]" aria-hidden="true" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search contact, org, or message..."
              aria-label="Search CRM inquiries"
              className="w-full bg-transparent text-xs text-[#111820] focus:outline-none"
            />
          </label>
        </div>
      </section>

      <BusinessStatsSection compact />

      <div className="grid gap-6 xl:grid-cols-[1.35fr_1fr] items-start">
        <div className="overflow-x-auto rounded-2xl border border-[#E2E8EE] bg-white shadow-2xs">
          {filtered.length === 0 ? (
            <div className="p-10 text-center text-sm text-[#4E5D6C]">
              No inquiries match the current status or search filter.
            </div>
          ) : (
            <table className="w-full text-left text-sm">
              <thead className="border-b border-[#E2E8EE] bg-[#F7F9FB] text-[11px] font-semibold uppercase tracking-wider text-[#4E5D6C]">
                <tr>
                  <th className="px-4 py-3.5">Contact</th>
                  <th className="px-4 py-3.5">AI Triage &amp; Owner</th>
                  <th className="px-4 py-3.5">Status</th>
                  <th className="px-4 py-3.5 text-right">SLA</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8EE]">
                {filtered.map((item) => {
                  const isOverdue = item.businessDaysOpen >= 5 && item.status === "New";
                  const isSelected = selected?.id === item.id;
                  return (
                    <tr
                      key={item.id}
                      onClick={() => selectInquiry(item.id)}
                      className={`cursor-pointer transition-colors ${
                        isSelected ? "bg-[#EBF2F9]" : "hover:bg-[#F7F9FB]"
                      }`}
                    >
                      <td className="px-4 py-3.5">
                        <p className="font-semibold text-[#111820]">{item.name}</p>
                        <p className="mt-0.5 text-xs text-[#4E5D6C]">
                          {item.organizationAndRole ?? item.email}
                        </p>
                      </td>
                      <td className="px-4 py-3.5 text-xs">
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#EBF2F9] px-2 py-0.5 font-semibold capitalize text-[#0F4477]">
                          <Bot className="h-3 w-3" aria-hidden="true" />
                          <span>
                            {item.aiSuggestedType} ({Math.round(item.aiConfidence * 100)}%)
                          </span>
                        </span>
                        <p className="mt-1 text-[#4E5D6C]">Owner: {item.owner}</p>
                      </td>
                      <td className="px-4 py-3.5">
                        <select
                          value={item.status}
                          disabled={role === "viewer"}
                          onClick={(e) => e.stopPropagation()}
                          onChange={(e) =>
                            updateInquiryStatus(item.id, e.target.value as InquiryStatus)
                          }
                          aria-label={`Status for ${item.name}`}
                          className="rounded-lg border border-[#E2E8EE] bg-white px-2.5 py-1 text-xs font-medium text-[#111820] disabled:opacity-60"
                        >
                          {STATUSES.map((s) => (
                            <option key={s} value={s}>
                              {s}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="px-4 py-3.5 text-right text-xs tabular-nums">
                        {isOverdue ? (
                          <span className="inline-flex items-center rounded-full bg-[#FEF3F2] px-2.5 py-1 font-semibold text-[#B42318]">
                            {item.businessDaysOpen}d overdue
                          </span>
                        ) : (
                          <span className="text-[#4E5D6C]">{item.businessDaysOpen}d</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>

        {selected && (
          <aside className="rounded-2xl border border-[#E2E8EE] bg-white p-6 shadow-2xs space-y-5 xl:sticky xl:top-22">
            <div className="border-b border-[#E2E8EE] pb-4">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#4E5D6C] tabular-nums">
                <span>
                  {selected.id} · Submitted {selected.submittedAt}
                </span>
                <span className="inline-flex items-center gap-1 text-[#0F4477] font-medium">
                  <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{selected.email}</span>
                </span>
              </div>
              <h2 className="mt-1.5 text-lg font-bold text-[#111820]">{selected.name}</h2>
              {selected.organizationAndRole && (
                <p className="text-xs font-medium text-[#4E5D6C]">{selected.organizationAndRole}</p>
              )}
              <p className="mt-3 rounded-xl border border-[#E2E8EE] bg-[#F7F9FB] p-3.5 text-sm leading-relaxed text-[#111820]">
                {selected.message}
              </p>
            </div>

            <div className="rounded-xl border border-[#D2E0EE] bg-[#EBF2F9]/60 p-4 text-xs space-y-2.5">
              <div className="flex items-center gap-1.5 font-semibold text-[#0F4477]">
                <Bot className="h-3.5 w-3.5" aria-hidden="true" />
                <span>AI Classification &amp; Owner Override</span>
              </div>
              <p className="text-[#4E5D6C]">
                Suggested owner: <strong className="text-[#111820]">{selected.aiSuggestedOwner}</strong>{" "}
                · Pillar: <strong className="text-[#111820]">{selected.aiSuggestedPillar}</strong>
              </p>
              {selected.staffOverrideReason && (
                <p className="font-medium text-[#946208]">
                  Override logged: {selected.staffOverrideReason}
                </p>
              )}
              <div className="flex gap-2 pt-1">
                <select
                  value={overrideOwner}
                  onChange={(e) => setOverrideOwner(e.target.value)}
                  aria-label="Select override owner"
                  className="flex-1 rounded-lg border border-[#E2E8EE] bg-white px-2.5 py-1.5 text-xs text-[#111820]"
                >
                  <option value="Tanner Abbott">Tanner Abbott</option>
                  <option value="Austin Pence">Austin Pence</option>
                  <option value="Jarin Canar">Jarin Canar</option>
                </select>
                <button
                  type="button"
                  disabled={role === "viewer"}
                  onClick={() =>
                    overrideInquiryTriage(
                      selected.id,
                      overrideOwner,
                      `Reassigned by ${role} during CRM review`
                    )
                  }
                  className="rounded-full border border-[#E2E8EE] bg-white px-3.5 py-1.5 font-semibold text-[#111820] hover:bg-[#F7F9FB] cursor-pointer disabled:opacity-45"
                >
                  Log Override
                </button>
              </div>
            </div>

            <div className="space-y-2.5">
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
                rows={5}
                value={draftText}
                onChange={(e) => setDraftText(e.target.value)}
                className="w-full rounded-xl border border-[#E2E8EE] bg-[#F7F9FB] p-3 text-xs leading-relaxed text-[#111820] focus:bg-white"
              />
              <button
                type="button"
                disabled={role === "viewer"}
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
    </div>
  );
}
