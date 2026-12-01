import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { FieldEntry, PILLAR_LABELS } from "../../data/mockSrcaData";

interface StoriesCarouselProps {
  entries: FieldEntry[];
  heading?: string;
  subtitle?: string;
}

export function StoriesCarousel({
  entries,
  heading = "Stories from the Field",
  subtitle = "Every name and photograph carries documented consent. Staff withdrawal removes an entry immediately."
}: StoriesCarouselProps) {
  const [startIndex, setStartIndex] = useState(0);

  if (entries.length === 0) {
    return null;
  }

  const visibleCount = Math.min(3, entries.length);
  const maxStart = Math.max(0, entries.length - visibleCount);
  const safeStart = Math.min(startIndex, maxStart);

  const visibleEntries = entries.slice(safeStart, safeStart + visibleCount);
  const totalPages = maxStart + 1;

  const prev = () => setStartIndex((s) => (s <= 0 ? maxStart : s - 1));
  const next = () => setStartIndex((s) => (s >= maxStart ? 0 : s + 1));

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
      <div className="max-w-2xl">
        <h2 className="text-3xl font-bold tracking-tight text-[#111820] sm:text-4xl">
          {heading}
        </h2>
        <p className="mt-3 text-base text-[#4E5D6C]">{subtitle}</p>
      </div>

      <div className="relative mt-10">
        {entries.length > visibleCount && (
          <button
            type="button"
            onClick={prev}
            aria-label="Previous stories"
            className="hidden lg:flex absolute -left-5 top-1/2 -translate-y-1/2 z-10 h-10 w-10 items-center justify-center rounded-full border border-[#E2E8EE] bg-white text-[#111820] shadow-xs hover:bg-[#F7F9FB] cursor-pointer"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
        )}

        <div className="grid gap-6 md:grid-cols-3">
          {visibleEntries.map((story) => (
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
              </div>

              {story.photoUrl && (
                <img
                  src={story.photoUrl}
                  alt={story.photoAlt ?? story.projectOrBusiness}
                  className="h-52 w-full object-cover object-center"
                />
              )}
            </article>
          ))}
        </div>

        {entries.length > visibleCount && (
          <button
            type="button"
            onClick={next}
            aria-label="Next stories"
            className="hidden lg:flex absolute -right-5 top-1/2 -translate-y-1/2 z-10 h-10 w-10 items-center justify-center rounded-full border border-[#E2E8EE] bg-white text-[#111820] shadow-xs hover:bg-[#F7F9FB] cursor-pointer"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        )}
      </div>

      {totalPages > 1 && (
        <div className="mt-7 flex items-center justify-center gap-2">
          <button
            type="button"
            onClick={prev}
            aria-label="Previous story set"
            className="lg:hidden rounded-full border border-[#E2E8EE] bg-white p-1.5 text-[#111820] cursor-pointer"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          {Array.from({ length: totalPages }).map((_, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => setStartIndex(idx)}
              aria-label={`Show story set ${idx + 1}`}
              className={`h-2 rounded-full transition-all cursor-pointer ${
                safeStart === idx ? "w-6 bg-[#0F4477]" : "w-2 bg-[#CBD5E1]"
              }`}
            />
          ))}
          <button
            type="button"
            onClick={next}
            aria-label="Next story set"
            className="lg:hidden rounded-full border border-[#E2E8EE] bg-white p-1.5 text-[#111820] cursor-pointer"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      )}
    </div>
  );
}
