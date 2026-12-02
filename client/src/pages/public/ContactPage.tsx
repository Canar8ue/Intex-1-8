import { FormEvent, useEffect, useState } from "react";
import { useLocation, useSearchParams } from "react-router-dom";
import { usePrototype } from "../../context/PrototypeContext";
import { CrmInquiry, PILLAR_LABELS, PillarId } from "../../data/mockSrcaData";
import { SRCA_ORGANIZATION } from "../../data/solomonStatsData";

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

const LEADERSHIP_CONTACTS: {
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
    badgeTone: "bg-[#E8F0F8] text-[#0F4477]"
  },
  {
    name: "Devin Lindley",
    role: "Advisory & Financial Strategy (CFO, Skill Struck)",
    email: "contact@solomonriseandcare.com",
    initials: "DL",
    badgeTone: "bg-[#E8F0F8] text-[#0F4477]"
  },
  {
    name: "SR&C Honiara Office",
    role: "110 Local Employees · Field & WASH Operations",
    email: "field@solomonriseandcare.com",
    photo: "/images/team-honiara-officers.webp",
    initials: "HO",
    badgeTone: "bg-[#E8F4EE] text-[#175C3E]"
  },
  {
    name: "Austin Pence & Tanner Abbott",
    role: "University Partnerships & Systems Desk",
    email: "universities@solomonriseandcare.com",
    initials: "AP",
    badgeTone: "bg-[#E8F4EE] text-[#175C3E]"
  }
];

function parseValidInquiryType(raw: string | null): CrmInquiry["inquiryType"] {
  if (raw && ALLOWED_INQUIRY_TYPES.includes(raw as CrmInquiry["inquiryType"])) {
    return raw as CrmInquiry["inquiryType"];
  }
  return "donor";
}

