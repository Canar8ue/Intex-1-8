import { CSSProperties, FormEvent, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowDown, CheckCircle2, FileText, Mail } from "lucide-react";
import { ShareMessageBand } from "../../components/public/ShareMessageBand";
import { InteriorHero } from "../../components/public/InteriorHero";
import { usePrototype } from "../../context/PrototypeContext";
import {
  amountToGivingRange,
  DONATE_TRACKS,
  DonateFocusId,
  NON_LIQUID_ASSET_TYPES
} from "../../data/donateOptionsData";
import { ORCHARD_CHARITIES_990PF } from "../../data/solomonStatsData";

const LATEST_FILING = ORCHARD_CHARITIES_990PF.filings[0];
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const MAJOR_GIFT_CONTACTS = [
  {
    name: "Corey & Janis Lindley",
    role: "Orchard Charities · Major & Asset Gifts",
    email: "partnerships@solomonriseandcare.com",
    photo: "/images/team-corey-janis.webp",
    initials: "CJ"
  },
  {
    name: "Devin Lindley",
    role: "Financial & Tax Documentation Strategy",
    email: "contact@solomonriseandcare.com",
    initials: "DL"
  }
];

export function DonatePage() {
  const { submitInquiry } = usePrototype();

  const [selectedFocus, setSelectedFocus] = useState<DonateFocusId>("mix");
  const [stepByFocus, setStepByFocus] = useState<Record<DonateFocusId, number>>({
    "mix": 1,
    "education": 1,
    "basic-human-needs": 1,
    "job-creation": 1
  });
  const [frequency, setFrequency] = useState<"once" | "monthly">("once");

  // Quick slider pledge state
  const [pledgeOpen, setPledgeOpen] = useState(false);
  const [donorName, setDonorName] = useState("");
  const [donorEmail, setDonorEmail] = useState("");
  const [donorCountry, setDonorCountry] = useState("United States");
  const [donorNote, setDonorNote] = useState("");
  const [donorConsent, setDonorConsent] = useState(false);
  const [pledgeError, setPledgeError] = useState<string | null>(null);
  const [pledgeSubmittedId, setPledgeSubmittedId] = useState<string | null>(null);
  const [pledgeSubmitting, setPledgeSubmitting] = useState(false);

  // Large & non-liquid asset gift inquiry state
  const [assetType, setAssetType] = useState<string>(NON_LIQUID_ASSET_TYPES[1]);
  const [estimatedValue, setEstimatedValue] = useState("");
  const [assetDonorName, setAssetDonorName] = useState("");
  const [assetDonorEmail, setAssetDonorEmail] = useState("");
  const [assetDonorPhone, setAssetDonorPhone] = useState("");
  const [assetCountry, setAssetCountry] = useState("United States");
  const [assetDescription, setAssetDescription] = useState("");
  const [assetConsent, setAssetConsent] = useState(false);
  const [assetError, setAssetError] = useState<string | null>(null);
  const [assetSubmittedId, setAssetSubmittedId] = useState<string | null>(null);
  const [assetSubmitting, setAssetSubmitting] = useState(false);

  const activeTrack =
    DONATE_TRACKS.find((track) => track.id === selectedFocus) ?? DONATE_TRACKS[0];
  const activeStepIndex = stepByFocus[activeTrack.id] ?? 1;
  const activeStep = activeTrack.steps[activeStepIndex] ?? activeTrack.steps[1];
  const sliderPct =
    activeTrack.steps.length > 1
      ? Math.round((activeStepIndex / (activeTrack.steps.length - 1)) * 100)
      : 0;

  const setActiveStepIndex = (index: number) => {
    setStepByFocus((prev) => ({
      ...prev,
      [activeTrack.id]: index
    }));
    setPledgeSubmittedId(null);
  };

  const handleSelectFocus = (focusId: DonateFocusId) => {
    setSelectedFocus(focusId);
    setPledgeSubmittedId(null);
  };

  const handlePledgeSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!donorName.trim() || !EMAIL_REGEX.test(donorEmail.trim())) {
      setPledgeError("Please enter your name and a valid email address so we can send giving instructions and your receipt.");
      return;
    }
    if (!donorConsent) {
      setPledgeError("Please check the consent box so our team can follow up with your receipt.");
      return;
    }

    setPledgeError(null);
    setPledgeSubmitting(true);

    const frequencyLabel = frequency === "monthly" ? "Monthly" : "One-time";
    const annualizedAmount =
      frequency === "monthly" ? activeStep.amountUsd * 12 : activeStep.amountUsd;
    const composedMessage = [
      `${frequencyLabel} donation pledge of $${activeStep.amountUsd.toLocaleString()} toward ${activeTrack.label}.`,
      `Selected impact: ${activeStep.impactTitle}.`,
      donorNote.trim() ? `Donor note: ${donorNote.trim()}` : ""
    ]
      .filter(Boolean)
      .join(" ");

    const payload = {
      inquiryType: "donor" as const,
      name: donorName.trim(),
      email: donorEmail.trim(),
      countryOrState: donorCountry.trim() || "United States",
      pillarsOfInterest: activeTrack.pillars,
      supportTypes: ["funding"],
      givingRange: amountToGivingRange(annualizedAmount),
      message: composedMessage,
      newsletterOptIn: false,
      consentToContact: true,
      sourcePage: "/donate"
    };

    const resetPledgeFields = () => {
      setDonorName("");
      setDonorEmail("");
      setDonorNote("");
      setDonorConsent(false);
    };

    const created = submitInquiry(payload);
    try {
      const resp = await fetch("/api/contact", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      if (resp.ok) {
        const data = (await resp.json()) as { id?: string };
        setPledgeSubmittedId(data.id ?? created.id);
        resetPledgeFields();
        setPledgeSubmitting(false);
        return;
      }
      const errData = (await resp.json().catch(() => ({}))) as { error?: string };
      setPledgeError(errData.error || "Could not submit donation inquiry.");
      setPledgeSubmitting(false);
      return;
    } catch {
      // Fallback to local prototype state when backend is unavailable (e.g. unit tests)
    }

    setPledgeSubmittedId(created.id);
    resetPledgeFields();
    setPledgeSubmitting(false);
  };

  const handleAssetSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!assetDonorName.trim() || !EMAIL_REGEX.test(assetDonorEmail.trim()) || !assetDescription.trim()) {
      setAssetError("Please provide your name, a valid email, and a short description of the asset or gift.");
      return;
    }
    if (!assetConsent) {
      setAssetError("Please confirm consent so Corey, Janis, or Devin can reply with tax and transfer instructions.");
      return;
    }

    setAssetError(null);
    setAssetSubmitting(true);

    const composedMessage = [
      `Large or non-liquid asset gift inquiry (${assetType}).`,
      estimatedValue.trim() ? `Estimated value: ${estimatedValue.trim()}.` : "",
      `Details: ${assetDescription.trim()}`
    ]
      .filter(Boolean)
      .join(" ");

    const payload = {
      inquiryType: "funder" as const,
      name: assetDonorName.trim(),
      email: assetDonorEmail.trim(),
      phone: assetDonorPhone.trim() || undefined,
      countryOrState: assetCountry.trim() || "United States",
      pillarsOfInterest: ["education", "basic-human-needs", "job-creation"] as (
        | "education"
        | "basic-human-needs"
        | "job-creation"
      )[],
      supportTypes: ["in-kind", "funding"],
      givingRange: estimatedValue.trim() || "$25,000 - $100,000",
      message: composedMessage,
      newsletterOptIn: false,
      consentToContact: true,
      sourcePage: "/donate#large-and-asset-gifts"
    };

    const resetAssetFields = () => {
      setEstimatedValue("");
      setAssetDonorName("");
      setAssetDonorEmail("");
      setAssetDonorPhone("");
      setAssetDescription("");
      setAssetConsent(false);
    };

    const created = submitInquiry(payload);
    try {
      const resp = await fetch("/api/contact", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      if (resp.ok) {
        const data = (await resp.json()) as { id?: string };
        setAssetSubmittedId(data.id ?? created.id);
        resetAssetFields();
        setAssetSubmitting(false);
        return;
      }
      const errData = (await resp.json().catch(() => ({}))) as { error?: string };
      setAssetError(errData.error || "Could not submit asset gift inquiry.");
      setAssetSubmitting(false);
      return;
    } catch {
      // Fallback to local prototype state when backend is unavailable (e.g. unit tests)
    }

    setAssetSubmittedId(created.id);
    resetAssetFields();
    setAssetSubmitting(false);
  };

  return (
    <div className="bg-[#F8F4E8] pb-20">
      <InteriorHero
        tone="emerald"
        eyebrow="Support SRCA"
        title="Give to Solomon Rise & Care"
        summary={
          <>
            <span>
              Slide to any amount to see what your gift provides in the Solomon Islands, or pick a
              specific focus area below.
            </span>
            <span className="block mt-2.5 text-xs text-white/85">
              Tax-deductible U.S. gifts processed via{" "}
              <strong className="font-semibold text-white">{ORCHARD_CHARITIES_990PF.name}</strong>{" "}
              (501(c)(3), EIN {ORCHARD_CHARITIES_990PF.ein}) ·{" "}
              <strong className="font-semibold text-[#F5C423]">{LATEST_FILING.directGrantPct}%</strong>{" "}
              direct grants in {LATEST_FILING.taxYear}.{" "}
              <Link to="/accountability" className="font-semibold text-[#F5C423] underline underline-offset-2 hover:text-white">
                View 990-PF filings
              </Link>
            </span>
          </>
        }
        photoSrc="/images/pillar-education.webp?v=8"
        photoAlt="Solomon Islands school students supported by SRCA"
      />
      <div className="mx-auto max-w-7xl 2xl:max-w-[90rem] px-4 py-12 sm:px-6 lg:px-8 xl:px-12 space-y-12">

        {/* Interactive 4-Focus Impact Slider Card */}
        <section
          aria-label="Interactive donation slider"
          className="srca-card rounded-2xl p-6 sm:p-8 lg:p-10"
        >
          {/* Optional Focus Selector (defaults to Where Needed Most) */}
          <div className="flex flex-col gap-3 border-b border-[#E2E8EE] pb-6">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <p className="text-sm font-semibold text-[#111820]">
                Choose where your gift goes{" "}
                <span className="font-normal text-[#4E5D6C]">(optional)</span>
              </p>
              <p className="text-xs text-[#4E5D6C]">
                Leave on <strong className="font-medium text-[#111820]">Where Needed Most</strong>{" "}
                for a balanced mix.
              </p>
            </div>

            <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
              {DONATE_TRACKS.map((track) => {
                const isSelected = track.id === activeTrack.id;
                return (
                  <button
                    key={track.id}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => handleSelectFocus(track.id)}
                    className={`rounded-xl border px-4 py-3 text-left text-sm font-medium transition-colors cursor-pointer ${
                      isSelected
                        ? "border-[#0F4477] bg-[#0F4477] text-white"
                        : "border-[#E2E8EE] bg-[#F7F9FB] text-[#111820] hover:border-[#B9CDE1] hover:bg-[#EBF2F9]"
                    }`}
                  >
                    {track.label}
                  </button>
                );
              })}
            </div>
            <p className="text-xs text-[#4E5D6C]">{activeTrack.tagline}</p>
          </div>

          {/* Amount Display + Frequency Toggle */}
          <div className="mt-7 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <label htmlFor="donate-impact-slider" className="text-xs font-semibold uppercase tracking-[0.12em] text-[#4E5D6C]">
                Selected gift amount
              </label>
              <div className="mt-1 flex items-baseline gap-2">
                <span className="text-4xl font-bold font-serif-display tabular-nums text-[#0F4477] sm:text-5xl">
                  ${activeStep.amountUsd.toLocaleString()}
                </span>
                {frequency === "monthly" && (
                  <span className="text-sm font-medium text-[#4E5D6C]">per month</span>
                )}
              </div>
            </div>

            <div
              className="inline-flex rounded-full border border-[#E2E8EE] bg-[#F7F9FB] p-1 self-start sm:self-auto"
              role="group"
              aria-label="Donation frequency"
            >
              <button
                type="button"
                aria-pressed={frequency === "once"}
                onClick={() => {
                  setFrequency("once");
                  setPledgeSubmittedId(null);
                }}
                className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                  frequency === "once"
                    ? "bg-[#0F4477] text-white"
                    : "text-[#4E5D6C] hover:text-[#111820]"
                }`}
              >
                One-time
              </button>
              <button
                type="button"
                aria-pressed={frequency === "monthly"}
                onClick={() => {
                  setFrequency("monthly");
                  setPledgeSubmittedId(null);
                }}
                className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                  frequency === "monthly"
                    ? "bg-[#0F4477] text-white"
                    : "text-[#4E5D6C] hover:text-[#111820]"
                }`}
              >
                Monthly
              </button>
            </div>
          </div>

          {/* Stepped Range Slider + Clickable Stops */}
          <div className="mt-6">
            <input
              id="donate-impact-slider"
              type="range"
              min={0}
              max={activeTrack.steps.length - 1}
              step={1}
              value={activeStepIndex}
              onChange={(e) => setActiveStepIndex(Number(e.target.value))}
              aria-valuetext={`$${activeStep.amountUsd.toLocaleString()}${frequency === "monthly" ? " per month" : ""} — ${activeStep.impactTitle}`}
              style={{ "--slider-pct": `${sliderPct}%` } as CSSProperties}
              className="donate-slider"
            />

            <div className="mt-3 grid grid-cols-4 gap-1.5 sm:grid-cols-8">
              {activeTrack.steps.map((step, idx) => {
                const isCurrent = idx === activeStepIndex;
                return (
                  <button
                    key={step.amountUsd}
                    type="button"
                    aria-pressed={isCurrent}
                    onClick={() => setActiveStepIndex(idx)}
                    className={`rounded-lg py-1.5 text-center text-xs font-semibold tabular-nums transition-colors cursor-pointer ${
                      isCurrent
                        ? "bg-[#EBF2F9] text-[#0F4477] ring-1 ring-[#0F4477]"
                        : "text-[#4E5D6C] hover:bg-[#F7F9FB] hover:text-[#111820]"
                    }`}
                  >
                    {step.shortLabel}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Live Impact Preview */}
          <div
            aria-live="polite"
            className="mt-7 flex flex-col gap-5 rounded-2xl border border-[#D2E0EE] bg-[#F7F9FB] p-5 sm:flex-row sm:items-center"
          >
            <img
              src={activeTrack.image}
              alt={activeTrack.imageAlt}
              width={320}
              height={240}
              className="aspect-[4/3] w-full shrink-0 rounded-xl object-cover sm:w-44"
            />
            <div className="min-w-0 flex-1 space-y-1.5">
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#175C3E]">
                What ${activeStep.amountUsd.toLocaleString()}
                {frequency === "monthly" ? " per month" : ""} provides ({activeTrack.label})
              </p>
              <h2 className="text-xl font-bold text-[#111820] sm:text-2xl">
                {activeStep.impactTitle}
              </h2>
              <p className="text-sm leading-relaxed text-[#4E5D6C]">{activeStep.impactDetail}</p>
              <p className="pt-1 text-[11px] text-[#4E5D6C]">
                Illustrative field equivalents grounded in verified Honiara MEHRD school fee caps
                and SR&amp;C pilot budgets.
              </p>
            </div>
          </div>

          {/* Primary Donate CTA & Inline Pledge Confirmation */}
          <div className="mt-7 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                aria-expanded={pledgeOpen}
                onClick={() => {
                  setPledgeOpen((open) => !open);
                  setPledgeError(null);
                }}
                className="rounded-full bg-[#0F4477] px-8 py-3.5 text-sm font-semibold text-white hover:bg-[#0B335A] transition-colors cursor-pointer"
              >
                {pledgeOpen
                  ? "Hide gift form"
                  : `Donate $${activeStep.amountUsd.toLocaleString()}${frequency === "monthly" ? " per month" : ""}`}
              </button>
              <Link
                to="/contact?type=donor&source=/donate"
                className="text-xs font-medium text-[#0F4477] hover:underline"
              >
                Custom donor inquiry
              </Link>
            </div>

            <a
              href="#large-and-asset-gifts"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#0F4477] hover:underline"
            >
              <span>Giving $5,000+ or donating art, gold, silver, or other assets?</span>
              <ArrowDown className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            </a>
          </div>

          {pledgeOpen && (
            <form
              onSubmit={handlePledgeSubmit}
              noValidate
              className="mt-6 rounded-2xl border border-[#D2E0EE] bg-[#F7F9FB] p-5 sm:p-6 space-y-4"
            >
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h3 className="text-lg font-bold text-[#111820]">
                  Complete your ${activeStep.amountUsd.toLocaleString()}{" "}
                  {frequency === "monthly" ? "monthly " : ""}gift inquiry
                </h3>
                <span className="text-xs text-[#4E5D6C]">
                  Focus: {activeTrack.label}
                </span>
              </div>

              {pledgeSubmittedId && (
                <div
                  role="status"
                  className="flex items-start gap-2.5 rounded-xl border border-[#175C3E] bg-[#E8F4EE] p-4 text-sm text-[#111820]"
                >
                  <CheckCircle2 className="h-5 w-5 shrink-0 text-[#175C3E] mt-0.5" aria-hidden="true" />
                  <div>
                    <p className="font-semibold">
                      Thank you — gift reference {pledgeSubmittedId} recorded.
                    </p>
                    <p className="mt-1 text-xs text-[#4E5D6C]">
                      Our U.S. team at Orchard Charities (501(c)(3), EIN{" "}
                      {ORCHARD_CHARITIES_990PF.ein}) will email payment instructions and your
                      tax-deductible receipt directly.
                    </p>
                  </div>
                </div>
              )}

              {pledgeError && (
                <div
                  role="alert"
                  className="rounded-xl border border-[#B42318] bg-[#FEF3F2] p-3.5 text-sm text-[#B42318]"
                >
                  {pledgeError}
                </div>
              )}

              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block text-sm">
                  <span className="font-medium text-[#111820]">Full name *</span>
                  <input
                    type="text"
                    value={donorName}
                    onChange={(e) => setDonorName(e.target.value)}
                    placeholder="Your name"
                    required
                    className="mt-1.5 w-full rounded-lg border border-[#E2E8EE] bg-white px-3.5 py-2.5 text-sm"
                  />
                </label>

                <label className="block text-sm">
                  <span className="font-medium text-[#111820]">Email for tax receipt *</span>
                  <input
                    type="email"
                    value={donorEmail}
                    onChange={(e) => setDonorEmail(e.target.value)}
                    placeholder="you@example.com"
                    required
                    className="mt-1.5 w-full rounded-lg border border-[#E2E8EE] bg-white px-3.5 py-2.5 text-sm"
                  />
                </label>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block text-sm">
                  <span className="font-medium text-[#111820]">Country or state</span>
                  <input
                    type="text"
                    value={donorCountry}
                    onChange={(e) => setDonorCountry(e.target.value)}
                    placeholder="United States"
                    className="mt-1.5 w-full rounded-lg border border-[#E2E8EE] bg-white px-3.5 py-2.5 text-sm"
                  />
                </label>

                <label className="block text-sm">
                  <span className="font-medium text-[#111820]">Optional note</span>
                  <input
                    type="text"
                    value={donorNote}
                    onChange={(e) => setDonorNote(e.target.value)}
                    placeholder="Optional dedication or question"
                    className="mt-1.5 w-full rounded-lg border border-[#E2E8EE] bg-white px-3.5 py-2.5 text-sm"
                  />
                </label>
              </div>

              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <label className="flex items-start gap-2.5 text-sm">
                  <input
                    type="checkbox"
                    checked={donorConsent}
                    onChange={(e) => setDonorConsent(e.target.checked)}
                    required
                    className="mt-1 accent-[#0F4477]"
                  />
                  <span className="text-xs text-[#111820]">
                    I consent to SRCA storing this request to send giving details and my tax
                    receipt. *
                  </span>
                </label>

                <button
                  type="submit"
                  disabled={pledgeSubmitting}
                  className="shrink-0 rounded-full bg-[#175C3E] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#11462F] disabled:opacity-60 transition-colors cursor-pointer"
                >
                  {pledgeSubmitting ? "Sending..." : "Confirm & get receipt details"}
                </button>
              </div>
            </form>
          )}
        </section>

        {/* Zero-Cost Advocacy: Share Instead */}
        <ShareMessageBand
          variant="card"
          eyebrow="No Budget Needed"
          heading="No money to donate? Share instead."
          lead="Sharing still helps the cause."
          body="Send SRCA's link to a friend, family member, or community group so more people can discover the work in the Solomon Islands."
        />

        {/* Large Donations & Non-Liquid Assets */}
        <section
          id="large-and-asset-gifts"
          className="scroll-mt-24 rounded-2xl border border-[#F2DA8E] bg-[#FFF8E6] p-6 sm:p-8 lg:p-10"
        >
          <div className="grid gap-10 lg:grid-cols-[1.05fr_0.95fr] items-start">
            <div className="space-y-6">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#946208]">
                  Major &amp; Non-Cash Giving
                </p>
                <h2 className="mt-2 text-2xl font-bold tracking-tight text-[#111820] sm:text-3xl">
                  Large Donations &amp; Non-Liquid Assets
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-[#4E5D6C]">
                  <strong className="font-semibold text-[#111820]">
                    Anything helps — cash isn&apos;t the only way to give.
                  </strong>{" "}
                  We accept major wire gifts alongside non-liquid assets including{" "}
                  <strong className="font-medium text-[#111820]">
                    fine art and paintings, gold, silver and precious metals, appreciated stocks,
                    donor-advised funds (DAFs), real estate, and equipment
                  </strong>
                  .
                </p>
              </div>

              {/* Tax Deduction Documents Callout */}
              <div className="rounded-2xl border border-[#D2E0EE] bg-white p-5 space-y-3">
                <div className="flex items-center gap-2 text-sm font-bold text-[#111820]">
                  <FileText className="h-4 w-4 text-[#0F4477]" aria-hidden="true" />
                  <span>Tax Deduction Documents &amp; 501(c)(3) Paperwork</span>
                </div>
                <p className="text-xs leading-relaxed text-[#4E5D6C]">
                  All U.S. tax-deductible asset gifts are coordinated through{" "}
                  <strong className="font-semibold text-[#111820]">
                    {ORCHARD_CHARITIES_990PF.name}
                  </strong>{" "}
                  (501(c)(3), EIN {ORCHARD_CHARITIES_990PF.ein}, {ORCHARD_CHARITIES_990PF.cityState})
                  so you get the right paperwork from day one:
                </p>
                <ul className="space-y-1.5 text-xs text-[#111820] list-disc pl-4">
                  <li>
                    Written 501(c)(3) gift acknowledgment letter for your annual tax filing
                  </li>
                  <li>
                    <strong>IRS Form 8283</strong> charity sign-off for non-cash gifts over $500 and
                    qualified-appraisal assets over $5,000 (paintings, gold, silver, property)
                  </li>
                  <li>
                    Direct coordination with your CPA, wealth advisor, broker, or independent
                    appraiser
                  </li>
                </ul>
                <p className="text-[11px] text-[#4E5D6C]">
                  Please consult your tax advisor regarding fair-market valuation and personal
                  deductibility limits.
                </p>
              </div>

              {/* Direct People to Talk To */}
              <div className="space-y-2.5">
                <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#4E5D6C]">
                  Talk directly with our stewardship team
                </p>
                <div className="grid gap-3 sm:grid-cols-2">
                  {MAJOR_GIFT_CONTACTS.map((person) => (
                    <div
                      key={person.email}
                      className="flex items-center gap-3 rounded-xl border border-[#E2E8EE] bg-white p-3.5"
                    >
                      {person.photo ? (
                        <img
                          src={person.photo}
                          alt={person.name}
                          width={96}
                          height={96}
                          loading="lazy"
                          decoding="async"
                          className="h-11 w-11 shrink-0 rounded-full object-cover border border-[#E2E8EE]"
                        />
                      ) : (
                        <div
                          aria-hidden="true"
                          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#E2E8EE] bg-[#E8F0F8] text-xs font-bold text-[#0F4477]"
                        >
                          {person.initials}
                        </div>
                      )}
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-bold text-[#111820] truncate">{person.name}</p>
                        <p className="text-[11px] text-[#4E5D6C] truncate">{person.role}</p>
                        <a
                          href={`mailto:${person.email}?subject=${encodeURIComponent(
                            "Major or Non-Liquid Asset Gift Inquiry"
                          )}`}
                          className="mt-0.5 inline-flex items-start gap-1 text-[11px] leading-tight font-medium text-[#0F4477] hover:underline break-all"
                        >
                          <Mail className="mt-0.5 h-3 w-3 shrink-0" aria-hidden="true" />
                          <span>{person.email}</span>
                        </a>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Direct Major / Non-Cash Asset Form */}
            <form
              onSubmit={handleAssetSubmit}
              noValidate
              className="rounded-2xl border border-[#E2E8EE] bg-white p-6 space-y-4"
            >
              <div>
                <h3 className="text-lg font-bold text-[#111820]">
                  Connect with us about an asset or major gift
                </h3>
                <p className="mt-1 text-xs text-[#4E5D6C]">
                  Routes directly to Corey, Janis, and Devin so we can arrange transfer and tax
                  documents quickly.
                </p>
              </div>

              {assetSubmittedId && (
                <div
                  role="status"
                  className="flex items-start gap-2.5 rounded-xl border border-[#175C3E] bg-[#E8F4EE] p-4 text-sm text-[#111820]"
                >
                  <CheckCircle2 className="h-5 w-5 shrink-0 text-[#175C3E] mt-0.5" aria-hidden="true" />
                  <div>
                    <p className="font-semibold">
                      Asset inquiry {assetSubmittedId} sent to our partnerships desk.
                    </p>
                    <p className="mt-1 text-xs text-[#4E5D6C]">
                      Expect a direct reply with next steps and Orchard Charities 501(c)(3) and Form
                      8283 documentation details.
                    </p>
                  </div>
                </div>
              )}

              {assetError && (
                <div
                  role="alert"
                  className="rounded-xl border border-[#B42318] bg-[#FEF3F2] p-3.5 text-sm text-[#B42318]"
                >
                  {assetError}
                </div>
              )}

              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block text-sm">
                  <span className="font-medium text-[#111820]">Asset or gift type *</span>
                  <select
                    value={assetType}
                    onChange={(e) => setAssetType(e.target.value)}
                    className="mt-1.5 w-full rounded-lg border border-[#E2E8EE] bg-white px-3.5 py-2.5 text-sm"
                  >
                    {NON_LIQUID_ASSET_TYPES.map((type) => (
                      <option key={type} value={type}>
                        {type}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="block text-sm">
                  <span className="font-medium text-[#111820]">Estimated value (optional)</span>
                  <input
                    type="text"
                    value={estimatedValue}
                    onChange={(e) => setEstimatedValue(e.target.value)}
                    placeholder="e.g. $10,000 or unsure"
                    className="mt-1.5 w-full rounded-lg border border-[#E2E8EE] px-3.5 py-2.5 text-sm"
                  />
                </label>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block text-sm">
                  <span className="font-medium text-[#111820]">Your name *</span>
                  <input
                    type="text"
                    value={assetDonorName}
                    onChange={(e) => setAssetDonorName(e.target.value)}
                    placeholder="Full name"
                    required
                    className="mt-1.5 w-full rounded-lg border border-[#E2E8EE] px-3.5 py-2.5 text-sm"
                  />
                </label>

                <label className="block text-sm">
                  <span className="font-medium text-[#111820]">Email *</span>
                  <input
                    type="email"
                    value={assetDonorEmail}
                    onChange={(e) => setAssetDonorEmail(e.target.value)}
                    placeholder="you@example.com"
                    required
                    className="mt-1.5 w-full rounded-lg border border-[#E2E8EE] px-3.5 py-2.5 text-sm"
                  />
                </label>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block text-sm">
                  <span className="font-medium text-[#111820]">Phone (optional, for fast call)</span>
                  <input
                    type="tel"
                    value={assetDonorPhone}
                    onChange={(e) => setAssetDonorPhone(e.target.value)}
                    placeholder="+1 (___) ___-____"
                    className="mt-1.5 w-full rounded-lg border border-[#E2E8EE] px-3.5 py-2.5 text-sm"
                  />
                </label>

                <label className="block text-sm">
                  <span className="font-medium text-[#111820]">Country or state</span>
                  <input
                    type="text"
                    value={assetCountry}
                    onChange={(e) => setAssetCountry(e.target.value)}
                    placeholder="United States"
                    className="mt-1.5 w-full rounded-lg border border-[#E2E8EE] px-3.5 py-2.5 text-sm"
                  />
                </label>
              </div>

              <label className="block text-sm">
                <span className="font-medium text-[#111820]">
                  About the asset or tax paperwork needed *
                </span>
                <textarea
                  rows={3}
                  value={assetDescription}
                  onChange={(e) => setAssetDescription(e.target.value)}
                  placeholder="Describe the painting, metals, stock, or major gift and the best time to reach you."
                  required
                  className="mt-1.5 w-full rounded-lg border border-[#E2E8EE] px-3.5 py-2.5 text-sm"
                />
              </label>

              <label className="flex items-start gap-2.5 text-sm">
                <input
                  type="checkbox"
                  checked={assetConsent}
                  onChange={(e) => setAssetConsent(e.target.checked)}
                  required
                  className="mt-1 accent-[#0F4477]"
                />
                <span className="text-xs text-[#111820]">
                  I consent to SRCA &amp; Orchard Charities contacting me about this gift and tax
                  documentation. *
                </span>
              </label>

              <button
                type="submit"
                disabled={assetSubmitting}
                className="w-full rounded-full bg-[#0F4477] px-6 py-3 text-sm font-semibold text-white hover:bg-[#0B335A] disabled:opacity-60 transition-colors cursor-pointer"
              >
                {assetSubmitting ? "Connecting..." : "Connect with stewardship team"}
              </button>
            </form>
          </div>
        </section>
      </div>
    </div>
  );
}
