import { CSSProperties, FormEvent, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  Heart,
  Mail,
  ShieldCheck
} from "lucide-react";
import { SrcaLogo } from "../../components/brand/SrcaLogo";
import { ShareMessageBand } from "../../components/public/ShareMessageBand";
import { usePrototype } from "../../context/PrototypeContext";
import {
  amountToGivingRange,
  DONATE_TRACKS,
  DonateFocusId
} from "../../data/donateOptionsData";
import { ORCHARD_CHARITIES_990PF } from "../../data/solomonStatsData";

const LATEST_FILING = ORCHARD_CHARITIES_990PF.filings[0];
const ADMIN_PCT = Number((100 - LATEST_FILING.directGrantPct).toFixed(1));
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const MAJOR_GIFT_CONTACTS = [
  {
    name: "Corey & Janis Lindley",
    email: "partnerships@solomonriseandcare.com",
    photo: "/images/team-corey-janis.webp",
    initials: "CJ"
  },
  {
    name: "Devin Lindley",
    email: "contact@solomonriseandcare.com",
    initials: "DL"
  }
];

const ALLOCATION_SLICES = [
  { label: "Education", pct: 42, color: "#0D4F8B" },
  { label: "Water & Homes", pct: 34, color: "#136F4A" },
  { label: "Local Jobs", pct: 20.2, color: "#D49A00" },
  { label: "Admin", pct: ADMIN_PCT, color: "#94A7BC" }
];

function isValidPhone(raw: string): boolean {
  const digits = raw.replace(/\D/g, "");
  return digits.length >= 7 && digits.length <= 15 && /^[+\d().\s-]+$/.test(raw.trim());
}

