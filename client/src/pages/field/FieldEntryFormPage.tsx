import {
  Camera,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  MapPin,
  Mic,
  Minus,
  Plus,
  Send,
  ShieldAlert,
  Square,
  Trash2,
} from "lucide-react";
import { type ChangeEvent, useEffect, useRef, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { usePrototype } from "../../context/PrototypeContext";
import {
  FieldEntry,
  FieldTemplateType,
  PillarId,
  SRCA_FIELD_PROJECTS,
} from "../../data/mockSrcaData";
import { FIELD_STRINGS } from "../../lib/fieldI18n";
import { convertAudioBlobToWavDataUrl } from "../../lib/audioWavEncoder";
import { isDemoIframePreview } from "../../lib/demoWalkthroughBridge";
import { compressImageFileToWebp, createSampleTestWebp } from "../../lib/imageCompress";

type WizardStep = 1 | 2 | 3;
type FieldProvince = FieldEntry["province"];

interface VoiceExtractedDraft {
  templateType: FieldTemplateType;
  province: FieldProvince;
  location: string;
  beneficiaries: number;
  monthlyRevenueSbd?: number;
  templateData: Record<string, string | number | boolean>;
  minorPresent: boolean;
  summaryNotes: string;
}

const ISLAND_CHIPS: Array<{ label: string; province: FieldProvince; siteName: string }> = [
  { label: "Honiara", province: "Guadalcanal", siteName: "Honiara" },
  { label: "Auki", province: "Malaita", siteName: "Auki" },
  { label: "Kirakira", province: "Makira", siteName: "Kirakira" },
  { label: "Ulawa", province: "Makira", siteName: "Ulawa" },
  { label: "Gizo", province: "Western Province", siteName: "Gizo" },
];

const WATER_SOURCES = ["Borehole", "Rainwater tank", "Gravity tap", "Sanitation block"];
const REPAIR_TYPES = ["Roof & structural", "Sanitation & drainage", "Full rebuild"];
const SCHOOL_TOPICS = [
  "Literacy & reading",
  "Mathematics tutoring",
  "Uniform & supply support",
  "Parent workshop",
];

function defaultProjectForTemplate(tpl: FieldTemplateType, province?: FieldProvince): string {
  if (province) {
    const exactMatch = SRCA_FIELD_PROJECTS.find(
      (p) => p.template === tpl && p.defaultProvince === province
    );
    if (exactMatch) return exactMatch.name;
    if (tpl === "wash_build" && province !== "Guadalcanal") {
      const outer = SRCA_FIELD_PROJECTS.find((p) => p.name.includes("Outer-Island"));
      if (outer) return outer.name;
    }
  }
  const found = SRCA_FIELD_PROJECTS.find((p) => p.template === tpl);
  return found ? found.name : SRCA_FIELD_PROJECTS[0].name;
}

function defaultEntryTypeForTemplate(tpl: FieldTemplateType): FieldEntry["entryType"] {
  if (tpl === "business_log") return "business metrics";
  if (tpl === "p13_education" || tpl === "wash_build") return "people served";
  return "visit";
}

function solomonTodayIso(): string {
  try {
    return new Intl.DateTimeFormat("en-CA", {
      timeZone: "Pacific/Guadalcanal"
    }).format(new Date());
  } catch {
    return new Date().toISOString().slice(0, 10);
  }
}

function pillarForTemplate(tpl: FieldTemplateType): PillarId {
  if (tpl === "p13_education") return "education";
  if (tpl === "business_log") return "job-creation";
  return "basic-human-needs";
}

function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve(String(reader.result || ""));
    reader.onerror = () => reject(new Error("Could not read recording"));
    reader.readAsDataURL(blob);
  });
}

function offlineFallbackExtract(text: string, hint: FieldTemplateType): VoiceExtractedDraft {
  const lower = text.toLowerCase();
  const tpl: FieldTemplateType = /\b(water|wara|wash|borehole|baehol|tank|tap|toilet)\b/.test(lower)
    ? "wash_build"
    : /\b(roof|rufu|haus|repair|fiksim|storm)\b/.test(lower)
      ? "home_repair"
      : /\b(school|skul|student|pikinini|book|uniform)\b/.test(lower)
        ? "p13_education"
        : /\b(business|bisnis|shop|sop|solar|sbd|selen|money|sales)\b/.test(lower)
          ? "business_log"
          : hint;
  const chip =
    ISLAND_CHIPS.find((c) => lower.includes(c.label.toLowerCase())) || ISLAND_CHIPS[0];
  const benContextMatch = text.match(
    /\b(\d{1,4})\s+(?:people|persons|families|famelis|students|children|kids|pikinini|pipol|households|villagers)\b/i
  );
  const benMatch = benContextMatch || text.match(/\b(\d{1,4})\b/);
  const sbdMatch = text.match(/\bsbd\s*(\d{2,6})|(\d{2,6})\s*sbd/i);
  const beneficiaries = benMatch ? Math.max(1, Math.min(2000, Number(benMatch[1]))) : 1;
  const sbdRaw = sbdMatch ? Number(sbdMatch[1] || sbdMatch[2]) : undefined;
  return {
    templateType: tpl,
    province: chip.province,
    location: chip.siteName,
    beneficiaries,
    ...(sbdRaw ? { monthlyRevenueSbd: sbdRaw } : {}),
    templateData: {},
    minorPresent: /\b(child|children|student|pikinini|school|skul)\b/.test(lower),
    summaryNotes: text.trim(),
  };
}

