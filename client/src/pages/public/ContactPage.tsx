import { FormEvent, useEffect, useState } from "react";
import { useLocation, useSearchParams } from "react-router-dom";
import { usePrototype } from "../../context/PrototypeContext";
import { CrmInquiry, PILLAR_LABELS, PillarId } from "../../data/mockSrcaData";
import { ORCHARD_CHARITIES_990PF, SRCA_ORGANIZATION } from "../../data/solomonStatsData";
import { InteriorHero } from "../../components/public/InteriorHero";

const SUPPORT_OPTIONS = ["funding", "student projects", "mentoring", "expertise", "in-kind"];
const ALLOWED_INQUIRY_TYPES: CrmInquiry["inquiryType"][] = [
  "donor",
  "funder",
  "university",
  "business",
  "volunteer/mentor",
  "other"
];
const COUNTRY_STATE_OPTIONS = [
  "Utah, US",
  "United States (Other State)",
  "Solomon Islands (Honiara / Guadalcanal)",
  "Solomon Islands (Malaita / Makira / Western / Isabel)",
  "Australia",
  "New Zealand",
  "Canada",
  "United Kingdom",
  "Other International"
];
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function parseValidInquiryType(raw: string | null): CrmInquiry["inquiryType"] {
  if (raw && ALLOWED_INQUIRY_TYPES.includes(raw as CrmInquiry["inquiryType"])) {
    return raw as CrmInquiry["inquiryType"];
  }
  return "donor";
}

