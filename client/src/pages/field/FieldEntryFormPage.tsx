import { ChangeEvent, FormEvent, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Camera, MapPin, Mic, ShieldAlert } from "lucide-react";
import { usePrototype } from "../../context/PrototypeContext";
import {
  FieldEntry,
  FieldTemplateType,
  PillarId,
  SRCA_FIELD_PROJECTS
} from "../../data/mockSrcaData";
import { compressImageFileToWebp } from "../../lib/imageCompress";

const TEMPLATES: {
  id: FieldTemplateType;
  label: string;
  defaultProject: string;
  pillar: PillarId;
  entryType: FieldEntry["entryType"];
}[] = [
  {
    id: "wash_build",
    label: "WASH Build",
    defaultProject: "Home WASH Stations (Honiara & Guadalcanal)",
    pillar: "basic-human-needs",
    entryType: "people served"
  },
  {
    id: "home_repair",
    label: "Home Repair",
    defaultProject: "Cyclone-Safe Home Repairs & Widow Support",
    pillar: "basic-human-needs",
    entryType: "visit"
  },
  {
    id: "p13_education",
    label: "P-13 School",
    defaultProject: "Church P-13 School Fees & Supplies",
    pillar: "education",
    entryType: "people served"
  },
  {
    id: "business_log",
    label: "Business Log",
    defaultProject: "Pilot 1: Café & Shave Ice Shop",
    pillar: "job-creation",
    entryType: "business metrics"
  }
];

const SITE_BY_PROVINCE: Record<FieldEntry["province"], string> = {
  Guadalcanal: "Honiara",
  Malaita: "Auki",
  Makira: "Kirakira",
  "Western Province": "Munda",
  Isabel: "Buala"
};

