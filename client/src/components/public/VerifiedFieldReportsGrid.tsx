import { useEffect, useRef, useState } from "react";
import { X } from "lucide-react";
import { FieldEntry, PILLAR_LABELS } from "../../data/mockSrcaData";

interface VerifiedFieldReportsGridProps {
  entries: FieldEntry[];
  heading?: string;
  subtitle?: string;
}

/**
 * Interactive grid of consented, admin-approved field reports for deep inspection
 * on the Impact Map page. Clicking any card opens a native accessible detail modal.
 */
export function VerifiedFieldReportsGrid({
  entries,
  heading = "Verified Field Reports",
  subtitle = "Consented, staff-reviewed field records. Select a report for details."
}: VerifiedFieldReportsGridProps) {
  const [activeReport, setActiveReport] = useState<FieldEntry | null>(null);
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const lastTriggerRef = useRef<HTMLElement | null>(null);

  const closeReport = () => {
    const el = dialogRef.current;
    if (el && el.open && typeof el.close === "function") {
      el.close();
    }
    setActiveReport(null);
    const trigger = lastTriggerRef.current;
    lastTriggerRef.current = null;
    if (trigger && typeof trigger.focus === "function") {
      window.setTimeout(() => trigger.focus(), 0);
    }
  };

  useEffect(() => {
    const el = dialogRef.current;
    if (!activeReport || !el) return;
    if (typeof el.showModal === "function") {
      if (!el.open) el.showModal();
    } else {
      el.setAttribute("open", "");
    }
    const onKeyDown = (ev: KeyboardEvent) => {
      if (ev.key === "Escape") {
        ev.preventDefault();
        closeReport();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      if (el.open && typeof el.close === "function") {
        el.close();
      }
    };
  }, [activeReport]);

  return (
    <div id="field-reports" className="scroll-mt-24 mx-auto max-w-7xl 2xl:max-w-[90rem] px-4 sm:px-6 lg:px-8 xl:px-12">
      <div className="max-w-2xl">
        <h2 className="text-3xl font-bold tracking-tight text-[#0E2A47] sm:text-4xl">
          {heading}
        </h2>
        <p className="mt-2 text-base text-[#526273]">{subtitle}</p>
      </div>

      {entries.length === 0 ? (
        <p className="srca-card mt-8 rounded-2xl p-6 text-sm text-[#526273]">
          No consented field reports match the selected pillar filter right now.
        </p>
      ) : (
        <div className="mt-8 grid gap-6 xl:gap-8 md:grid-cols-2 lg:grid-cols-3">
          {entries.map((story) => (
            <button
              key={story.id}
              type="button"
              onClick={(e) => {
                lastTriggerRef.current = e.currentTarget;
                setActiveReport(story);
              }}
              aria-label={`View details for ${story.consentPersonName ?? story.projectOrBusiness} (${story.id})`}
              className="srca-card srca-card-hover group flex flex-col justify-between overflow-hidden rounded-2xl border-t-4 border-t-[#136F4A] text-left cursor-pointer"
            >
              <div className="w-full p-6">
                <div className="flex items-baseline justify-between gap-2">
                  <h3 className="text-base font-bold text-[#0E2A47] group-hover:text-[#0D4F8B] transition-colors">
                    {story.consentPersonName ?? "Community Member"}
                  </h3>
                  <span className="shrink-0 text-xs text-[#526273]">
                    {story.siteName}, {story.province}
                  </span>
                </div>
                <p className="mt-1 text-xs font-semibold text-[#0D4F8B]">
                  {PILLAR_LABELS[story.pillar]} · {story.projectOrBusiness}
                </p>
                <p className="mt-3 text-sm leading-relaxed text-[#526273]">{story.note}</p>
                {story.isMinor && story.guardianName && (
                  <p className="mt-2 text-xs text-[#136F4A]">
                    Guardian consent: {story.guardianName}
                  </p>
                )}
                <p className="mt-4 flex items-center justify-between gap-2 border-t border-[#E3E7EC] pt-3 text-[11px] font-medium text-[#526273] tabular-nums">
                  <span className="whitespace-nowrap">
                    Verified report {story.id} · {story.date}
                  </span>
                  <span className="font-bold text-[#0D4F8B]">Details</span>
                </p>
              </div>

              {story.photoUrl && (
                <div className="w-full overflow-hidden">
                  <img
                    src={story.photoUrl}
                    alt={story.photoAlt ?? story.projectOrBusiness}
                    width={800}
                    height={598}
                    loading="lazy"
                    decoding="async"
                    className="aspect-[16/10] w-full object-cover object-center transition-transform duration-500 group-hover:scale-[1.03]"
                  />
                </div>
              )}
            </button>
          ))}
        </div>
      )}

      {activeReport && (
        <dialog
          ref={dialogRef}
          aria-labelledby="field-report-dialog-title"
          onCancel={(e) => {
            e.preventDefault();
            closeReport();
          }}
          onClick={(e) => {
            if (e.target === dialogRef.current) {
              closeReport();
            }
          }}
          className="fixed inset-0 m-auto max-h-[90vh] w-[calc(100%-2rem)] max-w-2xl overflow-y-auto rounded-2xl border border-[#E3E7EC] bg-white p-0 shadow-xl backdrop:bg-[#0A2540]/60"
        >
          {activeReport.photoUrl && (
            <img
              src={activeReport.photoUrl}
              alt={activeReport.photoAlt ?? activeReport.projectOrBusiness}
              width={800}
              height={598}
              className="aspect-[16/10] w-full object-cover"
            />
          )}
          <div className="p-6 space-y-4">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[#136F4A]">
                  {PILLAR_LABELS[activeReport.pillar]} · {activeReport.siteName}, {activeReport.province}
                </p>
                <h3 id="field-report-dialog-title" className="mt-1 text-xl font-extrabold text-[#0E2A47]">
                  {activeReport.projectOrBusiness}
                </h3>
              </div>
              <button
                type="button"
                aria-label="Close report details"
                onClick={closeReport}
                className="inline-flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-full text-[#526273] hover:bg-[#F2F5F8] cursor-pointer"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <p className="text-sm leading-relaxed text-[#384B5E]">{activeReport.note}</p>

            <dl className="grid grid-cols-2 gap-3 rounded-xl border border-[#E3E7EC] bg-[#F8FAFC] p-4 text-xs sm:grid-cols-3">
              <div>
                <dt className="text-[#526273]">Report ID</dt>
                <dd className="mt-0.5 font-bold text-[#0E2A47] tabular-nums whitespace-nowrap">
                  {activeReport.id}
                </dd>
              </div>
              <div>
                <dt className="text-[#526273]">Date</dt>
                <dd className="mt-0.5 font-bold text-[#0E2A47]">{activeReport.date}</dd>
              </div>
              <div>
                <dt className="text-[#526273]">People served</dt>
                <dd className="mt-0.5 font-bold text-[#0D4F8B] tabular-nums">
                  {activeReport.peopleServed > 0 ? activeReport.peopleServed.toLocaleString() : "Pilot scoping"}
                </dd>
              </div>
              <div className="col-span-2 sm:col-span-3 border-t border-[#E3E7EC] pt-2.5 text-[#526273]">
                <strong className="text-[#0E2A47]">Consent &amp; Review:</strong>{" "}
                {activeReport.isMinor && activeReport.guardianName
                  ? `Guardian consent on file (${activeReport.guardianName}).`
                  : `Consented publication (${activeReport.consentPersonName ?? activeReport.recordedBy}).`}{" "}
                Admin-verified{activeReport.approvedBy ? ` by ${activeReport.approvedBy}` : ""}.
              </div>
            </dl>
          </div>
        </dialog>
      )}
    </div>
  );
}