export function ContactPage() {
  const [searchParams] = useSearchParams();
  const location = useLocation();
  const { submitInquiry, universityProblems, metrics } = usePrototype();

  const leadershipContacts: {
    name: string;
    role: string;
    email: string;
    photo?: string;
    initials: string;
    badgeTone: string;
  }[] = [
    {
      name: "Corey & Janis Lindley",
      role: "Orchard Charities · Client Sponsors",
      email: "partnerships@solomonriseandcare.com",
      photo: "/images/team-corey-janis.webp",
      initials: "CJ",
      badgeTone: "bg-[#E8F2FC] text-[#0D4F8B]"
    },
    {
      name: "Devin Lindley",
      role: "Advisory & Financial Strategy (CFO, Skill Struck)",
      email: "contact@solomonriseandcare.com",
      initials: "DL",
      badgeTone: "bg-[#E8F2FC] text-[#0D4F8B]"
    },
    {
      name: "SR&C Honiara Office",
      role: `${metrics.localEmployees.toLocaleString()} Local Employees · Field & WASH Operations`,
      email: "field@solomonriseandcare.com",
      photo: "/images/team-honiara-officers.webp",
      initials: "HO",
      badgeTone: "bg-[#EBF4E7] text-[#136F4A]"
    },
    {
      name: "Austin Pence & Tanner Abbott",
      role: "University Partnerships & Systems Desk",
      email: "universities@solomonriseandcare.com",
      initials: "AP",
      badgeTone: "bg-[#EBF4E7] text-[#136F4A]"
    }
  ];

  const [inquiryType, setInquiryType] = useState<CrmInquiry["inquiryType"]>(() =>
    parseValidInquiryType(searchParams.get("type"))
  );
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [organizationAndRole, setOrganizationAndRole] = useState("");
  const [countryOrState, setCountryOrState] = useState("");
  const [pillarsOfInterest, setPillarsOfInterest] = useState<PillarId[]>([]);
  const [supportTypes, setSupportTypes] = useState<string[]>([]);
  const [givingRange, setGivingRange] = useState(searchParams.get("range") || "");
  const [universityAndProgram, setUniversityAndProgram] = useState("");
  const [message, setMessage] = useState("");
  const [websiteHoneypot, setWebsiteHoneypot] = useState("");
  const [newsletterOptIn, setNewsletterOptIn] = useState(false);
  const [consentToContact, setConsentToContact] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submittedId, setSubmittedId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const rawType = searchParams.get("type");
    const nextType = parseValidInquiryType(rawType);
    const problemId = searchParams.get("problem");
    const pillarParam = searchParams.get("pillar") as PillarId | null;
    const rangeParam = searchParams.get("range");

    setInquiryType(nextType);
    if (rangeParam) setGivingRange(rangeParam);

    if (rawType) {
      if (nextType === "university") {
        setSupportTypes(["student projects"]);
      } else if (nextType === "business") {
        setSupportTypes(["mentoring", "expertise"]);
      } else if (nextType === "volunteer/mentor") {
        setSupportTypes(["mentoring"]);
      } else if (nextType === "donor" || nextType === "funder") {
        setSupportTypes(["funding"]);
      }
    }

    if (problemId) {
      const matched = universityProblems.find((p) => p.id === problemId);
      if (matched) {
        setPillarsOfInterest([matched.pillar]);
        setMessage(`Inquiry regarding University Challenge ${matched.id} (${matched.title}): `);
      } else {
        setMessage(`Inquiry regarding University Challenge ${problemId}: `);
      }
    } else if (
      pillarParam === "education" ||
      pillarParam === "basic-human-needs" ||
      pillarParam === "job-creation"
    ) {
      setPillarsOfInterest([pillarParam]);
    }
  }, [searchParams, universityProblems]);

  const togglePillar = (p: PillarId) => {
    setPillarsOfInterest((prev) =>
      prev.includes(p) ? prev.filter((item) => item !== p) : [...prev, p]
    );
  };

  const toggleSupport = (s: string) => {
    setSupportTypes((prev) =>
      prev.includes(s) ? prev.filter((item) => item !== s) : [...prev, s]
    );
  };

  const requiresOrg =
    inquiryType === "funder" || inquiryType === "university" || inquiryType === "business";
  const requiresGivingRange = inquiryType === "donor" || inquiryType === "funder";

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    const missing: string[] = [];
    if (!name.trim()) missing.push("full name");
    if (!EMAIL_REGEX.test(email.trim())) missing.push("valid email");
    if (!countryOrState.trim()) missing.push("country or state");
    if (requiresOrg && !organizationAndRole.trim()) missing.push("organization and role");
    if (requiresGivingRange && !givingRange.trim()) missing.push("giving range");
    if (inquiryType === "university" && !universityAndProgram.trim()) {
      missing.push("university and program");
    }
    if (pillarsOfInterest.length === 0) missing.push("at least one pillar");
    if (supportTypes.length === 0) missing.push("type of support");
    if (!message.trim()) missing.push("message");
    if (!consentToContact) missing.push("contact consent checkbox");
    if (missing.length > 0) {
      setError(`Please complete: ${missing.join(", ")}.`);
      return;
    }

    setError(null);
    setSubmitting(true);
    const sourceParam = searchParams.get("source");
    const sourcePage = sourceParam || `${location.pathname}${location.search}`;

    const payload = {
      inquiryType,
      name: name.trim(),
      email: email.trim(),
      phone: phone.trim() || undefined,
      organizationAndRole: organizationAndRole.trim() || undefined,
      countryOrState: countryOrState.trim(),
      pillarsOfInterest,
      supportTypes,
      givingRange: requiresGivingRange ? givingRange : undefined,
      universityAndProgram:
        inquiryType === "university" ? universityAndProgram.trim() : undefined,
      message: message.trim(),
      newsletterOptIn,
      consentToContact,
      sourcePage
    };

    try {
      const resp = await fetch("/api/contact", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...payload, website: websiteHoneypot })
      });
      const data = (await resp.json().catch(() => ({}))) as { id?: string; error?: string };
      if (!resp.ok) {
        setError(data.error || "Could not submit your inquiry right now.");
        setSubmitting(false);
        return;
      }
      const created = submitInquiry(payload);
      setSubmittedId(data.id ?? created.id);
      setName("");
      setEmail("");
      setPhone("");
      setOrganizationAndRole("");
      setUniversityAndProgram("");
      setGivingRange("");
      setPillarsOfInterest([]);
      setSupportTypes([]);
      setMessage("");
      setConsentToContact(false);
      setNewsletterOptIn(false);
    } catch {
      const created = submitInquiry(payload);
      setSubmittedId(created.id);
      setName("");
      setEmail("");
      setPhone("");
      setOrganizationAndRole("");
      setUniversityAndProgram("");
      setGivingRange("");
      setPillarsOfInterest([]);
      setSupportTypes([]);
      setMessage("");
      setConsentToContact(false);
      setNewsletterOptIn(false);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-white pb-24">
      <InteriorHero
        tone="navy"
        eyebrow="Solomon Rise & Care"
        title="We'd love to hear from you"
        maxWidth="6xl"
        align="center"
        summary="Donations, university partnerships, mentoring, or questions — we're here to help."
      />

      <div className="mx-auto max-w-6xl px-6 lg:px-8 pt-14 sm:pt-16">
        <div className="grid gap-12 lg:grid-cols-[minmax(0,1.25fr)_minmax(300px,380px)] lg:gap-16 items-start">
          {/* Left: Clean Message Form */}
          <div>
            <h2 className="font-serif-display text-2xl font-bold text-[#0E2A47] mb-5">
              Send us a message
            </h2>
            <form
              onSubmit={handleSubmit}
              className="rounded-xl border border-[#E3E7EC] bg-white p-7 sm:p-10 shadow-2xs space-y-5"
              noValidate
            >
              {/* Hidden spam honeypot field */}
              <div className="sr-only" aria-hidden="true">
                <label htmlFor="contact-website">Leave empty</label>
                <input
                  id="contact-website"
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  value={websiteHoneypot}
                  onChange={(e) => setWebsiteHoneypot(e.target.value)}
                />
              </div>

              {submittedId && (
                <div
                  role="status"
                  className="rounded-xl border border-[#136F4A] bg-[#EBF4E7] p-4 text-sm text-[#0E2A47]"
                >
                  Thank you — inquiry reference <strong>{submittedId}</strong> has been received and
                  routed to our SRCA team. We aim to reply within 5 business days.
                </div>
              )}
              {error && (
                <div
                  id="contact-form-error"
                  role="alert"
                  className="rounded-xl border border-[#B42318] bg-[#FEF3F2] p-3.5 text-sm text-[#B42318]"
                >
                  {error}
                </div>
              )}

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="text-sm">
                  <label htmlFor="contact-name" className="block font-medium text-[#0E2A47]">
                    Full name *
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    autoComplete="name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Full name"
                    required
                    aria-invalid={Boolean(error && !name.trim())}
                    aria-describedby={error ? "contact-form-error" : undefined}
                    className="mt-1.5 min-h-[44px] w-full rounded-lg border border-[#E3E7EC] bg-white px-3.5 py-2.5 text-sm"
                  />
                </div>

                <div className="text-sm">
                  <label htmlFor="contact-email" className="block font-medium text-[#0E2A47]">
                    Email *
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    required
                    aria-invalid={Boolean(error && !EMAIL_REGEX.test(email.trim()))}
                    aria-describedby={error ? "contact-form-error" : undefined}
                    className="mt-1.5 min-h-[44px] w-full rounded-lg border border-[#E3E7EC] bg-white px-3.5 py-2.5 text-sm"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="text-sm">
                  <label htmlFor="contact-phone" className="block font-medium text-[#0E2A47]">
                    Phone (optional)
                  </label>
                  <input
                    id="contact-phone"
                    type="tel"
                    autoComplete="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+1 (___) ___-____"
                    className="mt-1.5 min-h-[44px] w-full rounded-lg border border-[#E3E7EC] bg-white px-3.5 py-2.5 text-sm"
                  />
                </div>

                <div className="text-sm">
                  <label htmlFor="contact-country" className="block font-medium text-[#0E2A47]">
                    Country or state *
                  </label>
                  <select
                    id="contact-country"
                    autoComplete="country-name"
                    value={countryOrState}
                    onChange={(e) => setCountryOrState(e.target.value)}
                    required
                    aria-invalid={Boolean(error && !countryOrState.trim())}
                    aria-describedby={error ? "contact-form-error" : undefined}
                    className="mt-1.5 min-h-[44px] w-full rounded-lg border border-[#E3E7EC] bg-white px-3.5 py-2.5 text-sm"
                  >
                    <option value="">Select country or state...</option>
                    {COUNTRY_STATE_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="text-sm">
                  <label htmlFor="contact-inquiry-type" className="block font-medium text-[#0E2A47]">
                    Inquiry type *
                  </label>
                  <select
                    id="contact-inquiry-type"
                    value={inquiryType}
                    onChange={(e) => setInquiryType(e.target.value as CrmInquiry["inquiryType"])}
                    className="mt-1.5 min-h-[44px] w-full rounded-lg border border-[#E3E7EC] bg-white px-3.5 py-2.5 text-sm"
                  >
                    <option value="donor">Donor</option>
                    <option value="funder">Institutional Funder</option>
                    <option value="university">University</option>
                    <option value="business">Business</option>
                    <option value="volunteer/mentor">Volunteer &amp; Mentor</option>
                    <option value="other">Other</option>
                  </select>
                </div>

                <div className="text-sm">
                  <label htmlFor="contact-org" className="block font-medium text-[#0E2A47]">
                    Organization and role {requiresOrg ? "*" : "(optional)"}
                  </label>
                  <input
                    id="contact-org"
                    type="text"
                    autoComplete="organization"
                    value={organizationAndRole}
                    onChange={(e) => setOrganizationAndRole(e.target.value)}
                    required={requiresOrg}
                    aria-invalid={Boolean(error && requiresOrg && !organizationAndRole.trim())}
                    aria-describedby={error ? "contact-form-error" : undefined}
                    className="mt-1.5 min-h-[44px] w-full rounded-lg border border-[#E3E7EC] bg-white px-3.5 py-2.5 text-sm"
                  />
                </div>
              </div>

              {requiresGivingRange && (
                <div className="text-sm">
                  <label htmlFor="contact-giving-range" className="block font-medium text-[#0E2A47]">
                    Giving range *
                  </label>
                  <select
                    id="contact-giving-range"
                    value={givingRange}
                    onChange={(e) => setGivingRange(e.target.value)}
                    required
                    aria-invalid={Boolean(error && !givingRange.trim())}
                    aria-describedby={error ? "contact-form-error" : undefined}
                    className="mt-1.5 min-h-[44px] w-full rounded-lg border border-[#E3E7EC] bg-white px-3.5 py-2.5 text-sm"
                  >
                    <option value="">Select a giving range...</option>
                    <option value="Under $1,000">Under $1,000</option>
                    <option value="$1,000 - $5,000">$1,000 - $5,000</option>
                    <option value="$5,000 - $25,000">$5,000 - $25,000</option>
                    <option value="$25,000 - $100,000">$25,000 - $100,000</option>
                    <option value="$100,000+">$100,000+</option>
                  </select>
                </div>
              )}

              {inquiryType === "university" && (
                <div className="text-sm">
                  <label htmlFor="contact-university" className="block font-medium text-[#0E2A47]">
                    University and program *
                  </label>
                  <input
                    id="contact-university"
                    type="text"
                    autoComplete="organization"
                    value={universityAndProgram}
                    onChange={(e) => setUniversityAndProgram(e.target.value)}
                    placeholder="e.g. BYU Information Systems"
                    required
                    aria-invalid={Boolean(error && !universityAndProgram.trim())}
                    aria-describedby={error ? "contact-form-error" : undefined}
                    className="mt-1.5 min-h-[44px] w-full rounded-lg border border-[#E3E7EC] bg-white px-3.5 py-2.5 text-sm"
                  />
                </div>
              )}

              <fieldset>
                <legend className="text-sm font-medium text-[#0E2A47]">Pillars of interest *</legend>
                <div className="mt-2 flex flex-wrap gap-2">
                  {(["education", "basic-human-needs", "job-creation"] as PillarId[]).map((p) => (
                    <label
                      key={p}
                      htmlFor={`contact-pillar-${p}`}
                      className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-lg border border-[#E3E7EC] bg-[#F8FAFC] px-3.5 text-sm text-[#0E2A47]"
                    >
                      <input
                        id={`contact-pillar-${p}`}
                        type="checkbox"
                        checked={pillarsOfInterest.includes(p)}
                        onChange={() => togglePillar(p)}
                        className="h-4 w-4 accent-[#0D4F8B]"
                      />
                      <span>{PILLAR_LABELS[p]}</span>
                    </label>
                  ))}
                </div>
              </fieldset>

              <fieldset>
                <legend className="text-sm font-medium text-[#0E2A47]">Type of support *</legend>
                <div className="mt-2 flex flex-wrap gap-2">
                  {SUPPORT_OPTIONS.map((opt) => (
                    <label
                      key={opt}
                      htmlFor={`contact-support-${opt.replace(/\s+/g, "-")}`}
                      className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-lg border border-[#E3E7EC] bg-[#F8FAFC] px-3.5 text-sm capitalize text-[#0E2A47]"
                    >
                      <input
                        id={`contact-support-${opt.replace(/\s+/g, "-")}`}
                        type="checkbox"
                        checked={supportTypes.includes(opt)}
                        onChange={() => toggleSupport(opt)}
                        className="h-4 w-4 accent-[#0D4F8B]"
                      />
                      <span>{opt}</span>
                    </label>
                  ))}
                </div>
              </fieldset>

              <div className="text-sm">
                <label htmlFor="contact-message" className="block font-medium text-[#0E2A47]">
                  Message *
                </label>
                <textarea
                  id="contact-message"
                  rows={4}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="How can we help?"
                  required
                  aria-invalid={Boolean(error && !message.trim())}
                  aria-describedby={error ? "contact-form-error" : undefined}
                  className="mt-1.5 w-full rounded-lg border border-[#E3E7EC] bg-white px-3.5 py-2.5 text-sm"
                />
              </div>

              <div className="space-y-1 pt-1 text-sm">
                <label
                  htmlFor="contact-newsletter"
                  className="flex min-h-[44px] cursor-pointer items-center gap-2.5"
                >
                  <input
                    id="contact-newsletter"
                    type="checkbox"
                    checked={newsletterOptIn}
                    onChange={(e) => setNewsletterOptIn(e.target.checked)}
                    className="h-4 w-4 shrink-0 accent-[#0D4F8B]"
                  />
                  <span className="text-[#526273]">Send me quarterly field updates (optional)</span>
                </label>
                <label
                  htmlFor="contact-consent"
                  className="flex min-h-[44px] cursor-pointer items-center gap-2.5"
                >
                  <input
                    id="contact-consent"
                    type="checkbox"
                    checked={consentToContact}
                    onChange={(e) => setConsentToContact(e.target.checked)}
                    className="h-4 w-4 shrink-0 accent-[#0D4F8B]"
                    required
                    aria-invalid={Boolean(error && !consentToContact)}
                    aria-describedby={error ? "contact-form-error" : undefined}
                  />
                  <span className="text-[#0E2A47]">
                    I consent to SRCA storing this inquiry to respond to my request. *
                  </span>
                </label>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
                <p className="text-xs text-[#526273]">
                  We typically respond within 5 business days.
                </p>
                <button
                  type="submit"
                  disabled={submitting}
                  className="min-h-[44px] rounded-full bg-[#0D4F8B] px-7 py-2.5 text-sm font-semibold text-white hover:bg-[#093B6A] disabled:opacity-60 transition-colors cursor-pointer"
                >
                  {submitting ? "Sending..." : "Send message"}
                </button>
              </div>
            </form>
          </div>

          {/* Right: Sticky Leadership & Team Cards */}
          <div className="lg:sticky lg:top-24">
            <h2 className="font-serif-display text-2xl font-bold text-[#0E2A47] mb-5">
              Leadership &amp; team
            </h2>
            <div className="space-y-3.5">
              {leadershipContacts.map((person) => (
                <div
                  key={person.email}
                  className="flex items-center gap-4 rounded-xl border border-[#E3E7EC] bg-white p-5 shadow-2xs"
                >
                  {person.photo ? (
                    <img
                      src={person.photo}
                      alt={person.name}
                      width={160}
                      height={160}
                      loading="lazy"
                      decoding="async"
                      className="h-14 w-14 shrink-0 rounded-full object-cover border border-[#E3E7EC]"
                    />
                  ) : (
                    <div
                      aria-hidden="true"
                      className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-full border border-[#E3E7EC] text-sm font-bold tracking-wide ${person.badgeTone}`}
                    >
                      {person.initials}
                    </div>
                  )}
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-[#0E2A47]">{person.name}</p>
                    <p className="mt-0.5 text-xs text-[#526273]">{person.role}</p>
                    <a
                      href={`mailto:${person.email}`}
                      className="mt-1 inline-flex min-h-[32px] items-center truncate text-xs font-medium text-[#0D4F8B] hover:underline"
                    >
                      {person.email}
                    </a>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Bottom Organization Contact Grid (2 Regional Cards) */}
        <section className="mt-16 border-t border-[#E3E7EC] pt-14">
          <h2 className="font-serif-display text-2xl font-bold text-[#0E2A47]">
            Organization contact
          </h2>
          <div className="mt-6 grid gap-6 md:grid-cols-2">
            <div className="rounded-xl border border-[#E3E7EC] bg-white p-6 sm:p-7 space-y-4">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#0D4F8B]">
                Solomon Islands (Operations)
              </p>
              <dl className="space-y-3 text-sm">
                <div>
                  <dt className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#526273]">
                    Operations Office
                  </dt>
                  <dd className="mt-0.5 text-[#0E2A47]">{SRCA_ORGANIZATION.physicalAddress}</dd>
                </div>
                <div>
                  <dt className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#526273]">
                    Mailing Address
                  </dt>
                  <dd className="mt-0.5 text-[#0E2A47]">{SRCA_ORGANIZATION.postalAddress}</dd>
                </div>
                <div>
                  <dt className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#526273]">
                    Phone
                  </dt>
                  <dd className="mt-0.5 tabular-nums text-[#0E2A47]">
                    {SRCA_ORGANIZATION.phones.map((ph, idx) => (
                      <span key={ph}>
                        {idx > 0 && " · "}
                        <a
                          href={`tel:${ph.replace(/[^+\d]/g, "")}`}
                          className="font-medium text-[#0D4F8B] hover:underline"
                        >
                          {ph}
                        </a>
                      </span>
                    ))}
                  </dd>
                </div>
                <div>
                  <dt className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#526273]">
                    Email
                  </dt>
                  <dd className="mt-0.5">
                    <a
                      href={`mailto:${SRCA_ORGANIZATION.officialEmail}`}
                      className="font-medium text-[#0D4F8B] hover:underline"
                    >
                      {SRCA_ORGANIZATION.officialEmail}
                    </a>
                  </dd>
                </div>
              </dl>
            </div>

            <div className="rounded-xl border border-[#E3E7EC] bg-white p-6 sm:p-7 space-y-4">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#136F4A]">
                United States (Partner &amp; Board)
              </p>
              <dl className="space-y-3 text-sm">
                <div>
                  <dt className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#526273]">
                    501(c)(3) Funding Partner
                  </dt>
                  <dd className="mt-0.5 text-[#0E2A47]">
                    {ORCHARD_CHARITIES_990PF.name} (EIN {ORCHARD_CHARITIES_990PF.ein})
                  </dd>
                </div>
                <div>
                  <dt className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#526273]">
                    Location
                  </dt>
                  <dd className="mt-0.5 text-[#0E2A47]">
                    {ORCHARD_CHARITIES_990PF.cityState} · U.S. Board &amp; University Desk (Provo,
                    UT)
                  </dd>
                </div>
                <div>
                  <dt className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#526273]">
                    Phone
                  </dt>
                  <dd className="mt-0.5 tabular-nums">
                    <a href="tel:+18013611064" className="font-medium text-[#0D4F8B] hover:underline">
                      (801) 361-1064
                    </a>
                  </dd>
                </div>
                <div>
                  <dt className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#526273]">
                    Email
                  </dt>
                  <dd className="mt-0.5">
                    <a
                      href="mailto:contact@solomonriseandcare.com"
                      className="font-medium text-[#0D4F8B] hover:underline"
                    >
                      contact@solomonriseandcare.com
                    </a>
                  </dd>
                </div>
              </dl>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