export function FieldEntryFormPage() {
  const { isOfflineMode, addFieldEntryFromPwa } = usePrototype();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const paramTemplate = searchParams.get("template") as FieldTemplateType | null;
  const initialTpl = TEMPLATES.find((t) => t.id === paramTemplate) ?? TEMPLATES[0];

  const [templateType, setTemplateType] = useState<FieldTemplateType>(initialTpl.id);
  const [projectOrBusiness, setProjectOrBusiness] = useState(initialTpl.defaultProject);
  const [province, setProvince] = useState<FieldEntry["province"]>("Guadalcanal");
  const [pillar, setPillar] = useState<PillarId>(initialTpl.pillar);
  const [entryType, setEntryType] = useState<FieldEntry["entryType"]>(initialTpl.entryType);

  // Core numeric counts
  const [peopleServed, setPeopleServed] = useState(5);
  const [waterSystemsBuilt, setWaterSystemsBuilt] = useState(1);
  const [employeesCount, setEmployeesCount] = useState(4);
  const [hoursWorked, setHoursWorked] = useState(32);
  const [monthlyRevenueSbd, setMonthlyRevenueSbd] = useState(1620);

  // Template-specific details
  const [washChecklist, setWashChecklist] = useState({
    tank: true,
    toilet: true,
    shower: true,
    sink: true
  });
  const [beneficiaryGroup, setBeneficiaryGroup] = useState("Widow household");
  const [cycloneBraced, setCycloneBraced] = useState(true);
  const [gradeBand, setGradeBand] = useState("Primary (Nursery–Standard 6)");
  const [p13Items, setP13Items] = useState({ fees: true, uniforms: true, books: true });

  // GPS
  const [gps, setGps] = useState("-9.4412, 159.9618");
  const [gpsStatus, setGpsStatus] = useState("Auto-defaulted to Honiara (-9.4412, 159.9618)");

  // Photos & Compression
  const [photoDataUrl, setPhotoDataUrl] = useState<string | undefined>();
  const [photoLabel, setPhotoLabel] = useState<string | undefined>();
  const [photoOriginalKb, setPhotoOriginalKb] = useState<number | undefined>();
  const [photoCompressedKb, setPhotoCompressedKb] = useState<number | undefined>();
  const [beforePhotoDataUrl, setBeforePhotoDataUrl] = useState<string | undefined>();
  const [beforePhotoKb, setBeforePhotoKb] = useState<number | undefined>();
  const [compressing, setCompressing] = useState(false);

  // Consent & Staff Attribution
  const [recordedBy, setRecordedBy] = useState("Honiara Field Officer");
  const [consentPersonName, setConsentPersonName] = useState("");
  const [consentConfirmed, setConsentConfirmed] = useState(false);
  const [isMinor, setIsMinor] = useState(false);
  const [guardianName, setGuardianName] = useState("");
  const [note, setNote] = useState("");
  const [voiceActive, setVoiceActive] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const selectTemplate = (nextId: FieldTemplateType) => {
    const found = TEMPLATES.find((t) => t.id === nextId);
    if (!found) return;
    setTemplateType(found.id);
    setProjectOrBusiness(found.defaultProject);
    setPillar(found.pillar);
    setEntryType(found.entryType);
    setError(null);
  };

  const handleCaptureGps = () => {
    if (typeof navigator === "undefined" || !navigator.geolocation) {
      setGpsStatus("Device GPS unavailable — using site coordinates.");
      return;
    }
    setGpsStatus("Reading device GPS...");
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const coords = `${pos.coords.latitude.toFixed(4)}, ${pos.coords.longitude.toFixed(4)}`;
        setGps(coords);
        setGpsStatus(`Captured live GPS (${Math.round(pos.coords.accuracy)}m accuracy)`);
      },
      () => {
        setGpsStatus("GPS signal unavailable indoors — retained regional coordinates.");
      },
      { timeout: 6000, maximumAge: 60000 }
    );
  };

  const handlePhotoChange = async (
    e: ChangeEvent<HTMLInputElement>,
    slot: "primary" | "before"
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setCompressing(true);
    setError(null);
    try {
      const compressed = await compressImageFileToWebp(file, 960, 145);
      if (slot === "before") {
        setBeforePhotoDataUrl(compressed.dataUrl);
        setBeforePhotoKb(compressed.compressedKb);
      } else {
        setPhotoDataUrl(compressed.dataUrl);
        setPhotoLabel(compressed.fileName);
        setPhotoOriginalKb(compressed.originalKb);
        setPhotoCompressedKb(compressed.compressedKb);
      }
    } catch {
      setError("Could not compress selected image. Please try a JPG or PNG photo.");
    } finally {
      setCompressing(false);
    }
  };

  const handleVoiceNote = () => {
    setVoiceActive(true);
    const presetByTpl: Record<FieldTemplateType, string> = {
      wash_build:
        "Installed 5,000L rainwater tank and concrete wash sink on elevated slab; family verified plumbing flow.",
      home_repair:
        "Completed cyclone tie-downs, new timber framing, and elevated porch steps for widow household.",
      p13_education:
        "Verified Church P-13 fee receipt, uniforms, and exercise books for enrolled students this term.",
      business_log:
        "Logged crew shift hours and daily SBD cash register totals; inventory restocked from local suppliers.",
      general: "Routine SRCA community visit completed and verified with local Relief Society liaison."
    };
    setNote(presetByTpl[templateType]);
  };

  const hasMediaOrStory =
    Boolean(photoDataUrl) || Boolean(beforePhotoDataUrl) || entryType === "story";

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    if (!recordedBy.trim()) {
      setError("Enter the field officer or crew lead name.");
      return;
    }
    if (hasMediaOrStory && (!consentPersonName.trim() || !consentConfirmed)) {
      setError("Record the consented person's name and confirm permission before saving photos or stories.");
      return;
    }
    if (isMinor && hasMediaOrStory && !guardianName.trim()) {
      setError("Guardian full name is mandatory for any photo or story involving a minor.");
      return;
    }

    setError(null);
    setSubmitting(true);

    const templateData: Record<string, unknown> =
      templateType === "wash_build"
        ? washChecklist
        : templateType === "home_repair"
          ? { beneficiaryGroup, cycloneBraced }
          : templateType === "p13_education"
            ? { gradeBand, ...p13Items }
            : { exchangeRateSbdPerUsd: 8.1 };

    try {
      await addFieldEntryFromPwa({
        templateType,
        projectOrBusiness,
        province,
        siteName: SITE_BY_PROVINCE[province],
        pillar,
        entryType,
        date: new Date().toISOString().slice(0, 10),
        gps,
        peopleServed: templateType === "business_log" ? employeesCount : peopleServed,
        waterSystemsBuilt: templateType === "wash_build" ? waterSystemsBuilt : 0,
        employeesCount: templateType === "business_log" ? employeesCount : 0,
        hoursWorked: templateType === "business_log" ? hoursWorked : 0,
        monthlyRevenueSbd: templateType === "business_log" ? monthlyRevenueSbd : 0,
        monthlyRevenueUsd:
          templateType === "business_log" ? Number((monthlyRevenueSbd / 8.1).toFixed(2)) : 0,
        templateData,
        photoLabel,
        photoCompressedKb,
        photoDataUrl,
        beforePhotoDataUrl,
        consentPersonName: consentPersonName.trim() || undefined,
        isMinor,
        guardianName: isMinor ? guardianName.trim() : undefined,
        note: note.trim() || `${projectOrBusiness} check-in logged via SRCA Field App.`,
        recordedBy: recordedBy.trim(),
        queuedLocally: isOfflineMode,
        voiceNoteTranscript: voiceActive ? "Drafted with Field Voice Assist" : undefined
      });
      navigate("/field");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="space-y-4 text-sm pb-4 min-w-0 max-w-full" noValidate>
      <div>
        <h1 className="text-lg font-bold text-[#111820]">Record Field Entry</h1>
        <p className="text-xs text-[#4E5D6C]">
          Compresses photos on device and queues cleanly offline in IndexedDB.
        </p>
      </div>

      {/* Template Pills */}
      <div className="flex flex-wrap gap-1.5" role="group" aria-label="Capture template">
        {TEMPLATES.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => selectTemplate(t.id)}
            className={`rounded-full border px-3 py-1 text-xs font-semibold cursor-pointer transition-colors ${
              templateType === t.id
                ? "border-[#0F4477] bg-[#0F4477] text-white"
                : "border-[#DCE6EF] bg-white text-[#4E5D6C] hover:bg-[#F7F9FB]"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {error && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-xl border border-[#B42318] bg-[#FEF3F2] p-3 text-xs text-[#B42318]"
        >
          <ShieldAlert className="h-4 w-4 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      <label className="block">
        <span className="text-xs font-semibold text-[#111820]">SRCA Project / Business *</span>
        <select
          value={projectOrBusiness}
          onChange={(e) => {
            const name = e.target.value;
            setProjectOrBusiness(name);
            const match = SRCA_FIELD_PROJECTS.find((p) => p.name === name);
            if (match) {
              setPillar(match.pillar);
              setProvince(match.defaultProvince);
            }
          }}
          className="mt-1 w-full rounded-lg border border-[#DCE6EF] bg-white px-3 py-2 text-xs font-medium text-[#111820]"
        >
          {SRCA_FIELD_PROJECTS.map((p) => (
            <option key={p.name} value={p.name}>
              {p.name}
            </option>
          ))}
        </select>
      </label>

      <div className="grid grid-cols-2 gap-3 min-w-0">
        <label className="block min-w-0">
          <span className="text-xs font-semibold text-[#111820]">Province *</span>
          <select
            value={province}
            onChange={(e) => setProvince(e.target.value as FieldEntry["province"])}
            className="mt-1 w-full min-w-0 rounded-lg border border-[#DCE6EF] bg-white px-2 py-2 text-xs"
          >
            <option value="Guadalcanal">Guadalcanal (Honiara)</option>
            <option value="Malaita">Malaita (Auki)</option>
            <option value="Makira">Makira / Ulawa</option>
            <option value="Western Province">Western Province</option>
            <option value="Isabel">Isabel</option>
          </select>
        </label>

        <label className="block min-w-0">
          <span className="text-xs font-semibold text-[#111820]">Entry Type *</span>
          <select
            value={entryType}
            onChange={(e) => setEntryType(e.target.value as FieldEntry["entryType"])}
            className="mt-1 w-full min-w-0 rounded-lg border border-[#DCE6EF] bg-white px-2 py-2 text-xs"
          >
            <option value="people served">People served</option>
            <option value="visit">Site visit</option>
            <option value="business metrics">Business metrics</option>
            <option value="story">Consented story</option>
          </select>
        </label>
      </div>

      {/* Adaptive Fields per Template */}
      {templateType === "wash_build" && (
        <div className="rounded-xl border border-[#D2E0EE] bg-[#F7F9FB] p-3 space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <label className="block">
              <span className="text-xs font-semibold text-[#111820]">WASH Stations</span>
              <input
                type="number"
                min={0}
                value={waterSystemsBuilt}
                onChange={(e) => setWaterSystemsBuilt(Number(e.target.value))}
                className="mt-1 w-full rounded-lg border border-[#DCE6EF] bg-white px-2.5 py-1.5 text-sm tabular-nums"
              />
            </label>
            <label className="block">
              <span className="text-xs font-semibold text-[#111820]">People Served *</span>
              <input
                type="number"
                min={0}
                value={peopleServed}
                onChange={(e) => setPeopleServed(Number(e.target.value))}
                className="mt-1 w-full rounded-lg border border-[#DCE6EF] bg-white px-2.5 py-1.5 text-sm tabular-nums"
              />
            </label>
          </div>
          <div className="flex flex-wrap gap-3 text-xs">
            {(["tank", "toilet", "shower", "sink"] as const).map((k) => (
              <label key={k} className="inline-flex items-center gap-1.5 capitalize cursor-pointer">
                <input
                  type="checkbox"
                  checked={washChecklist[k]}
                  onChange={(e) => setWashChecklist((p) => ({ ...p, [k]: e.target.checked }))}
                  className="accent-[#0F4477]"
                />
                <span>{k}</span>
              </label>
            ))}
          </div>
        </div>
      )}

      {templateType === "home_repair" && (
        <div className="rounded-xl border border-[#CBE2D6] bg-[#E8F4EE]/55 p-3 space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <label className="block">
              <span className="text-xs font-semibold text-[#111820]">Household Type</span>
              <select
                value={beneficiaryGroup}
                onChange={(e) => setBeneficiaryGroup(e.target.value)}
                className="mt-1 w-full rounded-lg border border-[#CBE2D6] bg-white px-2 py-1.5 text-xs"
              >
                <option>Widow household</option>
                <option>Elderly resident</option>
                <option>Single parent</option>
                <option>Family with disability</option>
              </select>
            </label>
            <label className="block">
              <span className="text-xs font-semibold text-[#111820]">Family Members</span>
              <input
                type="number"
                min={0}
                value={peopleServed}
                onChange={(e) => setPeopleServed(Number(e.target.value))}
                className="mt-1 w-full rounded-lg border border-[#CBE2D6] bg-white px-2.5 py-1.5 text-sm tabular-nums"
              />
            </label>
          </div>
          <label className="flex items-center gap-2 text-xs cursor-pointer">
            <input
              type="checkbox"
              checked={cycloneBraced}
              onChange={(e) => setCycloneBraced(e.target.checked)}
              className="accent-[#175C3E]"
            />
            <span>Cyclone-braced roof &amp; elevated timber piers completed</span>
          </label>
        </div>
      )}

      {templateType === "p13_education" && (
        <div className="rounded-xl border border-[#EFE0BC] bg-[#FBF5E6]/70 p-3 space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <label className="block">
              <span className="text-xs font-semibold text-[#111820]">School Level</span>
              <select
                value={gradeBand}
                onChange={(e) => setGradeBand(e.target.value)}
                className="mt-1 w-full rounded-lg border border-[#EFE0BC] bg-white px-2 py-1.5 text-xs"
              >
                <option>Primary (Nursery–Standard 6)</option>
                <option>Junior Secondary (Form 1–3)</option>
                <option>Senior Secondary (Form 4–7)</option>
                <option>BYU Pathway / Vocational</option>
              </select>
            </label>
            <label className="block">
              <span className="text-xs font-semibold text-[#111820]">Students Helped</span>
              <input
                type="number"
                min={0}
                value={peopleServed}
                onChange={(e) => setPeopleServed(Number(e.target.value))}
                className="mt-1 w-full rounded-lg border border-[#EFE0BC] bg-white px-2.5 py-1.5 text-sm tabular-nums"
              />
            </label>
          </div>
          <div className="flex flex-wrap gap-3 text-xs">
            {(["fees", "uniforms", "books"] as const).map((k) => (
              <label key={k} className="inline-flex items-center gap-1.5 capitalize cursor-pointer">
                <input
                  type="checkbox"
                  checked={p13Items[k]}
                  onChange={(e) => setP13Items((p) => ({ ...p, [k]: e.target.checked }))}
                  className="accent-[#946208]"
                />
                <span>P-13 {k}</span>
              </label>
            ))}
          </div>
        </div>
      )}

      {templateType === "business_log" && (
        <div className="rounded-xl border border-[#DCE6EF] bg-[#F7F9FB] p-3 space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <label className="block">
              <span className="text-xs font-semibold text-[#111820]">Employees Working</span>
              <input
                type="number"
                min={0}
                value={employeesCount}
                onChange={(e) => setEmployeesCount(Number(e.target.value))}
                className="mt-1 w-full rounded-lg border border-[#DCE6EF] bg-white px-2.5 py-1.5 text-sm tabular-nums"
              />
            </label>
            <label className="block">
              <span className="text-xs font-semibold text-[#111820]">Hours Worked</span>
              <input
                type="number"
                min={0}
                value={hoursWorked}
                onChange={(e) => setHoursWorked(Number(e.target.value))}
                className="mt-1 w-full rounded-lg border border-[#DCE6EF] bg-white px-2.5 py-1.5 text-sm tabular-nums"
              />
            </label>
          </div>
          <label className="block">
            <div className="flex justify-between text-xs">
              <span className="font-semibold text-[#111820]">Revenue (SBD)</span>
              <span className="text-[#0F4477] font-semibold tabular-nums">
                ≈ ${(monthlyRevenueSbd / 8.1).toFixed(0)} USD (8.1 CBSI)
              </span>
            </div>
            <input
              type="number"
              min={0}
              value={monthlyRevenueSbd}
              onChange={(e) => setMonthlyRevenueSbd(Number(e.target.value))}
              className="mt-1 w-full rounded-lg border border-[#DCE6EF] bg-white px-2.5 py-1.5 text-sm tabular-nums"
            />
          </label>
        </div>
      )}

      {/* Real GPS Capture */}
      <div className="rounded-xl border border-[#E2E8EE] bg-[#F7F9FB] p-3 text-xs space-y-1.5">
        <div className="flex items-center justify-between gap-2">
          <span className="font-semibold text-[#111820] tabular-nums">GPS: {gps}</span>
          <button
            type="button"
            onClick={handleCaptureGps}
            className="inline-flex items-center gap-1 rounded-full border border-[#0F4477] bg-white px-2.5 py-1 text-[11px] font-semibold text-[#0F4477] cursor-pointer"
          >
            <MapPin className="h-3 w-3" /> Update GPS
          </button>
        </div>
        <p className="text-[11px] text-[#4E5D6C]">{gpsStatus}</p>
      </div>

      {/* Real Photo Upload & Client-Side WebP Compression */}
      <div className="rounded-xl border border-[#E2E8EE] p-3 space-y-3 text-xs">
        <div className="flex items-center justify-between">
          <span className="font-semibold text-[#111820]">
            {templateType === "home_repair" ? "Photos (After & Optional Before)" : "Field Photo (WebP ≤ 145 KB)"}
          </span>
          {compressing && <span className="text-[#0F4477] font-medium">Compressing...</span>}
        </div>

        <label className="flex items-center justify-center gap-2 rounded-lg border border-dashed border-[#0F4477]/50 bg-[#E8F0F8]/40 px-3 py-2.5 font-semibold text-[#0F4477] cursor-pointer hover:bg-[#E8F0F8]/70">
          <Camera className="h-4 w-4" />
          <span>{photoDataUrl ? "Replace Primary Photo" : "Take / Choose Photo"}</span>
          <input
            type="file"
            accept="image/*"
            capture="environment"
            onChange={(e) => handlePhotoChange(e, "primary")}
            className="sr-only"
          />
        </label>

        {photoDataUrl && (
          <div className="flex items-center gap-3 rounded-lg bg-[#F7F9FB] p-2 border border-[#E2E8EE]">
            <img src={photoDataUrl} alt="Compressed preview" className="h-12 w-12 rounded object-cover" />
            <div className="min-w-0 text-[11px]">
              <p className="font-semibold text-[#111820] truncate">{photoLabel}</p>
              <p className="text-[#175C3E] font-medium tabular-nums">
                Compressed {photoOriginalKb} KB → {photoCompressedKb} KB WebP
              </p>
            </div>
          </div>
        )}

        {templateType === "home_repair" && (
          <div className="space-y-2 pt-1 border-t border-[#E2E8EE]">
            <label className="flex items-center justify-center gap-2 rounded-lg border border-dashed border-[#4E5D6C]/45 bg-[#F7F9FB] px-3 py-2 font-medium text-[#4E5D6C] cursor-pointer">
              <Camera className="h-3.5 w-3.5" />
              <span>{beforePhotoDataUrl ? "Replace Before Photo" : "Add Before Photo (Optional)"}</span>
              <input
                type="file"
                accept="image/*"
                capture="environment"
                onChange={(e) => handlePhotoChange(e, "before")}
                className="sr-only"
              />
            </label>
            {beforePhotoDataUrl && (
              <div className="flex items-center gap-2 text-[11px] text-[#175C3E]">
                <img src={beforePhotoDataUrl} alt="Before preview" className="h-10 w-10 rounded object-cover" />
                <span>Before photo compressed to {beforePhotoKb} KB WebP</span>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Consent & Attribution */}
      <div className="space-y-2.5 rounded-xl border border-[#E2E8EE] p-3 text-xs">
        <label className="block">
          <span className="font-semibold text-[#111820]">Recorded By (Staff / Crew Lead) *</span>
          <input
            type="text"
            value={recordedBy}
            onChange={(e) => setRecordedBy(e.target.value)}
            required
            className="mt-1 w-full rounded-lg border border-[#DCE6EF] px-3 py-1.5 text-xs"
          />
        </label>

        <label className="block">
          <span className="font-semibold text-[#111820]">
            Consented Person / Household Name {hasMediaOrStory ? "*" : "(optional)"}
          </span>
          <input
            type="text"
            value={consentPersonName}
            onChange={(e) => setConsentPersonName(e.target.value)}
            placeholder="e.g. Mary K. or Honiara WASH Crew"
            className="mt-1 w-full rounded-lg border border-[#DCE6EF] px-3 py-1.5 text-xs"
          />
        </label>

        {hasMediaOrStory && (
          <label className="flex items-start gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={consentConfirmed}
              onChange={(e) => setConsentConfirmed(e.target.checked)}
              className="mt-0.5 accent-[#0F4477]"
            />
            <span className="text-[#111820]">
              I confirm this person consented to share this photo/story on SRCA reports. *
            </span>
          </label>
        )}

        <label className="flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            checked={isMinor}
            onChange={(e) => setIsMinor(e.target.checked)}
            className="accent-[#946208]"
          />
          <span>Photo or story includes a minor (requires guardian consent)</span>
        </label>

        {isMinor && (
          <input
            type="text"
            placeholder="Guardian full name *"
            value={guardianName}
            onChange={(e) => setGuardianName(e.target.value)}
            className="w-full rounded-lg border border-[#946208] bg-[#FBF5E6]/50 px-3 py-1.5 text-xs"
          />
        )}
      </div>

      {/* Visit Note + Voice Assist */}
      <div>
        <div className="flex items-center justify-between text-xs">
          <span className="font-semibold text-[#111820]">Short Visit Note</span>
          <button
            type="button"
            onClick={handleVoiceNote}
            className="inline-flex items-center gap-1 font-semibold text-[#0F4477] hover:underline cursor-pointer"
          >
            <Mic className="h-3.5 w-3.5" />
            <span>Insert Field Voice Note</span>
          </button>
        </div>
        <textarea
          rows={3}
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="Condition observed, progress, or next crew step..."
          className="mt-1 w-full rounded-lg border border-[#DCE6EF] px-3 py-2 text-xs"
        />
      </div>

      <button
        type="submit"
        disabled={submitting || compressing}
        className="w-full rounded-full bg-[#0F4477] px-4 py-3 text-sm font-semibold text-white hover:bg-[#0B335A] disabled:opacity-50 cursor-pointer transition-colors"
      >
        {isOfflineMode
          ? "Save Offline to Device (IndexedDB)"
          : "Sync to Admin Review Queue"}
      </button>
    </form>
  );
}