export function DonatePage() {
  const { submitInquiry } = usePrototype();
  const pledgeFormRef = useRef<HTMLFormElement | null>(null);

  const [selectedFocus, setSelectedFocus] = useState<DonateFocusId>("mix");
  const [stepByFocus, setStepByFocus] = useState<Record<DonateFocusId, number>>({
    "mix": 1,
    "education": 1,
    "basic-human-needs": 1,
    "job-creation": 1
  });
  const [customAmountInput, setCustomAmountInput] = useState<string | null>(null);
  const [frequency, setFrequency] = useState<"once" | "monthly">("once");

  // Pledge receipt form state
  const [pledgeOpen, setPledgeOpen] = useState(false);
  const [donorName, setDonorName] = useState("");
  const [donorEmail, setDonorEmail] = useState("");
  const [donorCountry, setDonorCountry] = useState("United States");
  const [donorNote, setDonorNote] = useState("");
  const [donorConsent, setDonorConsent] = useState(false);
  const [pledgeError, setPledgeError] = useState<string | null>(null);
  const [pledgeSubmittedId, setPledgeSubmittedId] = useState<string | null>(null);
  const [pledgeSubmitting, setPledgeSubmitting] = useState(false);

  // Simple 1-field callback request for Large Donations & Non-Liquid Assets
  const [majorContact, setMajorContact] = useState("");
  const [majorConsent, setMajorConsent] = useState(false);
  const [majorError, setMajorError] = useState<string | null>(null);
  const [majorSubmittedInfo, setMajorSubmittedInfo] = useState<{
    id: string;
    contact: string;
  } | null>(null);
  const [majorSubmitting, setMajorSubmitting] = useState(false);

  const activeTrack =
    DONATE_TRACKS.find((track) => track.id === selectedFocus) ?? DONATE_TRACKS[0];
  const activeStepIndex = stepByFocus[activeTrack.id] ?? 1;
  const activeStep = activeTrack.steps[activeStepIndex] ?? activeTrack.steps[1];
  const sliderPct =
    activeTrack.steps.length > 1
      ? Math.round((activeStepIndex / (activeTrack.steps.length - 1)) * 100)
      : 0;

  const parsedCustom = customAmountInput !== null ? Number(customAmountInput) : NaN;
  const effectiveAmount =
    Number.isFinite(parsedCustom) && parsedCustom >= 1
      ? Math.round(parsedCustom)
      : activeStep.amountUsd;

  useEffect(() => {
    if (typeof window === "undefined" || typeof window.Image !== "function") return;
    activeTrack.steps.forEach((step) => {
      const img = new window.Image();
      img.src = step.image;
    });
  }, [activeTrack]);

  const setActiveStepIndex = (index: number) => {
    setStepByFocus((prev) => ({
      ...prev,
      [activeTrack.id]: index
    }));
    setCustomAmountInput(null);
    setPledgeSubmittedId(null);
  };

  const handleSelectFocus = (focusId: DonateFocusId) => {
    setSelectedFocus(focusId);
    setCustomAmountInput(null);
    setPledgeSubmittedId(null);
  };

  const openAndFocusPledgeForm = () => {
    setPledgeOpen(true);
    setPledgeError(null);
    window.setTimeout(() => {
      pledgeFormRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
    }, 60);
  };

  const handlePledgeSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!donorName.trim() || !EMAIL_REGEX.test(donorEmail.trim())) {
      setPledgeError("Please enter your name and a valid email address.");
      return;
    }
    if (!donorConsent) {
      setPledgeError("Please check the consent box to receive giving details.");
      return;
    }

    setPledgeError(null);
    setPledgeSubmitting(true);

    const frequencyLabel = frequency === "monthly" ? "Monthly" : "One-time";
    const annualizedAmount = frequency === "monthly" ? effectiveAmount * 12 : effectiveAmount;
    const composedMessage = [
      `${frequencyLabel} donation pledge of $${effectiveAmount.toLocaleString()} toward ${activeTrack.label}.`,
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
      // Fallback to local prototype state when backend is unavailable
    }

    setPledgeSubmittedId(created.id);
    resetPledgeFields();
    setPledgeSubmitting(false);
  };

  const handleMajorCallbackSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const trimmed = majorContact.trim();
    const isEmail = EMAIL_REGEX.test(trimmed);
    const isPhone = !isEmail && isValidPhone(trimmed);

    if (!isEmail && !isPhone) {
      setMajorError("Please enter a valid email address or phone number.");
      return;
    }
    if (!majorConsent) {
      setMajorError("Please check the consent box so we can reach out.");
      return;
    }

    setMajorError(null);
    setMajorSubmitting(true);

    const apiPayload = {
      inquiryType: "funder" as const,
      name: isEmail ? trimmed.split("@")[0] : `Major Gift Callback (${trimmed})`,
      email: isEmail ? trimmed : undefined,
      phone: isPhone ? trimmed : undefined,
      countryOrState: "United States",
      pillarsOfInterest: ["education", "basic-human-needs", "job-creation"] as (
        | "education"
        | "basic-human-needs"
        | "job-creation"
      )[],
      supportTypes: ["in-kind", "funding"],
      givingRange: "$25,000 - $100,000",
      message: `Callback requested for Large Donation or Non-Liquid Asset gift via ${isEmail ? "email" : "phone"}: ${trimmed}. Please reach out personally to coordinate transfer and 501(c)(3) / IRS Form 8283 documentation.`,
      newsletterOptIn: false,
      consentToContact: true,
      sourcePage: "/donate#large-and-asset-gifts"
    };

    const created = submitInquiry({
      ...apiPayload,
      email: isEmail ? trimmed : "phone-callback@solomonriseandcare.com"
    });

    try {
      const resp = await fetch("/api/contact", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(apiPayload)
      });
      if (resp.ok) {
        const data = (await resp.json()) as { id?: string };
        setMajorSubmittedInfo({ id: data.id ?? created.id, contact: trimmed });
        setMajorContact("");
        setMajorConsent(false);
        setMajorSubmitting(false);
        return;
      }
      const errData = (await resp.json().catch(() => ({}))) as { error?: string };
      setMajorError(errData.error || "Could not send callback request right now.");
      setMajorSubmitting(false);
      return;
    } catch {
      // Fallback to local prototype state when backend is unavailable
    }

    setMajorSubmittedInfo({ id: created.id, contact: trimmed });
    setMajorContact("");
    setMajorConsent(false);
    setMajorSubmitting(false);
  };

  const donutRadius = 68;
  const donutCircumference = 2 * Math.PI * donutRadius;
  let runningOffset = 0;

  return (
    <div className="bg-white">
      {/* Section 1: Minimal 2-Column Split Hero */}
      <section className="bg-white pt-14 pb-14 sm:pt-20 sm:pb-20">
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <div className="grid gap-12 lg:grid-cols-2 lg:gap-16 items-start">
            {/* Left Column */}
            <div className="pt-2 lg:pt-10">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#0D4F8B]">
                Make a Difference
              </p>
              <h1 className="mt-3 font-serif-display text-4xl font-bold tracking-tight text-[#0E2A47] sm:text-5xl lg:text-6xl leading-[1.08]">
                Give to Solomon Rise &amp; Care.
              </h1>
              <p className="mt-5 max-w-md text-base sm:text-lg leading-relaxed text-[#526273]">
                Your gift funds schools, clean water, and local jobs in the Solomon Islands.
              </p>

              <ul className="mt-8 space-y-3 text-sm text-[#526273]">
                <li className="flex items-center gap-3">
                  <ShieldCheck className="h-5 w-5 shrink-0 text-[#0D4F8B]" aria-hidden="true" />
                  <span>Verified 501(c)(3) · EIN {ORCHARD_CHARITIES_990PF.ein}</span>
                </li>
                <li className="flex items-center gap-3">
                  <CheckCircle2 className="h-5 w-5 shrink-0 text-[#136F4A]" aria-hidden="true" />
                  <span>{LATEST_FILING.directGrantPct}% direct charitable grants</span>
                </li>
              </ul>
            </div>

            {/* Right Column: Clean Donation Card */}
            <div
              id="pledge-card"
              className="scroll-mt-24 rounded-xl border border-[#E3E7EC] bg-white p-6 sm:p-8 shadow-sm"
            >
              <div className="text-center">
                <div className="mx-auto flex justify-center">
                  <SrcaLogo variant="icon" tone="color" className="h-10 w-10" />
                </div>
                <p className="mt-3 text-xs text-[#526273]">Donate to</p>
                <p className="mt-0.5 inline-flex items-center gap-1.5 text-base font-bold text-[#0E2A47]">
                  <span>Solomon Rise &amp; Care</span>
                  <CheckCircle2 className="h-4 w-4 text-[#0D4F8B]" aria-hidden="true" />
                </p>

                <div className="mt-6 flex items-center justify-center gap-2">
                  <span
                    className="font-serif-display text-4xl sm:text-5xl font-bold text-[#0E2A47]"
                    aria-hidden="true"
                  >
                    $
                  </span>
                  <label htmlFor="donate-custom-amount" className="sr-only">
                    Gift amount in US dollars
                  </label>
                  <input
                    id="donate-custom-amount"
                    type="number"
                    min={1}
                    max={1000000}
                    step={1}
                    value={
                      customAmountInput !== null ? customAmountInput : String(activeStep.amountUsd)
                    }
                    onChange={(e) => {
                      setCustomAmountInput(e.target.value);
                      setPledgeSubmittedId(null);
                    }}
                    className="w-36 sm:w-44 rounded-xl border border-[#E3E7EC] bg-white px-3 py-2 text-center font-serif-display text-4xl sm:text-5xl font-bold tabular-nums text-[#0E2A47] focus:border-[#0D4F8B] focus:outline-none"
                  />
                </div>
                <p className="mt-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#526273]">
                  USD
                </p>

                <label
                  htmlFor="hero-monthly-toggle"
                  className="mt-6 inline-flex min-h-[44px] cursor-pointer items-center justify-center gap-2.5 text-sm text-[#0E2A47]"
                >
                  <input
                    id="hero-monthly-toggle"
                    type="checkbox"
                    checked={frequency === "monthly"}
                    onChange={(e) => {
                      setFrequency(e.target.checked ? "monthly" : "once");
                      setPledgeSubmittedId(null);
                    }}
                    className="h-4 w-4 rounded accent-[#0D4F8B]"
                  />
                  <span>Make this a monthly donation</span>
                </label>

                <button
                  type="button"
                  aria-expanded={pledgeOpen}
                  onClick={() => {
                    setPledgeOpen((open) => !open);
                    setPledgeError(null);
                  }}
                  className="mt-5 inline-flex min-h-[50px] w-full items-center justify-center gap-2 rounded-full bg-[#0D4F8B] px-6 py-3 text-sm font-semibold text-white hover:bg-[#093B6A] transition-colors cursor-pointer"
                >
                  <Heart className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>
                    {pledgeOpen
                      ? "Hide form"
                      : `Pledge $${effectiveAmount.toLocaleString()}${frequency === "monthly" ? "/mo" : ""}`}
                  </span>
                </button>

                <p className="mt-3.5 text-xs text-[#526273]">
                  No card charged · Wire, check &amp; DAF via {ORCHARD_CHARITIES_990PF.name}
                </p>
              </div>

              {pledgeOpen && (
                <form
                  ref={pledgeFormRef}
                  onSubmit={handlePledgeSubmit}
                  noValidate
                  className="mt-6 border-t border-[#E3E7EC] pt-6 space-y-4 text-left"
                >
                  {pledgeSubmittedId && (
                    <div
                      role="status"
                      className="flex items-start gap-2.5 rounded-xl border border-[#136F4A] bg-[#EBF4E7] p-4 text-sm text-[#0E2A47]"
                    >
                      <CheckCircle2
                        className="h-5 w-5 shrink-0 text-[#136F4A] mt-0.5"
                        aria-hidden="true"
                      />
                      <p className="font-semibold">
                        Thank you — gift reference {pledgeSubmittedId} recorded. Giving details will
                        be emailed shortly.
                      </p>
                    </div>
                  )}

                  {pledgeError && (
                    <div
                      id="pledge-form-error"
                      role="alert"
                      className="rounded-xl border border-[#B42318] bg-[#FEF3F2] p-3.5 text-sm text-[#B42318]"
                    >
                      {pledgeError}
                    </div>
                  )}

                  <div className="grid gap-3.5 sm:grid-cols-2">
                    <div className="text-sm">
                      <label htmlFor="pledge-donor-name" className="block font-medium text-[#0E2A47]">
                        Full name *
                      </label>
                      <input
                        id="pledge-donor-name"
                        type="text"
                        autoComplete="name"
                        value={donorName}
                        onChange={(e) => setDonorName(e.target.value)}
                        placeholder="Your name"
                        required
                        aria-invalid={Boolean(pledgeError && !donorName.trim())}
                        aria-describedby={pledgeError ? "pledge-form-error" : undefined}
                        className="mt-1.5 min-h-[44px] w-full rounded-lg border border-[#E3E7EC] bg-white px-3.5 py-2 text-sm"
                      />
                    </div>

                    <div className="text-sm">
                      <label htmlFor="pledge-donor-email" className="block font-medium text-[#0E2A47]">
                        Email for tax receipt *
                      </label>
                      <input
                        id="pledge-donor-email"
                        type="email"
                        autoComplete="email"
                        value={donorEmail}
                        onChange={(e) => setDonorEmail(e.target.value)}
                        placeholder="you@example.com"
                        required
                        aria-invalid={Boolean(pledgeError && !EMAIL_REGEX.test(donorEmail.trim()))}
                        aria-describedby={pledgeError ? "pledge-form-error" : undefined}
                        className="mt-1.5 min-h-[44px] w-full rounded-lg border border-[#E3E7EC] bg-white px-3.5 py-2 text-sm"
                      />
                    </div>
                  </div>

                  <div className="grid gap-3.5 sm:grid-cols-2">
                    <div className="text-sm">
                      <label
                        htmlFor="pledge-donor-country"
                        className="block font-medium text-[#0E2A47]"
                      >
                        Country or state
                      </label>
                      <input
                        id="pledge-donor-country"
                        type="text"
                        autoComplete="country-name"
                        value={donorCountry}
                        onChange={(e) => setDonorCountry(e.target.value)}
                        placeholder="United States"
                        className="mt-1.5 min-h-[44px] w-full rounded-lg border border-[#E3E7EC] bg-white px-3.5 py-2 text-sm"
                      />
                    </div>

                    <div className="text-sm">
                      <label htmlFor="pledge-donor-note" className="block font-medium text-[#0E2A47]">
                        Optional note
                      </label>
                      <input
                        id="pledge-donor-note"
                        type="text"
                        value={donorNote}
                        onChange={(e) => setDonorNote(e.target.value)}
                        placeholder="Optional dedication"
                        className="mt-1.5 min-h-[44px] w-full rounded-lg border border-[#E3E7EC] bg-white px-3.5 py-2 text-sm"
                      />
                    </div>
                  </div>

                  <label
                    htmlFor="pledge-donor-consent"
                    className="flex min-h-[44px] cursor-pointer items-center gap-2.5 text-xs text-[#526273]"
                  >
                    <input
                      id="pledge-donor-consent"
                      type="checkbox"
                      checked={donorConsent}
                      onChange={(e) => setDonorConsent(e.target.checked)}
                      required
                      aria-invalid={Boolean(pledgeError && !donorConsent)}
                      aria-describedby={pledgeError ? "pledge-form-error" : undefined}
                      className="h-4 w-4 shrink-0 accent-[#0D4F8B]"
                    />
                    <span>I consent to SRCA storing this request to send giving details. *</span>
                  </label>

                  <button
                    type="submit"
                    disabled={pledgeSubmitting}
                    className="min-h-[46px] w-full rounded-full bg-[#136F4A] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#0E5639] disabled:opacity-60 transition-colors cursor-pointer"
                  >
                    {pledgeSubmitting ? "Sending..." : "Confirm pledge & get receipt details"}
                  </button>
                </form>
              )}
            </div>
          </div>

          {/* Centered Scroll Cue */}
          <div className="mt-16 sm:mt-20 text-center">
            <h2 className="font-serif-display text-2xl font-bold text-[#0E2A47]">
              Where Your Money Goes
            </h2>
            <p className="mt-1 text-sm text-[#526273]">See what each dollar funds.</p>
            <a
              href="#tier-breakdown"
              aria-label="Scroll to impact tier explorer"
              className="mt-4 inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#E3E7EC] bg-white text-[#526273] hover:border-[#0D4F8B] hover:text-[#0D4F8B] transition-colors"
            >
              <ChevronDown className="h-4 w-4" aria-hidden="true" />
            </a>
          </div>
        </div>
      </section>

      {/* Section 2: Interactive Impact Tier Explorer */}
      <section
        id="tier-breakdown"
        aria-label="Interactive donation slider"
        className="scroll-mt-20 border-y border-[#E3E7EC] bg-[#F8F4E8]/60 py-16 sm:py-24"
      >
        <div className="mx-auto max-w-5xl px-6 lg:px-8">
          <div className="flex flex-wrap items-center justify-center gap-2">
            {DONATE_TRACKS.map((track) => {
              const isSelected = track.id === activeTrack.id;
              return (
                <button
                  key={track.id}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => handleSelectFocus(track.id)}
                  className={`min-h-[44px] rounded-full border px-4 py-2 text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
                    isSelected
                      ? "border-[#0D4F8B] bg-[#0D4F8B] text-white"
                      : "border-[#E3E7EC] bg-white text-[#0E2A47] hover:border-[#0D4F8B]/50 hover:bg-[#E8F2FC]/50"
                  }`}
                >
                  {track.label}
                </button>
              );
            })}
          </div>

          <div className="mt-12 grid gap-12 lg:grid-cols-2 lg:items-center">
            {/* Left Column: Clean 1-Line Impact Preview + Slider */}
            <div className="text-center space-y-5" aria-live="polite">
              <div className="mx-auto aspect-[16/10] w-full max-w-xs overflow-hidden rounded-xl border border-[#E3E7EC] bg-white shadow-2xs">
                <img
                  key={activeStep.image}
                  src={activeStep.image}
                  alt={activeStep.imageAlt}
                  width={640}
                  height={400}
                  className="h-full w-full object-cover"
                />
              </div>

              <div>
                <p className="font-serif-display text-5xl font-bold tabular-nums text-[#0E2A47]">
                  ${activeStep.amountUsd.toLocaleString()}
                </p>
                <p className="mt-1 text-xs text-[#526273]">
                  {frequency === "monthly" ? "per month" : "one-time"}
                </p>
                <p className="mt-3 text-base text-[#526273]">{activeStep.impactTitle}</p>
              </div>

              <div className="pt-1">
                <label htmlFor="donate-impact-slider" className="sr-only">
                  Selected gift amount
                </label>
                <div className="flex min-h-[44px] items-center">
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
                </div>

                <div className="mt-2 flex flex-wrap items-center justify-between gap-1">
                  {activeTrack.steps.map((step, idx) => {
                    const isCurrent = idx === activeStepIndex;
                    return (
                      <button
                        key={step.amountUsd}
                        type="button"
                        aria-pressed={isCurrent}
                        onClick={() => setActiveStepIndex(idx)}
                        className={`min-h-[40px] min-w-[40px] rounded-full px-1.5 text-xs tabular-nums transition-colors cursor-pointer ${
                          isCurrent
                            ? "font-bold text-[#0D4F8B]"
                            : "font-medium text-[#526273] hover:text-[#0E2A47]"
                        }`}
                      >
                        {step.shortLabel}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Right Column: Synced Conversion Card */}
            <div className="rounded-xl border border-[#E3E7EC] bg-white p-7 sm:p-9 text-center shadow-sm">
              <div className="mx-auto flex justify-center">
                <SrcaLogo variant="icon" tone="color" className="h-9 w-9" />
              </div>
              <p className="mt-3 text-xs text-[#526273]">Donate to</p>
              <p className="mt-0.5 inline-flex items-center gap-1.5 text-base font-bold text-[#0E2A47]">
                <span>Solomon Rise &amp; Care</span>
                <CheckCircle2 className="h-4 w-4 text-[#0D4F8B]" aria-hidden="true" />
              </p>

              <p className="mt-6 font-serif-display text-5xl font-bold tabular-nums text-[#0E2A47]">
                ${activeStep.amountUsd.toLocaleString()}
              </p>
              <p className="mt-1 text-xs font-semibold uppercase tracking-[0.16em] text-[#526273]">
                USD
              </p>

              <label
                htmlFor="tier-monthly-toggle"
                className="mt-5 inline-flex min-h-[44px] cursor-pointer items-center justify-center gap-2.5 text-sm text-[#0E2A47]"
              >
                <input
                  id="tier-monthly-toggle"
                  type="checkbox"
                  checked={frequency === "monthly"}
                  onChange={(e) => {
                    setFrequency(e.target.checked ? "monthly" : "once");
                    setPledgeSubmittedId(null);
                  }}
                  className="h-4 w-4 rounded accent-[#0D4F8B]"
                />
                <span>Make this a monthly donation</span>
              </label>

              <button
                type="button"
                onClick={openAndFocusPledgeForm}
                className="mt-5 inline-flex min-h-[50px] w-full items-center justify-center gap-2 rounded-full bg-[#0D4F8B] px-6 py-3 text-sm font-semibold text-white hover:bg-[#093B6A] transition-colors cursor-pointer"
              >
                <Heart className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>
                  Continue with ${activeStep.amountUsd.toLocaleString()}
                  {frequency === "monthly" ? "/mo" : ""}
                </span>
              </button>

              <p className="mt-3.5 text-xs text-[#526273]">
                Tax receipt via {ORCHARD_CHARITIES_990PF.name}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Section 3: Goal & Financial Transparency */}
      <section className="bg-white py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <div className="grid gap-12 lg:grid-cols-2 lg:gap-16 items-start">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#0D4F8B]">
                FY{LATEST_FILING.taxYear} 990-PF
              </p>
              <h2 className="mt-2.5 font-serif-display text-3xl font-bold tracking-tight text-[#0E2A47] sm:text-4xl">
                Direct Grants
              </h2>

              <p className="mt-6 font-serif-display text-5xl sm:text-6xl font-bold tabular-nums text-[#0E2A47]">
                {LATEST_FILING.directGrantPct}%
              </p>
              <p className="mt-2 text-sm text-[#526273] tabular-nums">
                ${LATEST_FILING.grantsPaidUsd.toLocaleString()} of $
                {LATEST_FILING.totalExpensesUsd.toLocaleString()} granted directly
              </p>

              <div className="mt-6 h-4 w-full overflow-hidden rounded-full bg-[#E8EEF4]">
                <div
                  className="h-full rounded-full bg-[#0D4F8B]"
                  style={{ width: `${LATEST_FILING.directGrantPct}%` }}
                />
              </div>

              <div className="mt-5">
                <Link
                  to="/accountability"
                  className="inline-flex min-h-[44px] items-center gap-1.5 text-sm font-semibold text-[#0D4F8B] hover:underline"
                >
                  <span>View 990-PF</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </div>

            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#0D4F8B]">
                Transparency
              </p>
              <h2 className="mt-2.5 font-serif-display text-3xl font-bold tracking-tight text-[#0E2A47] sm:text-4xl">
                Where It Goes
              </h2>

              <div className="mt-8 flex flex-col items-center">
                <svg
                  viewBox="0 0 180 180"
                  className="h-48 w-48"
                  role="img"
                  aria-label="Program allocation donut chart: 42% Education, 34% Water and Homes, 20.2% Local Jobs, 3.8% Admin"
                >
                  <g transform="rotate(-90 90 90)">
                    {ALLOCATION_SLICES.map((slice) => {
                      const segmentLen = (slice.pct / 100) * donutCircumference;
                      const strokeDasharray = `${Math.max(0, segmentLen - 2)} ${donutCircumference}`;
                      const strokeDashoffset = -runningOffset;
                      runningOffset += segmentLen;
                      return (
                        <circle
                          key={slice.label}
                          cx="90"
                          cy="90"
                          r={donutRadius}
                          fill="none"
                          stroke={slice.color}
                          strokeWidth="26"
                          strokeDasharray={strokeDasharray}
                          strokeDashoffset={strokeDashoffset}
                        />
                      );
                    })}
                  </g>
                </svg>

                <ul className="mt-6 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs text-[#526273]">
                  {ALLOCATION_SLICES.map((slice) => (
                    <li key={slice.label} className="inline-flex items-center gap-2">
                      <span
                        className="h-2.5 w-2.5 rounded-full shrink-0"
                        style={{ backgroundColor: slice.color }}
                        aria-hidden="true"
                      />
                      <span className="font-medium text-[#0E2A47]">{slice.label}</span>
                      <span className="tabular-nums">{slice.pct}%</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section 4: Compact Zero-Cost Share Strip */}
      <ShareMessageBand
        variant="section"
        eyebrow=""
        heading="No money to donate? Share instead."
        lead=""
        body=""
      />

      {/* Section 5: Major & Non-Liquid Assets */}
      <section id="large-and-asset-gifts" className="scroll-mt-20 bg-white pt-16 pb-24 sm:pt-20">
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <div className="grid gap-12 lg:grid-cols-2 lg:gap-16 items-start">
            <div className="space-y-6">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#8A5A00]">
                  Major Gifts
                </p>
                <h2 className="mt-2.5 font-serif-display text-3xl font-bold tracking-tight text-[#0E2A47] sm:text-4xl">
                  Large Donations &amp; Non-Liquid Assets
                </h2>
                <p className="mt-3 text-base leading-relaxed text-[#526273]">
                  Wire gifts, fine art and paintings, gold, silver, stocks, DAFs, IRAs, and real
                  estate via {ORCHARD_CHARITIES_990PF.name} (EIN {ORCHARD_CHARITIES_990PF.ein}) with
                  IRS Form 8283.
                </p>
              </div>

              <div className="space-y-3">
                {MAJOR_GIFT_CONTACTS.map((person) => (
                  <div
                    key={person.email}
                    className="flex items-center gap-3.5 rounded-xl border border-[#E3E7EC] bg-white p-4"
                  >
                    {person.photo ? (
                      <img
                        src={person.photo}
                        alt={person.name}
                        width={96}
                        height={96}
                        loading="lazy"
                        decoding="async"
                        className="h-11 w-11 shrink-0 rounded-full object-cover border border-[#E3E7EC]"
                      />
                    ) : (
                      <div
                        aria-hidden="true"
                        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#E3E7EC] bg-[#E8F2FC] text-xs font-bold text-[#0D4F8B]"
                      >
                        {person.initials}
                      </div>
                    )}
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-[#0E2A47]">{person.name}</p>
                      <a
                        href={`mailto:${person.email}?subject=${encodeURIComponent(
                          "Major or Non-Liquid Asset Gift Inquiry"
                        )}`}
                        className="inline-flex items-center gap-1.5 text-xs font-medium text-[#0D4F8B] hover:underline break-all"
                      >
                        <Mail className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        <span>{person.email}</span>
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* 1-Field Callback Card */}
            <form
              onSubmit={handleMajorCallbackSubmit}
              noValidate
              className="rounded-xl border border-[#E3E7EC] bg-white p-7 sm:p-8 shadow-sm space-y-4"
            >
              <h3 className="font-serif-display text-xl font-bold text-[#0E2A47]">
                Request a call or email
              </h3>

              {majorSubmittedInfo && (
                <div
                  role="status"
                  className="flex items-start gap-2.5 rounded-xl border border-[#136F4A] bg-[#EBF4E7] p-4 text-sm text-[#0E2A47]"
                >
                  <CheckCircle2
                    className="h-5 w-5 shrink-0 text-[#136F4A] mt-0.5"
                    aria-hidden="true"
                  />
                  <p className="text-xs text-[#526273]">
                    Our stewardship team will reach out to{" "}
                    <strong className="text-[#0E2A47]">{majorSubmittedInfo.contact}</strong>{" "}
                    directly.
                  </p>
                </div>
              )}

              {majorError && (
                <div
                  id="major-callback-error"
                  role="alert"
                  className="rounded-xl border border-[#B42318] bg-[#FEF3F2] p-3 text-sm text-[#B42318]"
                >
                  {majorError}
                </div>
              )}

              <div className="text-sm">
                <label htmlFor="major-gift-contact" className="block font-medium text-[#0E2A47]">
                  Email or phone number *
                </label>
                <input
                  id="major-gift-contact"
                  type="text"
                  autoComplete="email"
                  value={majorContact}
                  onChange={(e) => {
                    setMajorContact(e.target.value);
                    if (majorError) setMajorError(null);
                  }}
                  placeholder="(801) 555-0192 or you@example.com"
                  required
                  aria-invalid={Boolean(majorError && !majorContact.trim())}
                  aria-describedby={majorError ? "major-callback-error" : undefined}
                  className="mt-1.5 min-h-[46px] w-full rounded-lg border border-[#E3E7EC] bg-white px-4 py-2.5 text-sm text-[#0E2A47] placeholder:text-[#526273] focus:border-[#0D4F8B] focus:outline-none"
                />
              </div>

              <label
                htmlFor="major-gift-consent"
                className="flex min-h-[44px] cursor-pointer items-center gap-2.5 text-xs text-[#526273]"
              >
                <input
                  id="major-gift-consent"
                  type="checkbox"
                  checked={majorConsent}
                  onChange={(e) => setMajorConsent(e.target.checked)}
                  required
                  aria-invalid={Boolean(majorError && !majorConsent)}
                  aria-describedby={majorError ? "major-callback-error" : undefined}
                  className="h-4 w-4 shrink-0 accent-[#0D4F8B]"
                />
                <span>
                  I consent to SRCA &amp; Orchard Charities contacting me about this gift. *
                </span>
              </label>

              <button
                type="submit"
                disabled={majorSubmitting}
                className="min-h-[48px] w-full rounded-full bg-[#0D4F8B] px-6 py-3 text-sm font-semibold text-white hover:bg-[#093B6A] disabled:opacity-60 transition-colors cursor-pointer"
              >
                {majorSubmitting ? "Sending..." : "Have Our Team Contact Me"}
              </button>
            </form>
          </div>

          {/* Minimal Legal Footer */}
          <p className="mt-14 border-t border-[#E3E7EC] pt-7 text-center text-[11px] leading-relaxed text-[#526273]">
            501(c)(3) gifts via {ORCHARD_CHARITIES_990PF.name} (EIN {ORCHARD_CHARITIES_990PF.ein}).
            No goods or services provided (IRC § 170(f)(8)); not tax advice.{" "}
            <Link to="/terms" className="font-medium text-[#0D4F8B] underline">
              Terms
            </Link>
          </p>
        </div>
      </section>
    </div>
  );
}
