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
  subtitle = "Consented, staff-reviewed field records."
}: VerifiedFieldReportsGridProps) {
  return (
    <div id="field-reports" className="scroll-mt-24 mx-auto max-w-7xl 2xl:max-w-[90rem] px-4 sm:px-6 lg:px-8 xl:px-12">
      <div className="max-w-2xl">
        <h2 className="text-3xl font-bold tracking-tight text-[#0E2A47] sm:text-4xl">
          {heading}
        </h2>
        <p className="mt-3 text-base text-[#526273]">{subtitle}</p>
      </div>

      {entries.length === 0 ? (
        <p className="srca-card mt-8 rounded-2xl p-6 text-sm text-[#526273]">
          No consented field reports match the selected pillar filter right now.
        </p>
      ) : (
        <div className="mt-10 grid gap-6 xl:gap-8 md:grid-cols-2 lg:grid-cols-3">
          {entries.map((story) => (
            <article
              key={story.id}
              className="srca-card srca-card-hover group flex flex-col justify-between overflow-hidden rounded-2xl border-t-4 border-t-[#136F4A]"
            >
              <div className="p-6">
                <div className="flex items-baseline justify-between gap-2">
                  <h3 className="text-base font-bold text-[#0E2A47]">
                    {story.consentPersonName ?? "Community Member"}
                  </h3>
                  <span className="text-xs text-[#526273]">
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
                <p className="mt-4 border-t border-[#E3E7EC] pt-3 text-[11px] font-medium text-[#526273] tabular-nums">
                  Verified report {story.id} · {story.date}
                </p>
              </div>

              {story.photoUrl && (
                <div className="overflow-hidden">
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
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
