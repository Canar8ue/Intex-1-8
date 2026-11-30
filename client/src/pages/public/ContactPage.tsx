import { FormEvent, useState } from "react";
import { useLocation, useSearchParams } from "react-router-dom";
import { usePrototype } from "../../context/PrototypeContext";
import { CrmInquiry, PILLAR_LABELS, PillarId } from "../../data/mockSrcaData";

const SUPPORT_OPTIONS = ["funding", "student projects", "mentoring", "expertise", "in-kind"];

export function ContactPage() {
  const [searchParams] = useSearchParams();
  const location = useLocation();
  const { submitInquiry } = usePrototype();

  const initialType = (searchParams.get("type") as CrmInquiry["inquiryType"]) || "donor";
  const initialProblem = searchParams.get("problem");

  const [inquiryType, setInquiryType] = useState<CrmInquiry["inquiryType"]>(initialType);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [organizationAndRole, setOrganizationAndRole] = useState("");
  const [countryOrState, setCountryOrState] = useState("Utah, US");
  const [pillarsOfInterest, setPillarsOfInterest] = useState<PillarId[]>(["education"]);
  const [supportTypes, setSupportTypes] = useState<string[]>(["funding"]);
  const [givingRange, setGivingRange] = useState("$1,000 - $5,000");
  const [universityAndProgram, setUniversityAndProgram] = useState("");
  const [message, setMessage] = useState(
    initialProblem ? `Applying for University Problem ${initialProblem}: ` : ""
  );
  const [newsletterOptIn, setNewsletterOptIn] = useState(false);
  const [consentToContact, setConsentToContact] = useState(false);
  const [submittedId, setSubmittedId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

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

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) {
      setError("Please complete all required name, email, and message fields.");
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

    const created = submitInquiry({
      inquiryType,
      name,
      email,
      phone: phone || undefined,
      organizationAndRole: organizationAndRole || undefined,
      countryOrState,
      pillarsOfInterest,
      supportTypes,
      givingRange: inquiryType === "donor" || inquiryType === "funder" ? givingRange : undefined,
      universityAndProgram: inquiryType === "university" ? universityAndProgram : undefined,
      message,
      newsletterOptIn,
      consentToContact,
      sourcePage: `${location.pathname}${location.search}`
    });
    setSubmittedId(created.id);
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 grid gap-10 lg:grid-cols-[0.9fr_1.4fr]">
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-[#141615]">Contact SRCA</h1>
          <p className="mt-2 text-sm text-[#4B5552]">
            Inquiries enter the staff CRM with an automatic confirmation email and human review.
          </p>
        </div>
        <div className="rounded-lg border border-[#DCDFD9] bg-[#F7F7F5] p-5 space-y-2 text-sm">
          <p className="font-semibold text-[#141615]">Named Program Contacts</p>
          <p className="text-[#4B5552]">Tanner Abbott — Donors &amp; U.S. Board</p>
          <p className="text-[#4B5552]">Austin Pence — University Partnerships</p>
          <p className="text-[#4B5552]">Samuel Kere — Solomon Islands Field Operations</p>
        </div>
      </div>

      <form
        onSubmit={handleSubmit}
        className="rounded-lg border border-[#DCDFD9] bg-white p-6 space-y-4"
        noValidate
      >
        {submittedId && (
          <div
            role="status"
            className="rounded-md border border-[#0E5A58] bg-[#E8F2F1] p-4 text-sm text-[#141615]"
          >
            Inquiry <strong>{submittedId}</strong> recorded in the Admin CRM. You can inspect it
            immediately inside <span className="font-medium">/admin/crm</span>.
          </div>
        )}
        {error && (
          <div
            role="alert"
            className="rounded-md border border-[#B42318] bg-[#FEF3F2] p-3 text-sm text-[#B42318]"
          >
            {error}
          </div>
        )}

        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block text-sm">
            <span className="font-medium text-[#141615]">Inquiry type *</span>
            <select
              value={inquiryType}
              onChange={(e) => setInquiryType(e.target.value as CrmInquiry["inquiryType"])}
              className="mt-1 w-full rounded-md border border-[#DCDFD9] bg-white px-3 py-2 text-sm"
            >
              <option value="donor">Donor</option>
              <option value="funder">Institutional Funder</option>
              <option value="university">University</option>
              <option value="business">Business</option>
              <option value="volunteer/mentor">Volunteer / Mentor</option>
              <option value="other">Other</option>
            </select>
          </label>

          <label className="block text-sm">
            <span className="font-medium text-[#141615]">Country / state *</span>
            <input
              type="text"
              value={countryOrState}
              onChange={(e) => setCountryOrState(e.target.value)}
              required
              className="mt-1 w-full rounded-md border border-[#DCDFD9] px-3 py-2 text-sm"
            />
          </label>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block text-sm">
            <span className="font-medium text-[#141615]">Full name *</span>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              className="mt-1 w-full rounded-md border border-[#DCDFD9] px-3 py-2 text-sm"
            />
          </label>

          <label className="block text-sm">
            <span className="font-medium text-[#141615]">Email *</span>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="mt-1 w-full rounded-md border border-[#DCDFD9] px-3 py-2 text-sm"
            />
          </label>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block text-sm">
            <span className="font-medium text-[#141615]">Phone (optional)</span>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="mt-1 w-full rounded-md border border-[#DCDFD9] px-3 py-2 text-sm"
            />
          </label>

          <label className="block text-sm">
            <span className="font-medium text-[#141615]">Organization and role</span>
            <input
              type="text"
              value={organizationAndRole}
              onChange={(e) => setOrganizationAndRole(e.target.value)}
              className="mt-1 w-full rounded-md border border-[#DCDFD9] px-3 py-2 text-sm"
            />
          </label>
        </div>

        {(inquiryType === "donor" || inquiryType === "funder") && (
          <label className="block text-sm">
            <span className="font-medium text-[#141615]">Giving range *</span>
            <select
              value={givingRange}
              onChange={(e) => setGivingRange(e.target.value)}
              className="mt-1 w-full rounded-md border border-[#DCDFD9] bg-white px-3 py-2 text-sm"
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
            <span className="font-medium text-[#141615]">University and program *</span>
            <input
              type="text"
              value={universityAndProgram}
              onChange={(e) => setUniversityAndProgram(e.target.value)}
              placeholder="e.g. BYU Information Systems"
              className="mt-1 w-full rounded-md border border-[#DCDFD9] px-3 py-2 text-sm"
            />
          </label>
        )}

        <fieldset>
          <legend className="text-sm font-medium text-[#141615]">Pillars of interest *</legend>
          <div className="mt-2 flex flex-wrap gap-3">
            {(["education", "basic-human-needs", "job-creation"] as PillarId[]).map((p) => (
              <label key={p} className="inline-flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={pillarsOfInterest.includes(p)}
                  onChange={() => togglePillar(p)}
                />
                <span>{PILLAR_LABELS[p]}</span>
              </label>
            ))}
          </div>
        </fieldset>

        <fieldset>
          <legend className="text-sm font-medium text-[#141615]">Type of support *</legend>
          <div className="mt-2 flex flex-wrap gap-3">
            {SUPPORT_OPTIONS.map((opt) => (
              <label key={opt} className="inline-flex items-center gap-2 text-sm capitalize">
                <input
                  type="checkbox"
                  checked={supportTypes.includes(opt)}
                  onChange={() => toggleSupport(opt)}
                />
                <span>{opt}</span>
              </label>
            ))}
          </div>
        </fieldset>

        <label className="block text-sm">
          <span className="font-medium text-[#141615]">Message *</span>
          <textarea
            rows={4}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            required
            className="mt-1 w-full rounded-md border border-[#DCDFD9] px-3 py-2 text-sm"
          />
        </label>

        <div className="space-y-2 pt-1 text-sm">
          <label className="flex items-start gap-2">
            <input
              type="checkbox"
              checked={newsletterOptIn}
              onChange={(e) => setNewsletterOptIn(e.target.checked)}
              className="mt-1"
            />
            <span className="text-[#4B5552]">Send me quarterly field updates (optional)</span>
          </label>
          <label className="flex items-start gap-2">
            <input
              type="checkbox"
              checked={consentToContact}
              onChange={(e) => setConsentToContact(e.target.checked)}
              className="mt-1"
              required
            />
            <span className="text-[#141615]">
              I consent to SRCA storing this inquiry to respond to my request. *
            </span>
          </label>
        </div>

        <button
          type="submit"
          className="rounded-md bg-[#0E5A58] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#0A4341] cursor-pointer"
        >
          Submit inquiry
        </button>
      </form>
    </div>
  );
}
