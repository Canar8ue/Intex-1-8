import { Link } from "react-router-dom";
import { Accessibility, CheckCircle2, Mail, Phone } from "lucide-react";
import { InteriorHero } from "../../components/public/InteriorHero";

const TOC_ITEMS = [
  { id: "conformance", label: "Conformance & Standards" },
  { id: "measures", label: "Accessibility Measures" },
  { id: "limitations", label: "Document Alternatives" },
  { id: "feedback", label: "Feedback & Accommodations" }
];

export function AccessibilityPage() {
  return (
    <div className="bg-white pb-24">
      <InteriorHero
        tone="navy"
        eyebrow="Solomon Rise & Care · ADA & WCAG 2.2 AA"
        title="Accessibility Statement"
        maxWidth="4xl"
        align="left"
        icon={<Accessibility className="h-7 w-7" />}
        summary="Effective November 2026 · Commitment to digital accessibility under the Americans with Disabilities Act (ADA) and WCAG 2.2 Level AA."
      />

      <div className="mx-auto max-w-4xl px-6 lg:px-8 pt-10 space-y-10">
        {/* Table of Contents */}
        <nav
          aria-label="Table of contents"
          className="rounded-xl border border-[#E3E7EC] bg-[#F8F4E8]/60 p-6 sm:p-7"
        >
          <h2 className="text-base font-bold text-[#0E2A47]">Table of Contents</h2>
          <ol className="mt-4 list-decimal list-inside space-y-2 text-sm text-[#526273]">
            {TOC_ITEMS.map((item) => (
              <li key={item.id}>
                <a
                  href={`#${item.id}`}
                  className="font-medium text-[#0D4F8B] hover:underline underline-offset-2"
                >
                  {item.label}
                </a>
              </li>
            ))}
          </ol>
        </nav>

        <div className="space-y-10 pt-2">
          <section
            id="conformance"
            className="scroll-mt-24 border-l-2 border-[#E3E7EC] pl-6 sm:pl-8 space-y-3 text-sm sm:text-base leading-relaxed text-[#526273]"
          >
            <h2 className="font-serif-display text-xl sm:text-2xl font-bold text-[#0E2A47]">
              WCAG 2.2 Level AA &amp; ADA Title III Alignment
            </h2>
            <p>
              Solomon Rise &amp; Care Association (SRCA) and our U.S. funding partner, Orchard
              Charities (501(c)(3), EIN 87-1167341), are committed to ensuring digital accessibility
              for people with disabilities. We actively design, test, and maintain this website to
              conform to the{" "}
              <strong className="font-semibold text-[#0E2A47]">
                Web Content Accessibility Guidelines (WCAG) 2.2 Level AA
              </strong>{" "}
              and U.S. ADA / Section 508 standards.
            </p>
          </section>

          <section
            id="measures"
            className="scroll-mt-24 border-l-2 border-[#E3E7EC] pl-6 sm:pl-8 space-y-4 text-sm sm:text-base leading-relaxed text-[#526273]"
          >
            <h2 className="font-serif-display text-xl sm:text-2xl font-bold text-[#0E2A47]">
              Accessibility Measures Implemented
            </h2>
            <ul className="space-y-2.5 text-sm">
              {[
                "Color contrast audited to >= 4.5:1 for normal text and >= 3:1 for UI controls and focus indicators on both light and dark surfaces.",
                "Full keyboard navigation across menus, forms, donation controls, interactive Solomon Islands map pins, and Escape-dismissible dialogs with focus restoration.",
                "Skip-to-main-content links on public, Field App, and Staff Admin layouts, semantic HTML5 landmarks, and screen-reader live route announcements.",
                "Touch and click target sizing (>= 44x44 px on primary controls and coarse-pointer slider thumbs) exceeding WCAG 2.2 SC 2.5.8.",
                'Explicit form labels, autocomplete tokens (WCAG 1.3.5), aria-invalid/aria-describedby error links, and role="alert" validation summaries.',
                "Automatic support for prefers-reduced-motion across animations and smooth scrolling, plus language tagging (English and Solomon Islands Pijin)."
              ].map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <CheckCircle2
                    className="mt-0.5 h-4 w-4 shrink-0 text-[#136F4A]"
                    aria-hidden="true"
                  />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </section>

          <section
            id="limitations"
            className="scroll-mt-24 border-l-2 border-[#E3E7EC] pl-6 sm:pl-8 space-y-3 text-sm sm:text-base leading-relaxed text-[#526273]"
          >
            <h2 className="font-serif-display text-xl sm:text-2xl font-bold text-[#0E2A47]">
              Known Limitations &amp; Accessible Document Alternatives
            </h2>
            <p>
              External third-party IRS Form 990-PF PDF scans hosted on ProPublica Nonprofit Explorer
              are maintained by third parties and may contain image-based tax schedules. To ensure
              equal access, we publish a complete, screen-reader-accessible HTML financial table and
              stacked mobile breakdown directly on our{" "}
              <Link to="/accountability" className="font-semibold text-[#0D4F8B] underline">
                Accountability page
              </Link>
              . Any governance PDF or filing is also available in plain-text or accessible HTML
              format upon request.
            </p>
          </section>

          <section
            id="feedback"
            className="scroll-mt-24 border-l-2 border-[#0D4F8B] pl-6 sm:pl-8 space-y-4 text-sm sm:text-base leading-relaxed text-[#526273]"
          >
            <h2 className="font-serif-display text-xl sm:text-2xl font-bold text-[#0E2A47]">
              Accessibility Feedback &amp; Accommodations
            </h2>
            <p>
              If you encounter any accessibility barrier on this site or need assistance submitting
              a donation, university proposal, or inquiry, please contact our Accessibility
              Coordinator. We respond to accessibility requests within{" "}
              <strong className="font-semibold text-[#0E2A47]">2 business days</strong>.
            </p>
            <div className="flex flex-wrap items-center gap-4 pt-1">
              <a
                href="mailto:contact@solomonriseandcare.com?subject=Website%20Accessibility%20Assistance"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#0D4F8B] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#093B6A] transition-colors"
              >
                <Mail className="h-4 w-4" aria-hidden="true" />
                <span>contact@solomonriseandcare.com</span>
              </a>
              <a
                href="tel:+18013611064"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[#0D4F8B] bg-white px-5 py-2.5 text-xs font-semibold text-[#0D4F8B] hover:bg-[#E8F2FC] transition-colors"
              >
                <Phone className="h-4 w-4" aria-hidden="true" />
                <span>U.S. Phone: (801) 361-1064</span>
              </a>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
