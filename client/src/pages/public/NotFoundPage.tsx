import { Link } from "react-router-dom";
import { ArrowRight, Compass } from "lucide-react";

export function NotFoundPage() {
  return (
    <section className="bg-white py-24 sm:py-32">
      <div className="mx-auto max-w-2xl px-6 text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#E8F2FC] text-[#0D4F8B]">
          <Compass className="h-7 w-7" aria-hidden="true" />
        </div>
        <p className="mt-5 text-xs font-semibold uppercase tracking-[0.2em] text-[#0D4F8B]">
          404 · Page Not Found
        </p>
        <h1 className="mt-2.5 font-serif-display text-3xl font-bold tracking-tight text-[#0E2A47] sm:text-4xl">
          We couldn&apos;t find that page.
        </h1>
        <p className="mt-3 text-base leading-relaxed text-[#526273]">
          The link may have moved or been mistyped. Explore our verified Solomon Islands programs,
          impact map, or reach out to our team below.
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Link
            to="/"
            className="inline-flex min-h-[46px] items-center gap-2 rounded-full bg-[#0D4F8B] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#093B6A] transition-colors"
          >
            <span>Return Home</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
          <Link
            to="/work"
            className="inline-flex min-h-[46px] items-center rounded-full border border-[#E3E7EC] bg-white px-6 py-2.5 text-sm font-semibold text-[#0E2A47] hover:bg-[#F8F4E8] transition-colors"
          >
            Our Work
          </Link>
          <Link
            to="/impact-map"
            className="inline-flex min-h-[46px] items-center rounded-full border border-[#E3E7EC] bg-white px-6 py-2.5 text-sm font-semibold text-[#0E2A47] hover:bg-[#F8F4E8] transition-colors"
          >
            Impact Map
          </Link>
          <Link
            to="/contact"
            className="inline-flex min-h-[46px] items-center rounded-full border border-[#E3E7EC] bg-white px-6 py-2.5 text-sm font-semibold text-[#0E2A47] hover:bg-[#F8F4E8] transition-colors"
          >
            Contact Us
          </Link>
        </div>
      </div>
    </section>
  );
}
