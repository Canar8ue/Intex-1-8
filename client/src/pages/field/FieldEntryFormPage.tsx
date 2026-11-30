import { FormEvent, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Mic } from "lucide-react";
import { usePrototype } from "../../context/PrototypeContext";
import { FieldEntry, PillarId } from "../../data/mockSrcaData";

export function FieldEntryFormPage() {
  const { isOfflineMode, addFieldEntryFromPwa } = usePrototype();
  const navigate = useNavigate();

  const [projectOrBusiness, setProjectOrBusiness] = useState("Honiara Digital Literacy Lab");
  const [province, setProvince] = useState<FieldEntry["province"]>("Guadalcanal");
  const [pillar, setPillar] = useState<PillarId>("education");
  const [entryType, setEntryType] = useState<FieldEntry["entryType"]>("people served");
  const [peopleServed, setPeopleServed] = useState(24);
  const [consentPersonName, setConsentPersonName] = useState("Rachel Tana");
  const [isMinor, setIsMinor] = useState(false);
  const [guardianName, setGuardianName] = useState("");
  const [note, setNote] = useState("");
  const [voiceActive, setVoiceActive] = useState(false);

  const simulateVoiceDictation = () => {
    setVoiceActive(true);
    setNote(
      "Visited evening computer training cohort. 24 students practiced offline spreadsheets; all solar inverters charged to 100%."
    );
  };

  const handleSave = (e: FormEvent) => {
    e.preventDefault();
    addFieldEntryFromPwa({
      projectOrBusiness,
      province,
      siteName: province === "Malaita" ? "Auki" : province === "Western Province" ? "Gizo" : "Honiara",
      pillar,
      entryType,
      date: new Date().toISOString().slice(0, 10),
      gps: "-9.4456, 159.9729",
      peopleServed,
      photoLabel: "field-capture.webp",
      photoCompressedKb: 92,
      consentPersonName,
      isMinor,
      guardianName: isMinor ? guardianName : undefined,
      note: note || "Routine project visit logged from Field PWA.",
      recordedBy: "S. Kere",
      queuedLocally: isOfflineMode,
      voiceNoteTranscript: voiceActive ? "Transcribed via Z.ai glm-asr" : undefined
    });
    navigate("/field");
  };

  return (
    <form onSubmit={handleSave} className="space-y-4 text-sm">
      <h1 className="text-lg font-bold text-[#141615]">Record Field Entry</h1>

      <label className="block">
        <span className="text-xs font-medium text-[#141615]">Project or business *</span>
        <select
          value={projectOrBusiness}
          onChange={(e) => setProjectOrBusiness(e.target.value)}
          className="mt-1 w-full rounded-md border border-[#DCDFD9] bg-white px-3 py-2 text-sm"
        >
          <option>Honiara Digital Literacy Lab</option>
          <option>Honiara Community Joinery</option>
          <option>Auki Solar &amp; Device Repair</option>
          <option>Gizo Clean Water Catchments</option>
        </select>
      </label>

      <div className="grid grid-cols-2 gap-3">
        <label className="block">
          <span className="text-xs font-medium text-[#141615]">Province *</span>
          <select
            value={province}
            onChange={(e) => setProvince(e.target.value as FieldEntry["province"])}
            className="mt-1 w-full rounded-md border border-[#DCDFD9] bg-white px-2.5 py-2 text-sm"
          >
            <option value="Guadalcanal">Guadalcanal</option>
            <option value="Malaita">Malaita</option>
            <option value="Western Province">Western Province</option>
            <option value="Isabel">Isabel</option>
          </select>
        </label>

        <label className="block">
          <span className="text-xs font-medium text-[#141615]">Pillar *</span>
          <select
            value={pillar}
            onChange={(e) => setPillar(e.target.value as PillarId)}
            className="mt-1 w-full rounded-md border border-[#DCDFD9] bg-white px-2.5 py-2 text-sm"
          >
            <option value="education">Education</option>
            <option value="basic-human-needs">Basic Human Needs</option>
            <option value="job-creation">Job Creation</option>
          </select>
        </label>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <label className="block">
          <span className="text-xs font-medium text-[#141615]">Entry type *</span>
          <select
            value={entryType}
            onChange={(e) => setEntryType(e.target.value as FieldEntry["entryType"])}
            className="mt-1 w-full rounded-md border border-[#DCDFD9] bg-white px-2.5 py-2 text-sm"
          >
            <option value="visit">Visit</option>
            <option value="people served">People served</option>
            <option value="business metrics">Business metrics</option>
            <option value="story">Story</option>
          </select>
        </label>

        <label className="block">
          <span className="text-xs font-medium text-[#141615]">People served *</span>
          <input
            type="number"
            min={0}
            value={peopleServed}
            onChange={(e) => setPeopleServed(Number(e.target.value))}
            className="mt-1 w-full rounded-md border border-[#DCDFD9] px-3 py-2 text-sm tabular-nums"
          />
        </label>
      </div>

      <div className="rounded-md bg-[#F7F7F5] p-3 text-xs text-[#4B5552] space-y-1">
        <p>GPS captured automatically: <strong className="text-[#141615] tabular-nums">-9.4456, 159.9729</strong></p>
        <p>Photo compression: <strong className="text-[#0E5A58]">1.8 MB → 92 KB WebP</strong></p>
      </div>

      <div className="space-y-2 rounded-md border border-[#DCDFD9] p-3">
        <label className="block">
          <span className="text-xs font-medium text-[#141615]">Consent recorded for person shown *</span>
          <input
            type="text"
            value={consentPersonName}
            onChange={(e) => setConsentPersonName(e.target.value)}
            required
            className="mt-1 w-full rounded-md border border-[#DCDFD9] px-3 py-2 text-sm"
          />
        </label>
        <label className="flex items-center gap-2 text-xs">
          <input
            type="checkbox"
            checked={isMinor}
            onChange={(e) => setIsMinor(e.target.checked)}
          />
          <span>Person shown is a minor (requires guardian consent)</span>
        </label>
        {isMinor && (
          <input
            type="text"
            placeholder="Guardian full name *"
            value={guardianName}
            onChange={(e) => setGuardianName(e.target.value)}
            required
            className="w-full rounded-md border border-[#DCDFD9] px-3 py-2 text-xs"
          />
        )}
      </div>

      <div>
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium text-[#141615]">Short visit note</span>
          <button
            type="button"
            onClick={simulateVoiceDictation}
            className="inline-flex items-center gap-1 text-xs font-medium text-[#0E5A58] hover:underline cursor-pointer"
          >
            <Mic className="h-3.5 w-3.5" />
            {isOfflineMode ? "Queue Voice Note (glm-asr)" : "Dictate via Z.ai glm-asr"}
          </button>
        </div>
        <textarea
          rows={3}
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="Summarize project progress or community feedback..."
          className="mt-1 w-full rounded-md border border-[#DCDFD9] px-3 py-2 text-sm"
        />
      </div>

      <button
        type="submit"
        className="w-full rounded-md bg-[#0E5A58] px-4 py-3 text-sm font-semibold text-white cursor-pointer"
      >
        {isOfflineMode ? "Save to Offline Queue" : "Submit to Admin Review"}
      </button>
    </form>
  );
}