export function FieldEntryFormPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const {
    isOfflineMode,
    role,
    fieldLang,
    currentFieldAccount,
    fieldEntries,
    addFieldEntryFromPwa,
  } = usePrototype();

  const t = FIELD_STRINGS[fieldLang];
  const initialTemplate = (searchParams.get("template") as FieldTemplateType) || "wash_build";
  const startedFromVoice = searchParams.get("voice") === "1";
  const demoVoiceSample =
    isDemoIframePreview() && searchParams.get("demoVoiceSample") === "1";
  const fixEntryId = searchParams.get("fix");
  const fixEntry = fixEntryId ? fieldEntries.find((e) => e.id === fixEntryId) : undefined;

  const defaultIsland = fixEntry?.siteName || currentFieldAccount?.defaultIsland || "Honiara";
  const defaultProv: FieldProvince =
    fixEntry?.province || currentFieldAccount?.defaultProvince || "Guadalcanal";

  const [step, setStep] = useState<WizardStep>(startedFromVoice ? 2 : 1);
  const [templateType, setTemplateType] = useState<FieldTemplateType>(
    fixEntry?.templateType || initialTemplate
  );
  const [showCategorySwitcher, setShowCategorySwitcher] = useState(false);
  const [projectOrBusiness, setProjectOrBusiness] = useState<string>(
    fixEntry?.projectOrBusiness ||
      defaultProjectForTemplate(fixEntry?.templateType || initialTemplate, defaultProv)
  );
  const [projectManuallyChosen, setProjectManuallyChosen] = useState(
    Boolean(fixEntry?.projectOrBusiness)
  );
  const [showMoreDetails, setShowMoreDetails] = useState(false);

  const [selectedChip, setSelectedChip] = useState<string>(() => {
    const target = defaultIsland.toLowerCase();
    const match = ISLAND_CHIPS.find((c) => target.includes(c.label.toLowerCase()));
    return match ? match.label : "Other";
  });
  const [province, setProvince] = useState<FieldProvince>(defaultProv);
  const [siteName, setSiteName] = useState<string>(defaultIsland);

  const [peopleServed, setPeopleServed] = useState<number>(fixEntry?.peopleServed ?? 1);
  const [waterSystemsBuilt, setWaterSystemsBuilt] = useState<number>(
    fixEntry?.waterSystemsBuilt ?? 1
  );
  const [employeesCount, setEmployeesCount] = useState<number>(fixEntry?.employeesCount ?? 1);
  const [hoursWorked, setHoursWorked] = useState<number>(fixEntry?.hoursWorked ?? 2);
  const [visitDate, setVisitDate] = useState<string>(
    fixEntry?.date && /^\d{4}-\d{2}-\d{2}/.test(fixEntry.date)
      ? fixEntry.date.slice(0, 10)
      : solomonTodayIso()
  );
  const [entryType, setEntryType] = useState<FieldEntry["entryType"]>(
    fixEntry?.entryType || defaultEntryTypeForTemplate(fixEntry?.templateType || initialTemplate)
  );
  const [monthlyRevenueSbd, setMonthlyRevenueSbd] = useState<number>(
    fixEntry?.monthlyRevenueUsd ? Math.round(fixEntry.monthlyRevenueUsd * 8.1) : 500
  );

  // Template specifics
  const [waterSource, setWaterSource] = useState<string>("Borehole");
  const [pumpFlowTested, setPumpFlowTested] = useState<boolean>(true);
  const [repairWorkType, setRepairWorkType] = useState<string>("Roof & structural");
  const [childrenInHousehold, setChildrenInHousehold] = useState<boolean>(false);
  const [schoolTopic, setSchoolTopic] = useState<string>("Literacy & reading");
  const [suppliesGiven, setSuppliesGiven] = useState<boolean>(true);
  const [enterpriseName, setEnterpriseName] = useState<string>("Community solar enterprise");

  // GPS
  const [gps, setGps] = useState<string>(`${defaultProv} site`);
  const [gpsLocked, setGpsLocked] = useState<boolean>(false);

  // Step 2: Voice + Photo
  const [isRecording, setIsRecording] = useState(false);
  const [recordSeconds, setRecordSeconds] = useState(0);
  const [isProcessingVoice, setIsProcessingVoice] = useState(false);
  const [voiceTranscript, setVoiceTranscript] = useState<string>(
    demoVoiceSample
      ? "Mifala fixim wara borehole lo Auki fo 24 households. Flow hem gud tumas."
      : ""
  );
  const [voiceDraft, setVoiceDraft] = useState<VoiceExtractedDraft | null>(
    demoVoiceSample
      ? {
          templateType: "wash_build",
          province: "Malaita",
          location: "Auki",
          beneficiaries: 24,
          templateData: { waterSource: "Borehole", pumpFlowTested: true },
          minorPresent: false,
          summaryNotes: "Repaired Auki community borehole serving 24 households; clean water flow verified."
        }
      : null
  );
  const [voiceAppliedBanner, setVoiceAppliedBanner] = useState(false);
  const [offlineVoiceAudio, setOfflineVoiceAudio] = useState<{
    dataUrl: string;
    mimeType: string;
  } | null>(null);
  const [voiceError, setVoiceError] = useState<string | null>(null);
  const [showTextVoiceHelper, setShowTextVoiceHelper] = useState(false);
  const [manualVoiceText, setManualVoiceText] = useState("");
  const [note, setNote] = useState<string>(fixEntry?.note || "");

  const [photoDataUrl, setPhotoDataUrl] = useState<string | undefined>(undefined);
  const [photoKb, setPhotoKb] = useState<number>(0);
  const [beforePhotoDataUrl, setBeforePhotoDataUrl] = useState<string | undefined>(undefined);
  const [beforePhotoKb, setBeforePhotoKb] = useState<number>(0);
  const [compressingPhoto, setCompressingPhoto] = useState(false);

  // Step 3: Photo Permission (affirmative opt-in by default)
  const [personInPhoto, setPersonInPhoto] = useState<boolean>(
    (fixEntry?.templateType || initialTemplate) === "p13_education"
  );
  const [consentGiven, setConsentGiven] = useState<boolean>(Boolean(fixEntry?.consentPersonName));
  const [consentPersonName, setConsentPersonName] = useState<string>(
    fixEntry?.consentPersonName || ""
  );
  const [isMinor, setIsMinor] = useState<boolean>(
    (fixEntry?.templateType || initialTemplate) === "p13_education"
  );
  const [guardianName, setGuardianName] = useState<string>(fixEntry?.guardianName || "");
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [photoError, setPhotoError] = useState<string | null>(null);
  const [submittedResult, setSubmittedResult] = useState<{
    savedOffline: boolean;
    syncedImmediate: boolean;
  } | null>(null);

  const topRef = useRef<HTMLDivElement | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const recordTimerRef = useRef<number | null>(null);

  // Clean up mic stream/recorder/timer on unmount
  useEffect(() => {
    return () => {
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== "inactive") {
        mediaRecorderRef.current.stop();
      }
      if (mediaStreamRef.current) {
        mediaStreamRef.current.getTracks().forEach((tr) => tr.stop());
      }
      if (recordTimerRef.current) {
        window.clearInterval(recordTimerRef.current);
      }
    };
  }, []);

  // Ensure every step switch starts cleanly at top of screen without scrolling ancestor iframes
  useEffect(() => {
    requestAnimationFrame(() => {
      window.scrollTo(0, 0);
      document.documentElement.scrollTop = 0;
    });
  }, [step]);

  useEffect(() => {
    if (typeof navigator === "undefined" || !("geolocation" in navigator)) return;
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setGps(`${pos.coords.latitude.toFixed(4)}, ${pos.coords.longitude.toFixed(4)}`);
        setGpsLocked(true);
      },
      () => {
        setGps(`${province} site`);
      },
      { enableHighAccuracy: false, timeout: 4000, maximumAge: 60_000 }
    );
  }, []);

  const handleTemplateSwitch = (tpl: FieldTemplateType) => {
    setTemplateType(tpl);
    setEntryType(defaultEntryTypeForTemplate(tpl));
    setShowCategorySwitcher(false);
    if (!projectManuallyChosen) {
      setProjectOrBusiness(defaultProjectForTemplate(tpl, province));
    }
    if (tpl === "p13_education") {
      setIsMinor(true);
      setPersonInPhoto(true);
    } else {
      setIsMinor(false);
    }
  };

  const handleIslandSelect = (chip: (typeof ISLAND_CHIPS)[number]) => {
    setSelectedChip(chip.label);
    setProvince(chip.province);
    setSiteName(chip.siteName);
    if (!projectManuallyChosen) {
      setProjectOrBusiness(defaultProjectForTemplate(templateType, chip.province));
    }
  };

  const runVoiceExtract = async (payload: { audioDataUrl?: string; transcriptText?: string }) => {
    setIsProcessingVoice(true);
    setVoiceError(null);
    setVoiceAppliedBanner(false);
    try {
      if (isOfflineMode && payload.transcriptText) {
        const local = offlineFallbackExtract(payload.transcriptText, templateType);
        setVoiceTranscript(local.summaryNotes);
        setVoiceDraft(local);
        return;
      }
      const res = await fetch("/api/field/voice-transcribe", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json", "x-srca-role": role },
        body: JSON.stringify({
          ...payload,
          language: fieldLang,
          templateHint: templateType,
        }),
      });
      const data = (await res.json()) as {
        transcript?: string;
        draft?: VoiceExtractedDraft;
        error?: string;
      };
      if (!res.ok || !data.draft) {
        if (payload.transcriptText) {
          const local = offlineFallbackExtract(payload.transcriptText, templateType);
          setVoiceTranscript(local.summaryNotes);
          setVoiceDraft(local);
          return;
        }
        if (payload.audioDataUrl) {
          setOfflineVoiceAudio({ dataUrl: payload.audioDataUrl, mimeType: "audio/wav" });
        }
        setVoiceError(data.error || "Could not read voice note right now — saved on phone for sync.");
        setShowTextVoiceHelper(true);
        return;
      }
      setVoiceTranscript(data.transcript || "");
      setVoiceDraft(data.draft);
    } catch {
      if (payload.transcriptText) {
        const local = offlineFallbackExtract(payload.transcriptText, templateType);
        setVoiceTranscript(local.summaryNotes);
        setVoiceDraft(local);
      } else {
        if (payload.audioDataUrl) {
          setOfflineVoiceAudio({ dataUrl: payload.audioDataUrl, mimeType: "audio/wav" });
        }
        setVoiceError("Voice service unreachable right now — audio saved on phone to transcribe later.");
        setShowTextVoiceHelper(true);
      }
    } finally {
      setIsProcessingVoice(false);
    }
  };

  const startRecording = async () => {
    setVoiceError(null);
    setVoiceAppliedBanner(false);
    if (
      typeof navigator === "undefined" ||
      !navigator.mediaDevices?.getUserMedia ||
      typeof MediaRecorder === "undefined"
    ) {
      setShowTextVoiceHelper(true);
      setVoiceError(
        fieldLang === "pis"
          ? "No gat maikrofon lo braosa ia. Taepem o yusim eksampol daon ia."
          : "Microphone is unavailable here. Type or try an example below."
      );
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaStreamRef.current = stream;
      const candidateMimes = [
        "audio/webm;codecs=opus",
        "audio/webm",
        "audio/mp4",
        "audio/ogg;codecs=opus",
      ];
      const preferredMime =
        typeof MediaRecorder.isTypeSupported === "function"
          ? candidateMimes.find((m) => MediaRecorder.isTypeSupported(m))
          : undefined;
      const recorder = preferredMime
        ? new MediaRecorder(stream, { mimeType: preferredMime })
        : new MediaRecorder(stream);
      mediaRecorderRef.current = recorder;
      audioChunksRef.current = [];
      setRecordSeconds(0);

      recorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) audioChunksRef.current.push(ev.data);
      };

      recorder.onstop = async () => {
        stream.getTracks().forEach((tr) => tr.stop());
        mediaStreamRef.current = null;
        if (recordTimerRef.current) {
          window.clearInterval(recordTimerRef.current);
          recordTimerRef.current = null;
        }
        setIsRecording(false);
        const rawBlob = new Blob(audioChunksRef.current, {
          type: recorder.mimeType || preferredMime || "audio/webm",
        });
        if (rawBlob.size === 0) {
          setVoiceError(
            fieldLang === "pis"
              ? "No gat saon i rikodem. Tapa moa an toktok fo wan seken o moa."
              : "No audio captured. Tap again and speak for at least 1 second."
          );
          return;
        }
        setIsProcessingVoice(true);
        let dataUrl: string;
        try {
          // Z.AI glm-asr-2512 requires .wav or .mp3; convert browser WebM/MP4 to 16 kHz mono WAV
          dataUrl = await convertAudioBlobToWavDataUrl(rawBlob);
        } catch {
          dataUrl = await blobToDataUrl(rawBlob);
        }
        if (isOfflineMode) {
          setIsProcessingVoice(false);
          setOfflineVoiceAudio({ dataUrl, mimeType: "audio/wav" });
        } else {
          await runVoiceExtract({ audioDataUrl: dataUrl });
        }
      };

      recorder.start(250);
      setIsRecording(true);
      recordTimerRef.current = window.setInterval(() => {
        setRecordSeconds((s) => {
          const next = s + 1;
          // Auto-stop at 28s so recordings always stay within Z.AI ASR's 30-second limit
          if (next >= 28 && mediaRecorderRef.current?.state === "recording") {
            mediaRecorderRef.current.stop();
          }
          return next;
        });
      }, 1000);
    } catch {
      setShowTextVoiceHelper(true);
      setVoiceError(
        fieldLang === "pis"
          ? "Maikrofon i block. Taepem o traem wan eksampol daon ia."
          : "Microphone blocked or missing. Type or try an example below."
      );
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== "inactive") {
      mediaRecorderRef.current.stop();
    }
  };

  const applyVoiceDraft = () => {
    if (!voiceDraft) return;
    setTemplateType(voiceDraft.templateType);
    setProvince(voiceDraft.province);
    setSiteName(voiceDraft.location);
    if (!projectManuallyChosen) {
      setProjectOrBusiness(defaultProjectForTemplate(voiceDraft.templateType, voiceDraft.province));
    }
    const chip = ISLAND_CHIPS.find((c) =>
      voiceDraft.location.toLowerCase().includes(c.label.toLowerCase())
    );
    setSelectedChip(chip ? chip.label : "Other");
    setPeopleServed(voiceDraft.beneficiaries);
    if (typeof voiceDraft.monthlyRevenueSbd === "number") {
      setMonthlyRevenueSbd(voiceDraft.monthlyRevenueSbd);
    }
    if (voiceDraft.templateData.waterSource) {
      setWaterSource(String(voiceDraft.templateData.waterSource));
    }
    if (typeof voiceDraft.templateData.pumpFlowTested === "boolean") {
      setPumpFlowTested(voiceDraft.templateData.pumpFlowTested);
    }
    if (voiceDraft.templateData.workType) {
      setRepairWorkType(String(voiceDraft.templateData.workType));
    }
    if (voiceDraft.templateData.sessionTopic) {
      setSchoolTopic(String(voiceDraft.templateData.sessionTopic));
    }
    if (voiceDraft.templateData.enterpriseName) {
      setEnterpriseName(String(voiceDraft.templateData.enterpriseName));
    }
    if (voiceDraft.minorPresent) {
      setIsMinor(true);
      setPersonInPhoto(true);
      setChildrenInHousehold(true);
    }
    if (voiceDraft.summaryNotes) {
      setNote(voiceDraft.summaryNotes);
    }
    setVoiceAppliedBanner(true);
  };

  const handlePhotoUpload = async (
    ev: ChangeEvent<HTMLInputElement>,
    slot: "primary" | "before"
  ) => {
    const file = ev.target.files?.[0];
    if (!file) return;
    setPhotoError(null);
    setCompressingPhoto(true);
    try {
      const result = await compressImageFileToWebp(file, 1024, 150);
      if (slot === "primary") {
        setPhotoDataUrl(result.dataUrl);
        setPhotoKb(result.compressedKb);
      } else {
        setBeforePhotoDataUrl(result.dataUrl);
        setBeforePhotoKb(result.compressedKb);
      }
    } catch {
      setPhotoError("Could not compress selected image. Please choose a valid JPG, PNG, or WebP photo.");
    } finally {
      setCompressingPhoto(false);
    }
  };

  const attachTestPhoto = async () => {
    setPhotoError(null);
    setCompressingPhoto(true);
    try {
      const sample = await createSampleTestWebp(siteName || province);
      setPhotoDataUrl(sample.dataUrl);
      setPhotoKb(sample.compressedKb);
    } finally {
      setCompressingPhoto(false);
    }
  };

  const hasAnyPhoto = Boolean(photoDataUrl || beforePhotoDataUrl);
  const needsGuardian = hasAnyPhoto && isMinor && guardianName.trim().length < 2;
  const needsConsentName =
    hasAnyPhoto && personInPhoto && consentGiven && !isMinor && consentPersonName.trim().length < 2;
  const blockedByNoConsent = hasAnyPhoto && personInPhoto && !consentGiven;

  const handleSubmit = async () => {
    setSubmitError(null);
    if (blockedByNoConsent) {
      setSubmitError(t.permissionBlockedMsg);
      return;
    }
    if (needsGuardian) {
      setSubmitError(t.guardianWarning);
      return;
    }
    if (needsConsentName) {
      setSubmitError("Enter the name of the person giving photo consent.");
      return;
    }
    setSubmitting(true);
    try {
      const pillar = pillarForTemplate(templateType);
      const cleanName = currentFieldAccount?.displayName || "Field Staff";
      const result = await addFieldEntryFromPwa({
        templateType,
        projectOrBusiness,
        province,
        siteName: siteName.trim() || province,
        pillar,
        entryType,
        date: visitDate || solomonTodayIso(),
        gps,
        peopleServed,
        waterSystemsBuilt: templateType === "wash_build" ? waterSystemsBuilt : 0,
        employeesCount: templateType === "business_log" ? employeesCount : 0,
        hoursWorked,
        monthlyRevenueSbd: templateType === "business_log" ? monthlyRevenueSbd : 0,
        monthlyRevenueUsd:
          templateType === "business_log" ? Math.round((monthlyRevenueSbd / 8.1) * 100) / 100 : 0,
        templateData:
          templateType === "wash_build"
            ? { waterSource, pumpFlowTested }
            : templateType === "home_repair"
              ? { workType: repairWorkType, minorInHousehold: childrenInHousehold }
              : templateType === "p13_education"
                ? { sessionTopic: schoolTopic, schoolSuppliesDistributed: suppliesGiven }
                : templateType === "business_log"
                  ? { enterpriseName }
                  : {},
        photoUrl: undefined,
        photoAlt: hasAnyPhoto ? `${siteName} ${templateType} photo` : undefined,
        photoDataUrl,
        photoLabel: photoDataUrl ? `${siteName.toLowerCase().replace(/\s+/g, "-")}.webp` : undefined,
        photoCompressedKb: photoKb || undefined,
        beforePhotoDataUrl,
        consentWithdrawn: false,
        consentPersonName:
          hasAnyPhoto && isMinor
            ? `${guardianName.trim()} (Parent/Guardian)`
            : hasAnyPhoto && personInPhoto
              ? consentPersonName.trim()
              : "Site / No Face Shown",
        isMinor: hasAnyPhoto ? isMinor : false,
        guardianName: hasAnyPhoto && isMinor ? guardianName.trim() : undefined,
        note:
          note.trim() ||
          `${projectOrBusiness} in ${siteName} (${peopleServed} helped).`,
        recordedBy: cleanName,
        queuedLocally: true,
        voiceNoteTranscript: voiceTranscript || undefined,
        voiceAudioDataUrl: offlineVoiceAudio?.dataUrl,
        voiceMimeType: offlineVoiceAudio?.mimeType,
        targetEntryId: fixEntry?.id,
        baseRevision: fixEntry?.revision
      });
      setSubmittedResult(result);
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : "Could not save report.");
    } finally {
      setSubmitting(false);
    }
  };

  const resetForAnother = () => {
    setSubmittedResult(null);
    setStep(startedFromVoice ? 2 : 1);
    setPeopleServed(1);
    setWaterSystemsBuilt(1);
    setEmployeesCount(1);
    setHoursWorked(2);
    setVisitDate(solomonTodayIso());
    setEntryType(defaultEntryTypeForTemplate(templateType));
    setChildrenInHousehold(false);
    setNote("");
    setManualVoiceText("");
    setVoiceTranscript("");
    setVoiceDraft(null);
    setVoiceAppliedBanner(false);
    setOfflineVoiceAudio(null);
    setPhotoDataUrl(undefined);
    setPhotoKb(0);
    setBeforePhotoDataUrl(undefined);
    setBeforePhotoKb(0);
    setPhotoError(null);
    setConsentGiven(false);
    setConsentPersonName("");
    setGuardianName("");
    if (fixEntryId) {
      navigate(`/field/new?template=${templateType}`, { replace: true });
    }
  };

  const categoryTitle =
    templateType === "wash_build"
      ? t.catWashTitle
      : templateType === "home_repair"
        ? t.catHomeTitle
        : templateType === "p13_education"
          ? t.catSchoolTitle
          : t.catBizTitle;

  if (submittedResult) {
    return (
      <div className="rounded-3xl border-2 border-[#0E7C5B] bg-white p-6 text-center shadow-sm">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#E6F7F0] text-[#0E7C5B]">
          <CheckCircle2 className="h-10 w-10" />
        </div>
        <h1 className="mt-4 text-2xl font-extrabold text-[#0F2C3F]">
          {submittedResult.savedOffline ? t.successSavedTitle : t.successSentTitle}
        </h1>
        <p className="mt-2 text-sm text-[#42586A]">
          {submittedResult.savedOffline ? t.successSavedSub : t.successSentSub}
        </p>

        <div className="mt-6 space-y-3">
          <button
            type="button"
            onClick={resetForAnother}
            className="flex min-h-[54px] w-full items-center justify-center rounded-2xl bg-[#0E7C5B] px-5 text-base font-extrabold text-white shadow-xs"
          >
            {t.recordAnotherBtn}
          </button>
          <button
            type="button"
            onClick={() => navigate("/field")}
            className="flex min-h-[52px] w-full items-center justify-center rounded-2xl border-2 border-[#CBD8E3] bg-white px-5 text-base font-bold text-[#0F2C3F]"
          >
            {t.backHomeBtn}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div ref={topRef} className="h-0" />

      {/* Top Back + 3-Step Bar */}
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => (step === 1 ? navigate("/field") : setStep((step - 1) as WizardStep))}
          className="inline-flex min-h-[44px] items-center gap-0.5 rounded-xl pr-2 text-sm font-bold text-[#0A5C8A]"
        >
          <ChevronLeft className="h-5 w-5" />
          <span>{t.back}</span>
        </button>

        <div className="flex items-center gap-1 text-xs font-bold text-[#0A5C8A]">
          <MapPin className="h-3.5 w-3.5" />
          <span>{gpsLocked ? t.gpsSavedChip : province}</span>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-1 rounded-2xl bg-[#E7EFF5] p-1">
        {([
          { num: 1, label: t.step1Label },
          { num: 2, label: t.step2Label },
          { num: 3, label: t.step3Label },
        ] as const).map((s) => (
          <button
            key={s.num}
            type="button"
            onClick={() => setStep(s.num)}
            className={`min-h-[40px] rounded-xl px-1.5 text-xs font-extrabold transition ${
              step === s.num
                ? "bg-white text-[#0A5C8A] shadow-xs"
                : step > s.num
                  ? "bg-[#E6F7F0] text-[#0B6649]"
                  : "text-[#4E5D6C]"
            }`}
          >
            {s.label}
          </button>
        ))}
      </div>

      {/* STEP 1: CLEAN SINGLE-SCREEN WORK STEP */}
      {step === 1 && (
        <section className="space-y-3.5 rounded-3xl border border-[#D3E0EB] bg-white p-4 shadow-xs">
          <div className="flex items-center justify-between gap-2">
            <span className="rounded-full bg-[#E8F4FA] px-3 py-1 text-xs font-extrabold text-[#0A5C8A]">
              {categoryTitle}
            </span>
            <button
              type="button"
              onClick={() => setShowCategorySwitcher((v) => !v)}
              className="text-xs font-bold text-[#0A5C8A] underline"
            >
              {t.changeCategoryBtn}
            </button>
          </div>

          {showCategorySwitcher && (
            <div className="grid grid-cols-2 gap-2">
              {(
                [
                  { id: "wash_build", label: t.catWashTitle },
                  { id: "home_repair", label: t.catHomeTitle },
                  { id: "p13_education", label: t.catSchoolTitle },
                  { id: "business_log", label: t.catBizTitle },
                ] as const
              ).map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => handleTemplateSwitch(cat.id)}
                  className={`min-h-[44px] rounded-xl border-2 px-2.5 text-xs font-extrabold ${
                    templateType === cat.id
                      ? "border-[#0A5C8A] bg-[#E8F4FA] text-[#0A5C8A]"
                      : "border-[#DCE6EE] bg-[#F8FAFC] text-[#42586A]"
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>
          )}

          {/* Island Chips */}
          <div>
            <div className="mb-1.5 text-sm font-bold text-[#0F2C3F]">{t.whereWorked}</div>
            <div className="flex flex-wrap gap-1.5">
              {ISLAND_CHIPS.map((chip) => (
                <button
                  key={chip.label}
                  type="button"
                  data-demo-target={`island-${chip.label}`}
                  onClick={() => handleIslandSelect(chip)}
                  className={`min-h-[44px] rounded-full border-2 px-3.5 text-sm font-bold transition ${
                    selectedChip === chip.label
                      ? "border-[#0A5C8A] bg-[#0A5C8A] text-white"
                      : "border-[#CBD8E3] bg-white text-[#1E3B52]"
                  }`}
                >
                  {chip.label}
                </button>
              ))}
              <button
                type="button"
                onClick={() => {
                  setSelectedChip("Other");
                  setSiteName("");
                }}
                className={`min-h-[44px] rounded-full border-2 px-3.5 text-sm font-bold transition ${
                  selectedChip === "Other"
                    ? "border-[#0A5C8A] bg-[#0A5C8A] text-white"
                    : "border-[#CBD8E3] bg-white text-[#1E3B52]"
                }`}
              >
                {fieldLang === "pis" ? "Naraples" : "Other"}
              </button>
            </div>

            {selectedChip === "Other" && (
              <div className="mt-2 space-y-2">
                <input
                  type="text"
                  value={siteName}
                  onChange={(e) => setSiteName(e.target.value)}
                  placeholder={t.otherVillagePlaceholder}
                  className="min-h-[46px] w-full rounded-xl border-2 border-[#B9CBD9] px-3 text-sm font-semibold"
                />
                <select
                  aria-label="Province"
                  value={province}
                  onChange={(e) => setProvince(e.target.value as FieldProvince)}
                  className="min-h-[46px] w-full rounded-xl border-2 border-[#B9CBD9] bg-white px-3 text-sm font-semibold"
                >
                  <option value="Guadalcanal">Guadalcanal</option>
                  <option value="Malaita">Malaita</option>
                  <option value="Makira">Makira</option>
                  <option value="Western Province">Western Province</option>
                  <option value="Isabel">Isabel</option>
                </select>
              </div>
            )}
          </div>

          {/* Primary Count Stepper (Starts at 1) */}
          <div className="rounded-2xl border border-[#DCE6EE] bg-[#F8FAFC] p-3">
            <label htmlFor="people-count" className="block text-sm font-bold text-[#0F2C3F]">
              {t.howManyPeople}
            </label>
            <div className="mt-2 flex items-center gap-2.5">
              <button
                type="button"
                aria-label="Decrease people count"
                onClick={() => setPeopleServed((n) => Math.max(1, n - 1))}
                className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border-2 border-[#B9CBD9] bg-white text-[#0F2C3F]"
              >
                <Minus className="h-5 w-5" />
              </button>
              <input
                id="people-count"
                type="number"
                min={1}
                max={5000}
                value={peopleServed}
                onChange={(e) => setPeopleServed(Math.max(1, Number(e.target.value) || 1))}
                className="h-12 min-w-0 flex-1 rounded-xl border-2 border-[#B9CBD9] bg-white text-center text-xl font-extrabold text-[#0F2C3F]"
              />
              <button
                type="button"
                aria-label="Increase people count"
                data-demo-target="people-plus"
                onClick={() => setPeopleServed((n) => n + 1)}
                className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border-2 border-[#0A5C8A] bg-[#E8F4FA] text-[#0A5C8A]"
              >
                <Plus className="h-5 w-5" />
              </button>
            </div>
          </div>

          {/* 1 Primary Category Field */}
          {templateType === "wash_build" && (
            <div>
              <div className="mb-1.5 text-sm font-bold text-[#0F2C3F]">{t.waterKindLabel}</div>
              <div className="flex flex-wrap gap-1.5">
                {WATER_SOURCES.map((src) => (
                  <button
                    key={src}
                    type="button"
                    onClick={() => setWaterSource(src)}
                    className={`min-h-[42px] rounded-xl border px-3 text-xs font-bold ${
                      waterSource === src
                        ? "border-[#0A5C8A] bg-[#0A5C8A] text-white"
                        : "border-[#C4D6E5] bg-white text-[#244056]"
                    }`}
                  >
                    {src}
                  </button>
                ))}
              </div>
            </div>
          )}

          {templateType === "home_repair" && (
            <div>
              <div className="mb-1.5 text-sm font-bold text-[#0F2C3F]">{t.repairKindLabel}</div>
              <div className="flex flex-wrap gap-1.5">
                {REPAIR_TYPES.map((rt) => (
                  <button
                    key={rt}
                    type="button"
                    onClick={() => setRepairWorkType(rt)}
                    className={`min-h-[42px] rounded-xl border px-3 text-xs font-bold ${
                      repairWorkType === rt
                        ? "border-[#8A4B08] bg-[#8A4B08] text-white"
                        : "border-[#DFCAA7] bg-white text-[#523815]"
                    }`}
                  >
                    {rt}
                  </button>
                ))}
              </div>
            </div>
          )}

          {templateType === "p13_education" && (
            <div>
              <div className="mb-1.5 text-sm font-bold text-[#0F2C3F]">{t.schoolTopicLabel}</div>
              <div className="flex flex-wrap gap-1.5">
                {SCHOOL_TOPICS.map((topic) => (
                  <button
                    key={topic}
                    type="button"
                    onClick={() => setSchoolTopic(topic)}
                    className={`min-h-[42px] rounded-xl border px-3 text-xs font-bold ${
                      schoolTopic === topic
                        ? "border-[#0E7C5B] bg-[#0E7C5B] text-white"
                        : "border-[#B9DBD0] bg-white text-[#184B3C]"
                    }`}
                  >
                    {topic}
                  </button>
                ))}
              </div>
            </div>
          )}

          {templateType === "business_log" && (
            <div>
              <label className="mb-1 block text-sm font-bold text-[#0F2C3F]">
                {t.howMuchMoneySbd}
              </label>
              <input
                type="number"
                min={0}
                step={50}
                value={monthlyRevenueSbd}
                onChange={(e) => setMonthlyRevenueSbd(Math.max(0, Number(e.target.value) || 0))}
                className="min-h-[48px] w-full rounded-xl border-2 border-[#B9CBD9] bg-white px-3 text-lg font-extrabold"
              />
            </div>
          )}

          {/* Collapsed Secondary Options */}
          <div>
            <button
              type="button"
              onClick={() => setShowMoreDetails((v) => !v)}
              className="flex min-h-[40px] items-center gap-1 text-xs font-bold text-[#4E5D6C]"
            >
              {showMoreDetails ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
              <span>{showMoreDetails ? t.hideDetailsBtn : t.moreDetailsBtn}</span>
            </button>

            {showMoreDetails && (
              <div className="mt-2 space-y-3 rounded-2xl border border-[#DCE6EE] bg-[#F8FAFC] p-3 text-xs">
                {templateType === "wash_build" && (
                  <>
                    <div className="flex items-center justify-between">
                      <span className="font-bold">{t.howManyTaps}</span>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setWaterSystemsBuilt((n) => Math.max(0, n - 1))}
                          className="flex h-10 w-10 items-center justify-center rounded-lg border bg-white"
                        >
                          <Minus className="h-4 w-4" />
                        </button>
                        <span className="w-6 text-center text-base font-extrabold">
                          {waterSystemsBuilt}
                        </span>
                        <button
                          type="button"
                          onClick={() => setWaterSystemsBuilt((n) => n + 1)}
                          className="flex h-10 w-10 items-center justify-center rounded-lg border bg-white"
                        >
                          <Plus className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold">{t.waterTestLabel}</span>
                      <button
                        type="button"
                        onClick={() => setPumpFlowTested((v) => !v)}
                        className={`min-h-[38px] rounded-lg px-3 font-bold ${
                          pumpFlowTested ? "bg-[#0E7C5B] text-white" : "bg-white text-[#4E5D6C]"
                        }`}
                      >
                        {pumpFlowTested ? t.yesLabel : t.noLabel}
                      </button>
                    </div>
                  </>
                )}

                {templateType === "home_repair" && (
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold">{t.childrenLiveLabel}</span>
                    <button
                      type="button"
                      onClick={() => {
                        const next = !childrenInHousehold;
                        setChildrenInHousehold(next);
                        setIsMinor(next);
                        if (next) setPersonInPhoto(true);
                      }}
                      className={`min-h-[38px] rounded-lg px-3 font-bold ${
                        childrenInHousehold ? "bg-[#8A4B08] text-white" : "bg-white text-[#4E5D6C]"
                      }`}
                    >
                      {childrenInHousehold ? t.yesLabel : t.noLabel}
                    </button>
                  </div>
                )}

                {templateType === "p13_education" && (
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold">{t.suppliesLabel}</span>
                    <button
                      type="button"
                      onClick={() => setSuppliesGiven((v) => !v)}
                      className={`min-h-[38px] rounded-lg px-3 font-bold ${
                        suppliesGiven ? "bg-[#0E7C5B] text-white" : "bg-white text-[#4E5D6C]"
                      }`}
                    >
                      {suppliesGiven ? t.yesLabel : t.noLabel}
                    </button>
                  </div>
                )}

                {templateType === "business_log" && (
                  <>
                    <div>
                      <label className="mb-1 block font-bold">{t.businessNameLabel}</label>
                      <input
                        type="text"
                        value={enterpriseName}
                        onChange={(e) => setEnterpriseName(e.target.value)}
                        className="min-h-[42px] w-full rounded-xl border bg-white px-3 text-sm"
                      />
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="font-bold">{t.howManyWorkers}</span>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setEmployeesCount((n) => Math.max(0, n - 1))}
                          className="flex h-10 w-10 items-center justify-center rounded-lg border bg-white"
                        >
                          <Minus className="h-4 w-4" />
                        </button>
                        <span className="w-6 text-center text-base font-extrabold">
                          {employeesCount}
                        </span>
                        <button
                          type="button"
                          onClick={() => setEmployeesCount((n) => n + 1)}
                          className="flex h-10 w-10 items-center justify-center rounded-lg border bg-white"
                        >
                          <Plus className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  </>
                )}

                <div>
                  <label className="mb-1 block font-bold">{t.changeProjectBtn}</label>
                  <select
                    value={projectOrBusiness}
                    onChange={(e) => {
                      setProjectManuallyChosen(true);
                      setProjectOrBusiness(e.target.value);
                    }}
                    className="min-h-[42px] w-full rounded-xl border bg-white px-2.5 text-xs font-medium"
                  >
                    {SRCA_FIELD_PROJECTS.map((p) => (
                      <option key={p.name} value={p.name}>
                        {p.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label htmlFor="field-visit-date" className="mb-1 block font-bold">
                      {fieldLang === "pis" ? "Det blong wok" : "Visit Date"}
                    </label>
                    <input
                      id="field-visit-date"
                      type="date"
                      value={visitDate}
                      onChange={(e) => setVisitDate(e.target.value)}
                      className="min-h-[42px] w-full rounded-xl border bg-white px-2.5 text-xs font-semibold"
                    />
                  </div>
                  <div>
                    <label htmlFor="field-hours-worked" className="mb-1 block font-bold">
                      {fieldLang === "pis" ? "Haomas aoa" : "Hours Worked"}
                    </label>
                    <input
                      id="field-hours-worked"
                      type="number"
                      min={0}
                      max={24}
                      step={0.5}
                      value={hoursWorked}
                      onChange={(e) => setHoursWorked(Math.max(0, Number(e.target.value) || 0))}
                      className="min-h-[42px] w-full rounded-xl border bg-white px-2.5 text-xs font-semibold"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="field-entry-type" className="mb-1 block font-bold">
                    {fieldLang === "pis" ? "Kaen ripot" : "Report Type"}
                  </label>
                  <select
                    id="field-entry-type"
                    value={entryType}
                    onChange={(e) => setEntryType(e.target.value as FieldEntry["entryType"])}
                    className="min-h-[42px] w-full rounded-xl border bg-white px-2.5 text-xs font-medium"
                  >
                    <option value="visit">Site Visit</option>
                    <option value="people served">People Served</option>
                    <option value="business metrics">Business Metrics</option>
                    <option value="story">Community Story</option>
                  </select>
                </div>
              </div>
            )}
          </div>

          <button
            type="button"
            data-demo-target="step1-next"
            onClick={() => setStep(2)}
            className="flex min-h-[54px] w-full items-center justify-center gap-2 rounded-2xl bg-[#0A5C8A] px-5 text-base font-extrabold text-white shadow-xs"
          >
            <span>
              {t.nextStep}: {t.step2Label}
            </span>
            <ChevronRight className="h-5 w-5" />
          </button>
        </section>
      )}

      {/* STEP 2: CLEAN TALK & PHOTO */}
      {step === 2 && (
        <section className="space-y-3.5">
          {/* Voice Helper Card */}
          <div className="space-y-3 rounded-3xl border-2 border-[#B8DEC9] bg-[#F2FBF6] p-4 shadow-xs">
            <h1 className="text-lg font-extrabold text-[#0B5A42]">{t.voiceTitle}</h1>
            <p className="text-xs text-[#2D5748]">
              {isOfflineMode ? t.voiceOfflineHint : t.voiceOnlineHint}
            </p>
            <p className="rounded-xl border border-[#CBE6D6] bg-white px-3 py-2 text-[11px] font-medium text-[#244E3F]">
              {fieldLang === "pis"
                ? "Sefti rul: No talemaot ful nem o praevet infomesen blong pipol taem iu toktok."
                : "Privacy guard: Speak site names and counts only — avoid full beneficiary names or private health details."}
            </p>

            {!isRecording ? (
              <button
                type="button"
                disabled={isProcessingVoice}
                onClick={startRecording}
                className="flex min-h-[58px] w-full items-center justify-center gap-3 rounded-2xl bg-[#C93B32] px-4 text-base font-extrabold text-white shadow-sm disabled:opacity-60"
              >
                <Mic className="h-6 w-6" />
                <span>{isProcessingVoice ? t.readingVoice : t.tapToTalk}</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={stopRecording}
                className="flex min-h-[58px] w-full animate-pulse items-center justify-center gap-3 rounded-2xl bg-[#8F1D18] px-4 text-base font-extrabold text-white shadow-sm"
              >
                <Square className="h-5 w-5 fill-white" />
                <span>
                  {t.listeningTapStop} ({recordSeconds}s)
                </span>
              </button>
            )}

            {offlineVoiceAudio && (
              <div className="rounded-xl bg-[#E6F7F0] p-3 text-xs font-bold text-[#0B6649]">
                {t.voiceSavedOfflineMsg}
              </div>
            )}

            {voiceDraft && (
              <div className="space-y-2 rounded-xl border border-[#8FD3B4] bg-white p-3">
                <div className="text-sm font-extrabold text-[#0E7C5B]">{t.weHeardYou}</div>
                <p className="rounded-lg bg-[#F5F8FA] p-2 text-xs font-medium text-[#1F374A]">
                  "{voiceTranscript}"
                </p>
                <div className="flex flex-wrap gap-1.5 text-[11px] font-bold text-[#0A5C8A]">
                  <span className="rounded-full bg-[#EAF3FA] px-2.5 py-1">
                    {voiceDraft.location}
                  </span>
                  <span className="rounded-full bg-[#EAF3FA] px-2.5 py-1">
                    {voiceDraft.beneficiaries} {fieldLang === "pis" ? "pipol" : "helped"}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={applyVoiceDraft}
                  className="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl bg-[#0E7C5B] px-4 text-sm font-extrabold text-white"
                >
                  <Check className="h-4 w-4" />
                  <span>{t.fillMyForm}</span>
                </button>
                {voiceAppliedBanner && (
                  <div className="rounded-lg bg-[#E6F7F0] px-3 py-2 text-xs font-bold text-[#0B6649]">
                    {t.formUpdatedToast} ({voiceDraft.location} · {voiceDraft.beneficiaries}{" "}
                    {fieldLang === "pis" ? "pipol" : "helped"})
                  </div>
                )}
              </div>
            )}

            {voiceError && (
              <div className="rounded-xl bg-[#FFF4E5] px-3 py-2 text-xs font-semibold text-[#8A4B08]">
                {voiceError}
              </div>
            )}

            {/* Single collapsed typing / example fallback */}
            <div>
              <button
                type="button"
                onClick={() => setShowTextVoiceHelper((v) => !v)}
                className="text-xs font-bold text-[#0B6649] underline"
              >
                {t.noMicFallbackBtn}
              </button>

              {showTextVoiceHelper && (
                <div className="mt-2.5 space-y-2 rounded-xl border border-[#CBD8E3] bg-white p-3">
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        const sample =
                          "Mifala fixim wara borehole lo Auki fo 24 pipol. Flow hem gud tumas.";
                        setManualVoiceText(sample);
                        runVoiceExtract({ transcriptText: sample });
                      }}
                      className="min-h-[42px] rounded-lg border border-[#0E7C5B] bg-[#EDFAF4] px-2 text-xs font-bold text-[#0B6649]"
                    >
                      {t.tryPijinExample}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        const sample =
                          "Helped 18 students with books and uniforms in Kirakira school today.";
                        setManualVoiceText(sample);
                        runVoiceExtract({ transcriptText: sample });
                      }}
                      className="min-h-[42px] rounded-lg border border-[#0A5C8A] bg-[#EEF8FD] px-2 text-xs font-bold text-[#0A5C8A]"
                    >
                      {t.tryEnglishExample}
                    </button>
                  </div>
                  <textarea
                    rows={2}
                    value={manualVoiceText}
                    onChange={(e) => {
                      setManualVoiceText(e.target.value);
                      setNote(e.target.value);
                    }}
                    placeholder={
                      fieldLang === "pis"
                        ? "Eksampol: Mifala fiksim 1 baehol lo Auki fo 24 pipol..."
                        : "e.g. Fixed 1 borehole in Auki for 24 people..."
                    }
                    className="w-full rounded-lg border border-[#CBD8E3] p-2.5 text-sm"
                  />
                  <button
                    type="button"
                    disabled={manualVoiceText.trim().length < 3 || isProcessingVoice}
                    onClick={() => runVoiceExtract({ transcriptText: manualVoiceText })}
                    className="min-h-[44px] w-full rounded-xl bg-[#0A5C8A] px-3 text-xs font-bold text-white disabled:bg-[#B2C5D4]"
                  >
                    {t.readThisNoteBtn}
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Written Field Note (Always Visible) */}
          <div className="rounded-3xl border border-[#D3E0EB] bg-white p-4 shadow-xs">
            <label htmlFor="field-written-note" className="block text-sm font-extrabold text-[#0F2C3F]">
              {t.notesBoxLabel}
            </label>
            <textarea
              id="field-written-note"
              data-demo-target="field-note"
              rows={3}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder={t.notesBoxPlaceholder}
              className="mt-2 w-full rounded-2xl border border-[#CBD8E3] bg-[#F8FAFC] p-3 text-sm text-[#0F2C3F] placeholder:text-[#4E5D6C]"
            />
          </div>

          {/* Photo Capture Card */}
          <div className="rounded-3xl border border-[#D3E0EB] bg-white p-4 shadow-xs">
            <div className="text-base font-extrabold text-[#0F2C3F]">{t.photoTitle}</div>
            <p className="mt-0.5 text-xs text-[#4E5D6C]">{t.photoShrinkHint}</p>

            {templateType === "home_repair" && (
              <div className="mt-3">
                {!beforePhotoDataUrl ? (
                  <label className="flex min-h-[50px] cursor-pointer items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-[#D39E5A] bg-[#FFF8EB] px-4 text-sm font-extrabold text-[#8A4B08]">
                    <Camera className="h-5 w-5" />
                    <span>{t.takeBeforeBtn}</span>
                    <input
                      type="file"
                      accept="image/*"
                      capture="environment"
                      className="sr-only"
                      onChange={(e) => handlePhotoUpload(e, "before")}
                    />
                  </label>
                ) : (
                  <div className="flex items-center justify-between gap-3 rounded-2xl border border-[#E5C185] bg-[#FFF8EB] p-3">
                    <div className="flex items-center gap-3">
                      <img
                        src={beforePhotoDataUrl}
                        alt="Before repair preview"
                        className="h-14 w-14 rounded-xl object-cover"
                      />
                      <div>
                        <div className="text-sm font-bold text-[#8A4B08]">Before Photo Ready</div>
                        <div className="text-xs text-[#7A5120]">{beforePhotoKb} KB</div>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setBeforePhotoDataUrl(undefined);
                        setBeforePhotoKb(0);
                      }}
                      className="inline-flex min-h-[44px] items-center gap-1 rounded-xl bg-white px-3 text-xs font-bold text-[#9B1C1C]"
                    >
                      <Trash2 className="h-4 w-4" />
                      <span>{t.removePhoto}</span>
                    </button>
                  </div>
                )}
              </div>
            )}

            {photoError && (
              <div className="mt-2 rounded-xl bg-[#FDECEC] px-3 py-2 text-xs font-bold text-[#9B1C1C]">
                {photoError}
              </div>
            )}

            <div className="mt-3">
              {!photoDataUrl ? (
                <label className="flex min-h-[54px] cursor-pointer items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-[#0A5C8A] bg-[#F0F7FC] px-4 text-sm font-extrabold text-[#0A5C8A]">
                  <Camera className="h-5 w-5" />
                  <span>
                    {compressingPhoto
                      ? "..."
                      : templateType === "home_repair"
                        ? t.takeAfterBtn
                        : t.takePhotoBtn}
                  </span>
                  <input
                    type="file"
                    accept="image/*"
                    capture="environment"
                    className="sr-only"
                    onChange={(e) => handlePhotoUpload(e, "primary")}
                  />
                </label>
              ) : (
                <div className="flex items-center justify-between gap-3 rounded-2xl border border-[#B5DEC8] bg-[#F2FBF6] p-3">
                  <div className="flex items-center gap-3">
                    <img
                      src={photoDataUrl}
                      alt="Preview"
                      className="h-14 w-14 rounded-xl object-cover"
                    />
                    <div>
                      <div className="text-sm font-bold text-[#0B6649]">{t.photoReadyLabel}</div>
                      <div className="text-xs text-[#3C6657]">{photoKb} KB</div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setPhotoDataUrl(undefined);
                      setPhotoKb(0);
                    }}
                    className="inline-flex min-h-[44px] items-center gap-1 rounded-xl bg-white px-3 text-xs font-bold text-[#9B1C1C]"
                  >
                    <Trash2 className="h-4 w-4" />
                    <span>{t.removePhoto}</span>
                  </button>
                </div>
              )}

              {!photoDataUrl && (
                <button
                  type="button"
                  data-demo-target="sample-photo"
                  onClick={attachTestPhoto}
                  className="mt-2 text-xs font-semibold text-[#4E5D6C] underline"
                >
                  {t.noCameraSampleBtn}
                </button>
              )}
            </div>
          </div>

          <button
            type="button"
            data-demo-target="step2-next"
            onClick={() => setStep(3)}
            className="flex min-h-[54px] w-full items-center justify-center gap-1.5 rounded-2xl bg-[#0A5C8A] text-base font-extrabold text-white shadow-xs"
          >
            <span>
              {t.nextStep}: {t.step3Label}
            </span>
            <ChevronRight className="h-5 w-5" />
          </button>
        </section>
      )}

      {/* STEP 3: CLEAN PERMISSION & SEND */}
      {step === 3 && (
        <section className="space-y-3.5 rounded-3xl border border-[#D3E0EB] bg-white p-4 shadow-xs">
          <div className="flex items-center justify-between gap-2 rounded-xl bg-[#F4F8FB] px-3 py-2.5 text-xs">
            <span>
              {t.sendingAsLabel}:{" "}
              <strong className="text-[#0F2C3F]">
                {currentFieldAccount?.displayName || "Field Staff"}
              </strong>
            </span>
            <Link to="/field/account" className="font-extrabold text-[#0A5C8A] underline">
              {t.switchLink}
            </Link>
          </div>

          {!hasAnyPhoto ? (
            <div className="rounded-2xl border border-[#A6DFC5] bg-[#EDFAF4] p-3.5">
              <div className="text-sm font-extrabold text-[#0B6649]">{t.noPhotoPermissionOk}</div>
              <p className="mt-0.5 text-xs text-[#2B5D4B]">{t.noPhotoPermissionSub}</p>
            </div>
          ) : (
            <div className="space-y-3 rounded-2xl border-2 border-[#DCE6EE] bg-[#F8FAFC] p-3.5">
              <div>
                <div className="mb-1.5 text-sm font-bold text-[#0F2C3F]">
                  {t.photoPersonQuestion}
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    data-demo-target="person-yes"
                    onClick={() => setPersonInPhoto(true)}
                    className={`min-h-[44px] rounded-xl border-2 text-sm font-bold ${
                      personInPhoto
                        ? "border-[#0A5C8A] bg-[#EAF3FA] text-[#0A5C8A]"
                        : "border-[#CBD8E3] bg-white text-[#4E5D6C]"
                    }`}
                  >
                    {t.yesLabel}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setPersonInPhoto(false);
                      setIsMinor(false);
                    }}
                    className={`min-h-[44px] rounded-xl border-2 text-sm font-bold ${
                      !personInPhoto
                        ? "border-[#0E7C5B] bg-[#E6F7F0] text-[#0B6649]"
                        : "border-[#CBD8E3] bg-white text-[#4E5D6C]"
                    }`}
                  >
                    {t.noLabel}
                  </button>
                </div>
              </div>

              {personInPhoto && (
                <div className="space-y-3">
                  <div>
                    <div className="mb-1.5 text-sm font-bold text-[#0F2C3F]">
                      {t.photoPermissionQuestion}
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        data-demo-target="consent-yes"
                        onClick={() => setConsentGiven(true)}
                        className={`min-h-[44px] rounded-xl border-2 text-sm font-bold ${
                          consentGiven
                            ? "border-[#0E7C5B] bg-[#E6F7F0] text-[#0B6649]"
                            : "border-[#CBD8E3] bg-white text-[#4E5D6C]"
                        }`}
                      >
                        {t.yesLabel}
                      </button>
                      <button
                        type="button"
                        onClick={() => setConsentGiven(false)}
                        className={`min-h-[44px] rounded-xl border-2 text-sm font-bold ${
                          !consentGiven
                            ? "border-[#C93B32] bg-[#FDECEC] text-[#9B1C1C]"
                            : "border-[#CBD8E3] bg-white text-[#4E5D6C]"
                        }`}
                      >
                        {t.noLabel}
                      </button>
                    </div>
                  </div>

                  {consentGiven && !isMinor && (
                    <div>
                      <label htmlFor="consent-person-name" className="block text-xs font-extrabold text-[#0F2C3F]">
                        {fieldLang === "pis"
                          ? "Nem blong man o meri wea i agri fo piksa"
                          : "Person Giving Consent (Full Name)"}
                      </label>
                      <input
                        id="consent-person-name"
                        data-demo-target="consent-name"
                        type="text"
                        value={consentPersonName}
                        onChange={(e) => setConsentPersonName(e.target.value)}
                        placeholder={fieldLang === "pis" ? "Raetem nem..." : "e.g. Mary K. or Village Elder"}
                        className="mt-1.5 min-h-[44px] w-full rounded-xl border-2 border-[#B9CBD9] bg-white px-3 text-sm font-semibold text-[#0F2C3F]"
                      />
                      {needsConsentName && (
                        <p className="mt-1 text-xs font-bold text-[#9B1C1C]">
                          {fieldLang === "pis"
                            ? "Raetem nem blong man o meri wea i agri."
                            : "Enter the name of the person who gave photo consent."}
                        </p>
                      )}
                    </div>
                  )}
                </div>
              )}

              <div>
                <div className="mb-1.5 text-sm font-bold text-[#0F2C3F]">{t.minorQuestion}</div>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setIsMinor(true);
                      setPersonInPhoto(true);
                    }}
                    className={`min-h-[44px] rounded-xl border-2 text-sm font-bold ${
                      isMinor
                        ? "border-[#C26D10] bg-[#FFF4E5] text-[#8A4B08]"
                        : "border-[#CBD8E3] bg-white text-[#4E5D6C]"
                    }`}
                  >
                    {t.yesLabel}
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsMinor(false)}
                    className={`min-h-[44px] rounded-xl border-2 text-sm font-bold ${
                      !isMinor
                        ? "border-[#0A5C8A] bg-[#EAF3FA] text-[#0A5C8A]"
                        : "border-[#CBD8E3] bg-white text-[#4E5D6C]"
                    }`}
                  >
                    {t.noLabel}
                  </button>
                </div>
              </div>

              {isMinor && (
                <div className="rounded-xl border-2 border-[#E3B26B] bg-[#FFF8EB] p-3">
                  <label
                    htmlFor="guardian-name"
                    className="flex items-center gap-1.5 text-xs font-extrabold text-[#7A4109]"
                  >
                    <ShieldAlert className="h-4 w-4 shrink-0" />
                    <span>{t.guardianLabel}</span>
                  </label>
                  <input
                    id="guardian-name"
                    type="text"
                    value={guardianName}
                    onChange={(e) => setGuardianName(e.target.value)}
                    placeholder={t.guardianPlaceholder}
                    className="mt-1.5 min-h-[46px] w-full rounded-xl border-2 border-[#D99B43] bg-white px-3 text-sm font-semibold text-[#0F2C3F]"
                  />
                  {needsGuardian && (
                    <p className="mt-1 text-xs font-bold text-[#9B1C1C]">{t.guardianWarning}</p>
                  )}
                </div>
              )}
            </div>
          )}

          {/* 3-line Quick Summary */}
          <div className="rounded-2xl border border-[#DCE6EE] bg-[#F7FAFC] p-3 text-xs">
            <dl className="space-y-1">
              <div className="flex justify-between">
                <dt className="text-[#4E5D6C]">{t.summaryPlace}:</dt>
                <dd className="font-bold text-[#0F2C3F]">
                  {(siteName || province).toLowerCase().includes(province.toLowerCase())
                    ? siteName || province
                    : `${siteName} (${province})`}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-[#4E5D6C]">{t.summaryHelped}:</dt>
                <dd className="font-bold text-[#0F2C3F]">{peopleServed}</dd>
              </div>
              {templateType === "business_log" && (
                <div className="flex justify-between">
                  <dt className="text-[#4E5D6C]">{t.summaryMoney}:</dt>
                  <dd className="font-bold text-[#0F2C3F]">SBD {monthlyRevenueSbd}</dd>
                </div>
              )}
              <div className="flex justify-between">
                <dt className="text-[#4E5D6C]">{t.summaryPhoto}:</dt>
                <dd className="font-bold text-[#0F2C3F]">
                  {hasAnyPhoto ? `${photoKb || beforePhotoKb} KB` : t.noLabel}
                </dd>
              </div>
            </dl>
          </div>

          {submitError && (
            <div className="rounded-xl bg-[#FDECEC] px-3 py-2 text-xs font-bold text-[#9B1C1C]">
              {submitError}
            </div>
          )}

          <button
            type="button"
            data-demo-target="field-submit"
            disabled={submitting || blockedByNoConsent || needsGuardian || needsConsentName}
            onClick={handleSubmit}
            className="flex min-h-[56px] w-full items-center justify-center gap-2 rounded-2xl bg-[#0E7C5B] px-5 text-base font-extrabold text-white shadow-sm transition disabled:cursor-not-allowed disabled:bg-[#9FB5AD] hover:bg-[#0B674B]"
          >
            <Send className="h-5 w-5" />
            <span>
              {submitting
                ? t.sendingReport
                : isOfflineMode
                  ? t.saveOnPhoneBtn
                  : t.sendReportNow}
            </span>
          </button>
        </section>
      )}
    </div>
  );
}
