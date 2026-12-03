import { aiConfigured, aiJson, aiModel, AiError } from "./deepseekClient.js";
import type { FieldProvince, FieldTemplateType } from "../db/fieldStore.js";

const ZAI_ASR_URL = "https://api.z.ai/api/paas/v4/audio/transcriptions";
const MAX_AUDIO_BYTES = 12 * 1024 * 1024;

export interface ExtractedFieldDraft {
  templateType: FieldTemplateType;
  province: FieldProvince;
  location: string;
  beneficiaries: number;
  monthlyRevenueSbd?: number;
  templateData: Record<string, string | number | boolean>;
  minorPresent: boolean;
  summaryNotes: string;
}

export interface VoiceTranscriptionResult {
  transcript: string;
  asrProvider: "z.ai" | "client-text";
  asrModel: string | null;
}

export interface VoiceExtractResult {
  cleanedTranscript: string;
  aiUsed: boolean;
  aiModel: string | null;
  draft: ExtractedFieldDraft;
}

export function zaiAsrConfigured(): boolean {
  return Boolean((process.env.ZAI_API_KEY || "").trim());
}

/**
 * Strips emails, phone numbers, national IDs, and explicitly named individuals
 * before any field transcript is sent to an external AI model or returned as clean notes.
 */
const NON_NAME_WORDS = new Set([
  "the",
  "a",
  "an",
  "in",
  "at",
  "for",
  "of",
  "with",
  "and",
  "from",
  "is",
  "was",
  "here",
  "there",
  "who",
  "this",
  "that",
  "one",
  "two",
  "three",
  "four",
  "five"
]);

const PLACE_OR_ORG_NAMES = new Set([
  "honiara",
  "guadalcanal",
  "malaita",
  "makira",
  "kirakira",
  "auki",
  "ulawa",
  "gizo",
  "isabel",
  "western province",
  "relief society",
  "world vision",
  "solomon islands"
]);

