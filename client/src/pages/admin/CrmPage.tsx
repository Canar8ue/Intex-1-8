import { useState } from "react";
import { usePrototype } from "../../context/PrototypeContext";
import { InquiryStatus } from "../../data/mockSrcaData";

const STATUSES: InquiryStatus[] = ["New", "Contacted", "In conversation", "Partner/Donor", "Closed"];

export function CrmPage() {
  const { inquiries, role, updateInquiryStatus, overrideInquiryTriage, approveAndSendDraft } =
    usePrototype();
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [selectedId, setSelectedId] = useState<string>(inquiries[0]?.id ?? "");
  const [draftText, setDraftText] = useState<string>(inquiries[0]?.draftReply ?? "");
  const [overrideOwner, setOverrideOwner] = useState<string>("Austin Pence");

  const filtered = inquiries.filter(
    (i) => statusFilter === "all" || i.status === statusFilter
  );
  const selected = inquiries.find((i) => i.id === selectedId) ?? filtered[0] ?? null;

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

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-lg border border-[#DCDFD9] bg-white p-5">
        <div>
          <h1 className="text-2xl font-bold text-[#141615]">Lite CRM &amp; AI Inquiry Triage</h1>
          <p className="text-sm text-[#4B5552]">
            DeepSeek classifies inquiries and drafts replies. Staff review and approve every reply.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-md border border-[#DCDFD9] bg-white px-3 py-2 text-sm"
            aria-label="Filter CRM by status"
          >
            <option value="all">All statuses</option>
            {STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>

          <button
            type="button"
            disabled={role !== "admin"}
            onClick={exportCsv}
            className="rounded-md border border-[#DCDFD9] bg-[#F7F7F5] px-3 py-2 text-sm font-medium text-[#141615] disabled:opacity-45 cursor-pointer"
          >
            {role === "admin" ? "Export CSV" : "Export CSV (Admin only)"}
          </button>
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.35fr_1fr]">
        <div className="overflow-x-auto rounded-lg border border-[#DCDFD9] bg-white">
          <table className="w-full text-left text-sm">
            <thead className="bg-[#F7F7F5] text-xs uppercase tracking-wider text-[#4B5552]">
              <tr>
                <th className="px-4 py-3">Contact</th>
                <th className="px-4 py-3">Type &amp; AI Triage</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">SLA</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#DCDFD9]">
              {filtered.map((item) => {
                const isOverdue = item.businessDaysOpen >= 5 && item.status === "New";
                return (
                  <tr
                    key={item.id}
                    onClick={() => selectInquiry(item.id)}
                    className={`cursor-pointer ${
                      selected?.id === item.id ? "bg-[#E8F2F1]/55" : "hover:bg-[#F7F7F5]"
                    }`}
                  >
                    <td className="px-4 py-3">
                      <p className="font-medium text-[#141615]">{item.name}</p>
                      <p className="text-xs text-[#4B5552]">{item.organizationAndRole ?? item.email}</p>
                    </td>
                    <td className="px-4 py-3 text-xs">
                      <p className="font-medium capitalize text-[#0E5A58]">
                        {item.aiSuggestedType} ({Math.round(item.aiConfidence * 100)}%)
                      </p>
                      <p className="text-[#4B5552]">Owner: {item.owner}</p>
                    </td>
                    <td className="px-4 py-3">
                      <select
                        value={item.status}
                        disabled={role === "viewer"}
                        onClick={(e) => e.stopPropagation()}
                        onChange={(e) =>
                          updateInquiryStatus(item.id, e.target.value as InquiryStatus)
                        }
                        className="rounded border border-[#DCDFD9] bg-white px-2 py-1 text-xs"
                      >
                        {STATUSES.map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="px-4 py-3 text-right text-xs tabular-nums">
                      {isOverdue ? (
                        <span className="rounded bg-[#FEF3F2] px-2 py-1 font-semibold text-[#B42318]">
                          {item.businessDaysOpen}d overdue
                        </span>
                      ) : (
                        <span className="text-[#4B5552]">{item.businessDaysOpen}d</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {selected && (
          <aside className="rounded-lg border border-[#DCDFD9] bg-white p-5 space-y-4">
            <div className="border-b border-[#DCDFD9] pb-3">
              <p className="text-xs text-[#4B5552] tabular-nums">
                {selected.id} · Submitted {selected.submittedAt}
              </p>
              <h2 className="mt-1 text-lg font-bold text-[#141615]">{selected.name}</h2>
              <p className="mt-2 text-sm text-[#4B5552]">{selected.message}</p>
            </div>

            <div className="rounded-md bg-[#F7F7F5] p-3 text-xs space-y-2">
              <p className="font-semibold text-[#141615]">AI Classification &amp; Override</p>
              <p className="text-[#4B5552]">
                Suggested owner: <strong>{selected.aiSuggestedOwner}</strong> · Pillar:{" "}
                <strong>{selected.aiSuggestedPillar}</strong>
              </p>
              {selected.staffOverrideReason && (
                <p className="text-[#9E5E16]">Override logged: {selected.staffOverrideReason}</p>
              )}
              <div className="flex gap-2">
                <select
                  value={overrideOwner}
                  onChange={(e) => setOverrideOwner(e.target.value)}
                  className="flex-1 rounded border border-[#DCDFD9] bg-white px-2 py-1"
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
                  className="rounded border border-[#DCDFD9] bg-white px-2.5 py-1 font-medium cursor-pointer disabled:opacity-45"
                >
                  Log Override
                </button>
              </div>
            </div>

            <div className="space-y-2">
              <label className="block text-xs font-semibold text-[#141615]">
                Human-in-the-Loop Draft Reply
              </label>
              <textarea
                rows={5}
                value={draftText}
                onChange={(e) => setDraftText(e.target.value)}
                className="w-full rounded-md border border-[#DCDFD9] p-2.5 text-xs leading-relaxed"
              />
              <button
                type="button"
                disabled={role === "viewer"}
                onClick={() => approveAndSendDraft(selected.id, draftText)}
                className="w-full rounded-md bg-[#0E5A58] px-4 py-2 text-xs font-medium text-white hover:bg-[#0A4341] disabled:opacity-45 cursor-pointer"
              >
                {selected.replySentByHuman ? "Reply Approved & Sent" : "Approve & Send Reply"}
              </button>
            </div>
          </aside>
        )}
      </div>
    </div>
  );
}