export function ContactPage() {
  const [searchParams] = useSearchParams();
  const location = useLocation();
  const { submitInquiry, universityProblems } = usePrototype();

  const [inquiryType, setInquiryType] = useState<CrmInquiry["inquiryType"]>(() =>
    parseValidInquiryType(searchParams.get("type"))
  );
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [organizationAndRole, setOrganizationAndRole] = useState("");
  const [countryOrState, setCountryOrState] = useState("Utah, US");
  const [pillarsOfInterest, setPillarsOfInterest] = useState<PillarId[]>(["education"]);
  const [supportTypes, setSupportTypes] = useState<string[]>(["funding"]);
  const [givingRange, setGivingRange] = useState(
    searchParams.get("range") || "$1,000 - $5,000"
  );
  const [universityAndProgram, setUniversityAndProgram] = useState("");
  const [message, setMessage] = useState("");
  const [websiteHoneypot, setWebsiteHoneypot] = useState("");
  const [newsletterOptIn, setNewsletterOptIn] = useState(false);
  const [consentToContact, setConsentToContact] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submittedId, setSubmittedId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Sync inquiry type, smart pillar/support defaults, and prefilled problem text whenever URL searchParams change
  useEffect(() => {
    const nextType = parseValidInquiryType(searchParams.get("type"));
    const problemId = searchParams.get("problem");
    const pillarParam = searchParams.get("pillar") as PillarId | null;
    const rangeParam = searchParams.get("range");

    setInquiryType(nextType);
    if (rangeParam) setGivingRange(rangeParam);

    if (nextType === "university") {
      setSupportTypes(["student projects"]);
    } else if (nextType === "business") {
      setSupportTypes(["mentoring", "expertise"]);
    } else if (nextType === "volunteer/mentor") {
      setSupportTypes(["mentoring"]);
    } else {
      setSupportTypes(["funding"]);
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

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    if (!name.trim() || !EMAIL_REGEX.test(email.trim()) || !message.trim()) {
      setError("Please complete a valid name, email address, and message.");
      return;
    }
    if (!countryOrState.trim()) {
      setError("Please select your country or state.");
      return;
    }
    if (requiresOrg && !organizationAndRole.trim()) {
      setError("Please enter your organization or institution and role.");
      return;
    }
    if (inquiryType === "university" && !universityAndProgram.trim()) {
      setError("Please enter your university and academic program.");
      return;
    }
    if (pillarsOfInterest.length === 0 || supportTypes.length === 0) {
      setError("Select at least one pillar of interest and one type of support.");
      return;
    }
    if (!consentToContact) {
      setError("Consent to be contacted is required before submitting.");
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
      givingRange: inquiryType === "donor" || inquiryType === "funder" ? givingRange : undefined,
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
      setMessage("");
      setConsentToContact(false);
      setNewsletterOptIn(false);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-white">
      <div className="mx-auto max-w-7xl 2xl:max-w-[90rem] px-4 py-14 sm:px-6 lg:px-8 xl:px-12 xl:py-16">
        <header className="mx-auto max-w-2xl text-center pb-10 border-b border-[#E2E8EE]">
          <h1 className="text-3xl font-bold tracking-tight text-[#111820] sm:text-5xl">
            Contact SRCA
          </h1>
          <p className="mt-3 text-base text-[#4E5D6C]">
            <strong className="font-semibold text-[#111820]">We&apos;d love to hear from you.</strong>{" "}
            Donors, universities, business partners, or general inquiries.
          </p>
        </header>

        <div className="mt-12 grid gap-10 xl:gap-16 lg:grid-cols-[1.35fr_0.95fr] xl:grid-cols-[1.45fr_0.95fr] items-start">
          <div>
            <h2 className="text-xl font-bold text-[#111820] mb-4">Send us a message</h2>
            <form
              onSubmit={handleSubmit}
              className="rounded-2xl border border-[#E2E8EE] bg-white p-6 sm:p-8 space-y-4"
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
                  className="rounded-xl border border-[#175C3E] bg-[#E8F4EE] p-4 text-sm text-[#111820]"
                >
                  Thank you — inquiry reference <strong>{submittedId}</strong> has been received and
                  routed to our SRCA team. We aim to reply within 5 business days.
                </div>
              )}
              {error && (
                <div
                  role="alert"
                  className="rounded-xl border border-[#B42318] bg-[#FEF3F2] p-3.5 text-sm text-[#B42318]"
                >
                  {error}
                </div>
              )}

              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block text-sm">
                  <span className="font-medium text-[#111820]">Inquiry type *</span>
                  <select
                    value={inquiryType}
                    onChange={(e) => setInquiryType(e.target.value as CrmInquiry["inquiryType"])}
                    className="mt-1.5 w-full rounded-lg border border-[#E2E8EE] bg-white px-3.5 py-2.5 text-sm"
                  >
                    <option value="donor">Donor</option>
                    <option value="funder">Institutional Funder</option>
                    <option value="university">University</option>
                    <option value="business">Business</option>
                    <option value="volunteer/mentor">Volunteer &amp; Mentor</option>
                    <option value="other">Other</option>
                  </select>
                </label>

                <label className="block text-sm">
                  <span className="font-medium text-[#111820]">Country or state *</span>
                  <select
                    value={countryOrState}
                    onChange={(e) => setCountryOrState(e.target.value)}
                    required
                    className="mt-1.5 w-full rounded-lg border border-[#E2E8EE] bg-white px-3.5 py-2.5 text-sm"
                  >
                    {COUNTRY_STATE_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block text-sm">
                  <span className="font-medium text-[#111820]">Full name *</span>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Full name"
                    required
                    className="mt-1.5 w-full rounded-lg border border-[#E2E8EE] px-3.5 py-2.5 text-sm"
                  />
                </label>

                <label className="block text-sm">
                  <span className="font-medium text-[#111820]">Email *</span>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    required
                    className="mt-1.5 w-full rounded-lg border border-[#E2E8EE] px-3.5 py-2.5 text-sm"
                  />
                </label>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block text-sm">
                  <span className="font-medium text-[#111820]">Phone (optional)</span>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+1 (___) ___-____"
                    className="mt-1.5 w-full rounded-lg border border-[#E2E8EE] px-3.5 py-2.5 text-sm"
                  />
                </label>

                <label className="block text-sm">
                  <span className="font-medium text-[#111820]">
                    Organization and role {requiresOrg ? "*" : "(optional)"}
                  </span>
                  <input
                    type="text"
                    value={organizationAndRole}
                    onChange={(e) => setOrganizationAndRole(e.target.value)}
                    required={requiresOrg}
                    className="mt-1.5 w-full rounded-lg border border-[#E2E8EE] px-3.5 py-2.5 text-sm"
                  />
                </label>
              </div>

              {(inquiryType === "donor" || inquiryType === "funder") && (
                <label className="block text-sm">
                  <span className="font-medium text-[#111820]">Giving range *</span>
                  <select
                    value={givingRange}
                    onChange={(e) => setGivingRange(e.target.value)}
                    className="mt-1.5 w-full rounded-lg border border-[#E2E8EE] bg-white px-3.5 py-2.5 text-sm"
                  >
                    <option value="Under $1,000">Under $1,000</option>
                    <option value="$1,000 - $5,000">$1,000 - $5,000</option>
                    <option value="$5,000 - $25,000">$5,000 - $25,000</option>
                    <option value="$25,000 - $100,000">$25,000 - $100,000</option>
                    <option value="$100,000+">$100,000+</option>
                  </select>
                </label>
              )}

              {inquiryType === "university" && (
                <label className="block text-sm">
                  <span className="font-medium text-[#111820]">University and program *</span>
                  <input
                    type="text"
                    value={universityAndProgram}
                    onChange={(e) => setUniversityAndProgram(e.target.value)}
                    placeholder="e.g. BYU Information Systems"
                    required
                    className="mt-1.5 w-full rounded-lg border border-[#E2E8EE] px-3.5 py-2.5 text-sm"
                  />
                </label>
              )}

              <fieldset>
                <legend className="text-sm font-medium text-[#111820]">Pillars of interest *</legend>
                <div className="mt-2 flex flex-wrap gap-3">
                  {(["education", "basic-human-needs", "job-creation"] as PillarId[]).map((p) => (
                    <label key={p} className="inline-flex items-center gap-2 text-sm text-[#111820]">
                      <input
                        type="checkbox"
                        checked={pillarsOfInterest.includes(p)}
                        onChange={() => togglePillar(p)}
                        className="accent-[#0F4477]"
                      />
                      <span>{PILLAR_LABELS[p]}</span>
                    </label>
                  ))}
                </div>
              </fieldset>

              <fieldset>
                <legend className="text-sm font-medium text-[#111820]">Type of support *</legend>
                <div className="mt-2 flex flex-wrap gap-3">
                  {SUPPORT_OPTIONS.map((opt) => (
                    <label key={opt} className="inline-flex items-center gap-2 text-sm capitalize text-[#111820]">
                      <input
                        type="checkbox"
                        checked={supportTypes.includes(opt)}
                        onChange={() => toggleSupport(opt)}
                        className="accent-[#0F4477]"
                      />
                      <span>{opt}</span>
                    </label>
                  ))}
                </div>
              </fieldset>

              <label className="block text-sm">
                <span className="font-medium text-[#111820]">Message *</span>
                <textarea
                  rows={4}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="How can we collaborate?"
                  required
                  className="mt-1.5 w-full rounded-lg border border-[#E2E8EE] px-3.5 py-2.5 text-sm"
                />
              </label>

              <div className="space-y-2 pt-1 text-sm">
                <label className="flex items-start gap-2.5">
                  <input
                    type="checkbox"
                    checked={newsletterOptIn}
                    onChange={(e) => setNewsletterOptIn(e.target.checked)}
                    className="mt-1 accent-[#0F4477]"
                  />
                  <span className="text-[#4E5D6C]">Send me quarterly field updates (optional)</span>
                </label>
                <label className="flex items-start gap-2.5">
                  <input
                    type="checkbox"
                    checked={consentToContact}
                    onChange={(e) => setConsentToContact(e.target.checked)}
                    className="mt-1 accent-[#0F4477]"
                    required
                  />
                  <span className="text-[#111820]">
                    I consent to SRCA storing this inquiry to respond to my request. *
                  </span>
                </label>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
                <p className="text-xs text-[#4E5D6C]">We reply within 5 business days.</p>
                <button
                  type="submit"
                  disabled={submitting}
                  className="rounded-full bg-[#0F4477] px-7 py-2.5 text-sm font-medium text-white hover:bg-[#0B335A] disabled:opacity-60 transition-colors cursor-pointer"
                >
                  {submitting ? "Sending..." : "Send message"}
                </button>
              </div>
            </form>
          </div>

          <div className="space-y-4">
            <h2 className="text-xl font-bold text-[#111820]">Leadership &amp; team</h2>
            <div className="space-y-3">
              {LEADERSHIP_CONTACTS.map((person) => (
                <div
                  key={person.email}
                  className="flex items-center gap-4 rounded-2xl border border-[#E2E8EE] bg-white p-4"
                >
                  {person.photo ? (
                    <img
                      src={person.photo}
                      alt={person.name}
                      width={160}
                      height={160}
                      loading="lazy"
                      decoding="async"
                      className="h-12 w-12 shrink-0 rounded-full object-cover border border-[#E2E8EE]"
                    />
                  ) : (
                    <div
                      aria-hidden="true"
                      className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-[#E2E8EE] text-xs font-bold tracking-wide ${person.badgeTone}`}
                    >
                      {person.initials}
                    </div>
                  )}
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-[#111820]">{person.name}</p>
                    <p className="text-xs text-[#4E5D6C]">{person.role}</p>
                    <a
                      href={`mailto:${person.email}`}
                      className="mt-0.5 block truncate text-xs font-medium text-[#0F4477] hover:underline"
                    >
                      {person.email}
                    </a>
                  </div>
                </div>
              ))}
            </div>

            <div className="rounded-2xl border border-[#E2E8EE] bg-[#F7F9FB] p-5 text-sm space-y-2">
              <p className="font-bold text-[#111820]">Organization Offices</p>
              <p className="text-xs text-[#4E5D6C]">
                <strong className="text-[#111820]">Honiara Office:</strong>{" "}
                {SRCA_ORGANIZATION.physicalAddress}
              </p>
              <p className="text-xs text-[#4E5D6C]">
                <strong className="text-[#111820]">Mailing:</strong> {SRCA_ORGANIZATION.postalAddress}
              </p>
              <p className="text-xs text-[#4E5D6C] tabular-nums">
                <strong className="text-[#111820]">Phone:</strong>{" "}
                {SRCA_ORGANIZATION.phones.join(" · ")}
              </p>
              <p className="text-xs text-[#4E5D6C]">
                <strong className="text-[#111820]">Direct Office Email:</strong>{" "}
                <a
                  href={`mailto:${SRCA_ORGANIZATION.officialEmail}`}
                  className="font-medium text-[#0F4477] hover:underline"
                >
                  {SRCA_ORGANIZATION.officialEmail}
                </a>
              </p>
              <p className="text-xs text-[#4E5D6C]">
                <strong className="text-[#111820]">U.S. Board &amp; University Desk:</strong> Provo,
                Utah
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
