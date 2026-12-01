import { FieldEntry, PILLAR_LABELS } from "../../data/mockSrcaData";

interface VerifiedFieldReportsGridProps {
  entries: FieldEntry[];
  heading?: string;
  subtitle?: string;
}

/**
 * Static, zero-carousel grid of consented, admin-approved field reports for deep inspection
 * on the Impact Map page. Eliminates carousel interaction loss while preserving full scannability.
 */
export function VerifiedFieldReportsGrid({
  entries,
  heading = "Verified Field Reports",
  subtitle = "Every name and photograph carries documented consent. Staff withdrawal removes an entry immediately."
}: VerifiedFieldReportsGridProps) {
  return (
    <div id="field-reports" className="scroll-mt-24 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
      <div className="max-w-2xl">
        <h2 className="text-3xl font-bold tracking-tight text-[#111820] sm:text-4xl">
          {heading}
        </h2>
        <p className="mt-3 text-base text-[#4E5D6C]">{subtitle}</p>
      </div>

      {entries.length === 0 ? (
        <p className="mt-8 rounded-2xl border border-[#E2E8EE] bg-white p-6 text-sm text-[#4E5D6C]">
          No consented field reports match the selected pillar filter right now.
        </p>
      ) : (
        <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {entries.map((story) => (
            <article
              key={story.id}
              className="flex flex-col justify-between overflow-hidden rounded-2xl border border-[#E2E8EE] bg-white"
            >
              <div className="p-6">
                <div className="flex items-baseline justify-between gap-2">
                  <h3 className="text-base font-bold text-[#111820]">
                    {story.consentPersonName ?? "Community Member"}
                  </h3>
                  <span className="text-xs text-[#4E5D6C]">
                    {story.siteName}, {story.province}
                  </span>
                </div>
                <p className="mt-1 text-xs font-semibold text-[#0F4477]">
                  {PILLAR_LABELS[story.pillar]} · {story.projectOrBusiness}
                </p>
                <p className="mt-3 text-sm leading-relaxed text-[#4E5D6C]">{story.note}</p>
                {story.isMinor && story.guardianName && (
                  <p className="mt-2 text-xs text-[#175C3E]">
                    Guardian consent: {story.guardianName}
                  </p>
                )}
                <p className="mt-4 border-t border-[#E2E8EE] pt-3 text-[11px] font-medium text-[#4E5D6C] tabular-nums">
                  Verified report {story.id} · {story.date}
                </p>
              </div>

              {story.photoUrl && (
                <img
                  src={story.photoUrl}
                  alt={story.photoAlt ?? story.projectOrBusiness}
                  width={800}
                  height={598}
                  loading="lazy"
                  decoding="async"
                  className="h-52 w-full object-cover object-center"
                />
              )}
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