export function scrubBeneficiaryPii(rawText: string): string {
  if (!rawText) return "";
  let text = rawText;

  // Emails
  text = text.replace(/\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/gi, "[REDACTED_EMAIL]");

  // Phone numbers (+677 ..., 7-15 digit phone patterns, hyphenated/spaced numbers)
  // Protect decimal GPS coordinates (-9.4456, 159.9729) and currency figures (SBD 150000).
  text = text.replace(
    /(?:(?:SBD|USD|\$)\s*)?(?:\+?\d{1,3}[\s.-]?)?(?:\(?\d{2,4}\)?[\s.-]?)?\d{3,4}[\s.-]?\d{3,5}\b/gi,
    (match) => {
      const trimmed = match.trim();
      if (/^(?:SBD|USD|\$)/i.test(trimmed)) return match;
      if (/\d+\.\d+/.test(trimmed)) return match;
      const digits = trimmed.replace(/\D/g, "");
      if (digits.length >= 6 || trimmed.startsWith("+")) {
        return "[REDACTED_PHONE]";
      }
      return match;
    }
  );

  // Explicit named beneficiary cues (English + Pijin), catching both capitalized and lowercase ASR output
  text = text.replace(
    /\b(child|student|pupil|beneficiary|patient|mother|father|mama|dadi|guardian|parent|pikinini|boy|girl|family head|head of household|name is|nem blong hem|called)\s*(?:is|was|:|-|blong hem)?\s+([A-Za-z][a-z]+(?:\s+[A-Za-z][a-z]+){0,2})/gi,
    (full, label: string, candidateName: string) => {
      const firstWord = candidateName.trim().split(/\s+/)[0].toLowerCase();
      if (NON_NAME_WORDS.has(firstWord)) return full;
      return `${label} [REDACTED_NAME]`;
    }
  );

  // Capitalized two-word person names following visit/help verbs (excluding island/org names)
  text = text.replace(
    /\b(visited|met|helped|assisted|interviewed|spoke with|talked to)\s+([A-Z][a-z]+\s+[A-Z][a-z]+)\b/g,
    (full, verb: string, candidateName: string) => {
      if (PLACE_OR_ORG_NAMES.has(candidateName.toLowerCase())) return full;
      return `${verb} [REDACTED_NAME]`;
    }
  );

  // Explicit ID / birth-certificate numbers (require at least one digit in ID token)
  text = text.replace(
    /\b(?:id|national id|birth cert|certificate|passport|card)\s*(?:no|number|#|:)?\s*(?=[A-Z0-9-]*\d)[A-Z0-9-]{4,}\b/gi,
    "[REDACTED_ID]"
  );

  return text.replace(/\s{2,}/g, " ").trim();
}

function parseAudioDataUrl(dataUrl: string): { mimeType: string; bytes: Buffer; ext: string } {
  const match = /^data:([^;,]+)(?:;[^;,]+)*;base64,(.+)$/s.exec(dataUrl.trim());
  if (!match) {
    throw new AiError("Audio must be a valid base64 data URL.", 400);
  }
  const mimeType = match[1].toLowerCase().split(";")[0].trim();
  const allowedMimes = new Set([
    "audio/webm",
    "audio/ogg",
    "audio/mp4",
    "audio/mpeg",
    "audio/mp3",
    "audio/wav",
    "audio/wave",
    "audio/x-wav",
    "audio/flac",
  ]);
  if (!allowedMimes.has(mimeType)) {
    throw new AiError(`Unsupported audio format: ${mimeType}`, 400);
  }

  const bytes = Buffer.from(match[2], "base64");
  if (bytes.length === 0 || bytes.length > MAX_AUDIO_BYTES) {
    throw new AiError("Audio recording is empty or exceeds the 12 MB limit.", 400);
  }

  const extMap: Record<string, string> = {
    "audio/webm": "webm",
    "audio/ogg": "ogg",
    "audio/mp4": "m4a",
    "audio/mpeg": "mp3",
    "audio/mp3": "mp3",
    "audio/wav": "wav",
    "audio/wave": "wav",
    "audio/x-wav": "wav",
    "audio/flac": "flac",
  };
  const normalizedMime =
    mimeType === "audio/wave" || mimeType === "audio/x-wav"
      ? "audio/wav"
      : mimeType === "audio/mp3"
        ? "audio/mpeg"
        : mimeType;
  return { mimeType: normalizedMime, bytes, ext: extMap[mimeType] || "wav" };
}

export async function transcribeAudioWithZai(options: {
  audioDataUrl: string;
  language?: "en" | "pis";
}): Promise<VoiceTranscriptionResult> {
  const apiKey = (process.env.ZAI_API_KEY || "").trim();
  if (!apiKey) {
    throw new AiError("Voice transcription service (Z.ai ASR) is not configured.", 503);
  }

  const { mimeType, bytes, ext } = parseAudioDataUrl(options.audioDataUrl);
  const primaryModel = (process.env.ZAI_ASR_MODEL || "glm-asr-2512").trim();
  const modelsToTry = primaryModel === "glm-asr" ? ["glm-asr"] : [primaryModel, "glm-asr"];

  let lastError: AiError | null = null;
  for (const model of modelsToTry) {
    const form = new FormData();
    const blob = new Blob([new Uint8Array(bytes)], { type: mimeType });
    form.append("file", blob, `field-note.${ext}`);
    form.append("model", model);
    form.append(
      "prompt",
      options.language === "pis"
        ? "Solomon Islands Pijin and English community field report: Honiara, Auki, Kirakira, Ulawa, Guadalcanal, Malaita, Makira, wara, tank, baehol, haus, skul, pikinini, bisnis, SBD."
        : "Solomon Islands English field report: Honiara, Auki, Kirakira, Ulawa, Guadalcanal, Malaita, Makira, WASH borehole, gravity tap, roof repair, P-13 school, micro-enterprise SBD."
    );

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 30_000);
    try {
      const response = await fetch(ZAI_ASR_URL, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiKey}`,
        },
        body: form,
        signal: controller.signal,
      });

      if (!response.ok) {
        const errBody = await response.text().catch(() => "");
        if (errBody.includes("1214") || /not supported for transcriptions/i.test(errBody)) {
          throw new AiError(
            "Audio format was not WAV/MP3 for Z.ai ASR. Please record a fresh voice note.",
            400
          );
        }
        const canFallback =
          (response.status === 400 || response.status === 404) &&
          model !== modelsToTry[modelsToTry.length - 1];
        lastError = new AiError(
          `Z.ai ASR error (${response.status}): ${errBody.slice(0, 180)}`,
          response.status >= 500 ? 502 : response.status
        );
        if (canFallback) continue;
        throw lastError;
      }

      const payload = (await response.json()) as { text?: unknown; transcript?: unknown };
      const text =
        typeof payload.text === "string"
          ? payload.text.trim()
          : typeof payload.transcript === "string"
            ? payload.transcript.trim()
            : "";

      if (!text) {
        throw new AiError("No speech detected in the recording. Please try speaking again.", 422);
      }

      return {
        transcript: text,
        asrProvider: "z.ai",
        asrModel: model,
      };
    } catch (err) {
      if (err instanceof AiError) {
        lastError = err;
        if (err.status === 400 || err.status === 404) continue;
        throw err;
      }
      const message = err instanceof Error ? err.message : "Voice transcription request failed";
      throw new AiError(message, 502);
    } finally {
      clearTimeout(timer);
    }
  }

  throw lastError || new AiError("Voice transcription failed.", 502);
}

const VALID_PROVINCES: FieldProvince[] = [
  "Guadalcanal",
  "Malaita",
  "Western Province",
  "Isabel",
  "Makira",
];

const VALID_TEMPLATES: FieldTemplateType[] = [
  "wash_build",
  "home_repair",
  "p13_education",
  "business_log",
  "general",
];

function detectProvinceAndLocation(text: string): { province: FieldProvince; location: string } {
  const lower = text.toLowerCase();
  if (lower.includes("auki")) return { province: "Malaita", location: "Auki, Malaita" };
  if (lower.includes("malaita")) return { province: "Malaita", location: "Malaita" };
  if (lower.includes("ulawa")) return { province: "Makira", location: "Ulawa, Makira" };
  if (lower.includes("kirakira") || lower.includes("kira kira")) {
    return { province: "Makira", location: "Kirakira, Makira" };
  }
  if (lower.includes("makira")) return { province: "Makira", location: "Makira" };
  if (lower.includes("gizo") || lower.includes("munda") || lower.includes("western")) {
    return {
      province: "Western Province",
      location: lower.includes("gizo")
        ? "Gizo, Western Province"
        : lower.includes("munda")
          ? "Munda, Western Province"
          : "Western Province",
    };
  }
  if (lower.includes("buala") || lower.includes("isabel")) {
    return { province: "Isabel", location: lower.includes("buala") ? "Buala, Isabel" : "Isabel" };
  }
  if (lower.includes("honiara")) return { province: "Guadalcanal", location: "Honiara" };
  return { province: "Guadalcanal", location: "Guadalcanal" };
}

function detectTemplateType(text: string, hint?: FieldTemplateType): FieldTemplateType {
  const lower = text.toLowerCase();
  if (
    /\b(water|wash|borehole|bore hole|pump|tank|tap|sanitation|latrine|toilet|wara|baehol|tangk)\b/.test(
      lower
    )
  ) {
    return "wash_build";
  }
  if (
    /\b(repair|home repair|roof|storm|house|cyclone|timber|iron sheet|haus|rufu|fiksim)\b/.test(
      lower
    )
  ) {
    return "home_repair";
  }
  if (
    /\b(school|p-?13|student|pupil|tutor|literacy|tuition|uniform|classroom|skul|pikinini|tisa)\b/.test(
      lower
    )
  ) {
    return "p13_education";
  }
  if (
    /\b(business|shop|enterprise|revenue|sales|sbd|solar|market|stock|loan|bisnis|selen|mani)\b/.test(
      lower
    )
  ) {
    return "business_log";
  }
  return hint && VALID_TEMPLATES.includes(hint) ? hint : "general";
}

function extractCounts(text: string): { beneficiaries: number; monthlyRevenueSbd?: number } {
  let beneficiaries = 1;
  const benMatch =
    text.match(
      /\b(\d{1,4})\s+(?:people|person|households?|families|family|students?|pupils?|children|pikinini|man|pipol|famelis?|homes?|houses?|trainees?)\b/i
    ) || text.match(/\b(?:for|helped|served|reached|gat|fo)\s+(\d{1,4})\b/i);

  if (benMatch) {
    const parsed = Number.parseInt(benMatch[1], 10);
    if (Number.isFinite(parsed) && parsed > 0 && parsed <= 5000) {
      beneficiaries = parsed;
    }
  }

  let monthlyRevenueSbd: number | undefined;
  const revMatch =
    text.match(/\bsbd\s*\$?\s*(\d[\d,]{1,7})\b/i) ||
    text.match(/\b(\d[\d,]{1,7})\s*sbd\b/i) ||
    text.match(/\$\s*(\d[\d,]{1,7})\b/) ||
    text.match(/\b(\d[\d,]{1,7})\s*(?:dollars|dolas)\b/i);

  if (revMatch) {
    const parsed = Number.parseInt(revMatch[1].replace(/,/g, ""), 10);
    if (Number.isFinite(parsed) && parsed > 0 && parsed <= 1_000_000) {
      monthlyRevenueSbd = parsed;
    }
  }

  return { beneficiaries, monthlyRevenueSbd };
}

export function heuristicExtractFieldDraft(
  cleanedTranscript: string,
  templateHint?: FieldTemplateType
): ExtractedFieldDraft {
  const lower = cleanedTranscript.toLowerCase();
  const templateType = detectTemplateType(cleanedTranscript, templateHint);
  const { province, location } = detectProvinceAndLocation(cleanedTranscript);
  const { beneficiaries, monthlyRevenueSbd } = extractCounts(cleanedTranscript);

  const templateData: Record<string, string | number | boolean> = {};
  if (templateType === "wash_build") {
    templateData.waterSource = lower.includes("rain")
      ? "Rainwater tank"
      : lower.includes("gravity")
        ? "Gravity tap"
        : lower.includes("latrine") || lower.includes("toilet")
          ? "Sanitation block"
          : "Borehole";
    templateData.pumpFlowTested = /\b(test|tested|working|good|flow|strong|gud|wok)\b/.test(lower);
  } else if (templateType === "home_repair") {
    templateData.workType = lower.includes("roof") || lower.includes("rufu")
      ? "Roof & structural"
      : lower.includes("sanitation") || lower.includes("toilet")
        ? "Sanitation & drainage"
        : "Full rebuild";
    templateData.minorInHousehold = /\b(child|children|minor|kid|student|pikinini)\b/.test(lower);
  } else if (templateType === "p13_education") {
    templateData.sessionTopic = lower.includes("uniform")
      ? "Uniform & supply support"
      : lower.includes("math")
        ? "Mathematics tutoring"
        : lower.includes("parent")
          ? "Parent workshop"
          : "Literacy & reading";
    templateData.schoolSuppliesDistributed = /\b(book|bag|uniform|pen|supply|supplies)\b/.test(
      lower
    );
  } else if (templateType === "business_log") {
    templateData.enterpriseName = lower.includes("solar")
      ? "Community solar enterprise"
      : lower.includes("farm") || lower.includes("cocoa") || lower.includes("fish")
        ? "Agri-fisheries venture"
        : "Local shop / micro-enterprise";
    if (typeof monthlyRevenueSbd === "number") {
      templateData.monthlyRevenueSbd = monthlyRevenueSbd;
    }
  }

  const minorPresent = /\b(child|children|minor|pupil|student|school|pikinini)\b/.test(lower);

  return {
    templateType,
    province,
    location,
    beneficiaries,
    ...(typeof monthlyRevenueSbd === "number" ? { monthlyRevenueSbd } : {}),
    templateData,
    minorPresent,
    summaryNotes: cleanedTranscript,
  };
}

export async function extractFieldDraftFromTranscript(options: {
  transcript: string;
  templateHint?: FieldTemplateType;
  language?: "en" | "pis";
}): Promise<VoiceExtractResult> {
  const cleanedTranscript = scrubBeneficiaryPii(options.transcript);
  const heuristic = heuristicExtractFieldDraft(cleanedTranscript, options.templateHint);

  if (!aiConfigured() || !cleanedTranscript) {
    return {
      cleanedTranscript,
      aiUsed: false,
      aiModel: null,
      draft: heuristic,
    };
  }

  const system = [
    "You extract structured NGO field-report data from already anonymized Solomon Islands English or Solomon Islands Pijin notes.",
    "STRICT PRIVACY RULE: Never output real personal names, emails, or phone numbers.",
    "Return ONLY valid JSON with these keys:",
    `{`,
    `  "templateType": "wash_build" | "home_repair" | "p13_education" | "business_log" | "general",`,
    `  "province": "Guadalcanal" | "Malaita" | "Western Province" | "Isabel" | "Makira",`,
    `  "location": string (short village/town label like "Auki, Malaita" or "Honiara"),`,
    `  "beneficiaries": integer (1..5000),`,
    `  "monthlyRevenueSbd": number or null (only for business_log when money/SBD mentioned),`,
    `  "minorPresent": boolean (true if children/students are mentioned),`,
    `  "templateData": object (use waterSource/pumpFlowTested for wash_build; workType/minorInHousehold for home_repair; sessionTopic/schoolSuppliesDistributed for p13_education; enterpriseName for business_log),`,
    `  "summaryNotes": string (1-2 clear plain English sentences summarizing the work without any PII)`,
    `}`,
  ].join("\n");

  const user = [
    `Language spoken: ${options.language === "pis" ? "Solomon Islands Pijin" : "English"}`,
    `Selected category hint: ${options.templateHint || "auto"}`,
    `Scrubbed field note: """${cleanedTranscript}"""`,
  ].join("\n");

  try {
    const raw = await aiJson<Record<string, unknown>>({
      system,
      user,
      maxTokens: 320,
      temperature: 0.1,
    });

    const templateType = VALID_TEMPLATES.includes(raw.templateType as FieldTemplateType)
      ? (raw.templateType as FieldTemplateType)
      : heuristic.templateType;
    const province = VALID_PROVINCES.includes(raw.province as FieldProvince)
      ? (raw.province as FieldProvince)
      : heuristic.province;
    const location =
      typeof raw.location === "string" && raw.location.trim().length > 0
        ? scrubBeneficiaryPii(raw.location).slice(0, 80)
        : heuristic.location;

    const rawBen = Number(raw.beneficiaries);
    const beneficiaries =
      Number.isFinite(rawBen) && rawBen >= 1 && rawBen <= 5000
        ? Math.round(rawBen)
        : heuristic.beneficiaries;

    const rawRev = raw.monthlyRevenueSbd == null ? NaN : Number(raw.monthlyRevenueSbd);
    const monthlyRevenueSbd =
      Number.isFinite(rawRev) && rawRev > 0 && rawRev <= 1_000_000
        ? Math.round(rawRev)
        : heuristic.monthlyRevenueSbd;

    const templateData: Record<string, string | number | boolean> = {
      ...heuristic.templateData,
    };
    if (raw.templateData && typeof raw.templateData === "object") {
      for (const [k, v] of Object.entries(raw.templateData as Record<string, unknown>)) {
        if (typeof v === "string") templateData[k] = scrubBeneficiaryPii(v).slice(0, 80);
        else if (typeof v === "number" || typeof v === "boolean") templateData[k] = v;
      }
    }

    const summaryNotes =
      typeof raw.summaryNotes === "string" && raw.summaryNotes.trim().length > 0
        ? scrubBeneficiaryPii(raw.summaryNotes).slice(0, 400)
        : heuristic.summaryNotes;

    return {
      cleanedTranscript,
      aiUsed: true,
      aiModel: aiModel(),
      draft: {
        templateType,
        province,
        location,
        beneficiaries,
        ...(typeof monthlyRevenueSbd === "number" ? { monthlyRevenueSbd } : {}),
        templateData,
        minorPresent: typeof raw.minorPresent === "boolean" ? raw.minorPresent : heuristic.minorPresent,
        summaryNotes,
      },
    };
  } catch {
    return {
      cleanedTranscript,
      aiUsed: false,
      aiModel: null,
      draft: heuristic,
    };
  }
}
