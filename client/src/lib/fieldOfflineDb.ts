import type { FieldEntry, FieldTemplateType, OfflineConflict } from "../data/mockSrcaData";
import type { FieldLang } from "./fieldI18n";

export interface FieldAccount {
  id: string;
  displayName: string;
  role: "field" | "coordinator";
  defaultIsland: string;
  defaultProvince: FieldEntry["province"];
  avatarColor: string;
}

export const DEFAULT_SEEDED_FIELD_ACCOUNTS: FieldAccount[] = [
  {
    id: "ACC-MERE",
    displayName: "Mere T.",
    role: "field",
    defaultIsland: "Honiara",
    defaultProvince: "Guadalcanal",
    avatarColor: "#0E7C5B",
  },
  {
    id: "ACC-SIONE",
    displayName: "Sione K.",
    role: "field",
    defaultIsland: "Auki",
    defaultProvince: "Malaita",
    avatarColor: "#0A5C8A",
  },
  {
    id: "ACC-LINA",
    displayName: "Lina R.",
    role: "field",
    defaultIsland: "Kirakira",
    defaultProvince: "Makira",
    avatarColor: "#C26D10",
  },
  {
    id: "ACC-AUSTIN",
    displayName: "David R.",
    role: "coordinator",
    defaultIsland: "Honiara",
    defaultProvince: "Guadalcanal",
    avatarColor: "#3B5B78",
  },
];

export function sanitizeFieldAccounts(accounts: FieldAccount[]): FieldAccount[] {
  return accounts
    .filter((acc) => !/joe+\s*m[ao]ma|tanner\s+is\s+cool/i.test(acc.displayName.trim()))
    .map((acc) =>
      acc.id === "ACC-AUSTIN" || acc.displayName.trim().toLowerCase() === "austin pence"
        ? { ...acc, displayName: "David R." }
        : acc
    );
}

export interface OfflineQueueItem extends FieldEntry {
  clientUuid: string;
  queuedLocally: boolean;
  templateType?: FieldTemplateType;
  monthlyRevenueSbd?: number;
  templateData?: Record<string, unknown>;
  photoDataUrl?: string;
  beforePhotoDataUrl?: string;
  photoPendingWifi?: boolean;
  textSyncedAwaitingPhoto?: boolean;
  voiceNoteTranscript?: string;
  voiceAudioDataUrl?: string;
  voiceMimeType?: string;
  targetEntryId?: string;
  baseRevision?: number;
  forceConflictDemo?: boolean;
}

export interface PendingOfflineAccount {
  localId: string;
  displayName: string;
  pin: string;
  defaultIsland: string;
  defaultProvince: FieldEntry["province"];
}

export interface FieldOfflineMeta {
  wifiOnlyPhotos: boolean;
  isOfflineMode?: boolean;
  fieldLang?: FieldLang;
  lastRecordedBy?: string;
  currentFieldAccount?: FieldAccount | null;
  cachedAccounts?: FieldAccount[];
  offlinePinHashes?: Record<string, string>;
  pendingAccounts?: PendingOfflineAccount[];
  totalKbSynced: number;
  lastSyncedAt: string | null;
  cachedEntries?: FieldEntry[];
  cachedConflicts?: OfflineConflict[];
}

export async function hashOfflinePin(pin: string): Promise<string> {
  const input = `srca-pin-v1:${pin}`;
  if (typeof crypto !== "undefined" && crypto.subtle) {
    const buf = new TextEncoder().encode(input);
    const digest = await crypto.subtle.digest("SHA-256", buf);
    return Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("");
  }
  return `plain:${pin}`;
}

const DB_NAME = "srca_field_offline_v1";
const DB_VERSION = 1;
const QUEUE_STORE = "queue";
const META_STORE = "meta";
const META_KEY = "state";
const FALLBACK_QUEUE_KEY = "srca_field_queue_fallback_v1";
const FALLBACK_META_KEY = "srca_field_meta_fallback_v1";

function hasIndexedDb(): boolean {
  return typeof window !== "undefined" && typeof window.indexedDB !== "undefined";
}

let sharedDbPromise: Promise<IDBDatabase> | null = null;

function openDb(): Promise<IDBDatabase> {
  if (sharedDbPromise) return sharedDbPromise;
  sharedDbPromise = new Promise<IDBDatabase>((resolve, reject) => {
    const req = window.indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(QUEUE_STORE)) {
        db.createObjectStore(QUEUE_STORE, { keyPath: "clientUuid" });
      }
      if (!db.objectStoreNames.contains(META_STORE)) {
        db.createObjectStore(META_STORE);
      }
    };
    req.onsuccess = () => {
      const db = req.result;
      db.onversionchange = () => {
        db.close();
        sharedDbPromise = null;
      };
      resolve(db);
    };
    req.onerror = () => {
      sharedDbPromise = null;
      reject(req.error);
    };
  });
  return sharedDbPromise;
}

function readFallbackQueue(): OfflineQueueItem[] {
  try {
    const raw = window.localStorage.getItem(FALLBACK_QUEUE_KEY);
    return raw ? (JSON.parse(raw) as OfflineQueueItem[]) : [];
  } catch {
    return [];
  }
}

function writeFallbackQueue(items: OfflineQueueItem[]): void {
  try {
    window.localStorage.setItem(FALLBACK_QUEUE_KEY, JSON.stringify(items));
  } catch {
    // Ignore storage quota errors in restricted test environments
  }
}

export async function loadOfflineQueue(): Promise<OfflineQueueItem[]> {
  if (!hasIndexedDb()) return readFallbackQueue();
  try {
    const db = await openDb();
    return await new Promise((resolve) => {
      const tx = db.transaction(QUEUE_STORE, "readonly");
      const req = tx.objectStore(QUEUE_STORE).getAll();
      req.onsuccess = () => {
        const rows = (req.result as OfflineQueueItem[]) || [];
        rows.sort((a, b) => (b.date || "").localeCompare(a.date || ""));
        resolve(rows);
      };
      req.onerror = () => resolve(readFallbackQueue());
    });
  } catch {
    return readFallbackQueue();
  }
}

export async function saveOfflineQueue(items: OfflineQueueItem[]): Promise<void> {
  if (!hasIndexedDb()) {
    writeFallbackQueue(items);
    return;
  }
  try {
    const db = await openDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(QUEUE_STORE, "readwrite");
      const store = tx.objectStore(QUEUE_STORE);
      store.clear();
      for (const item of items) {
        store.put(item);
      }
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    writeFallbackQueue(items);
  }
}

export async function loadOfflineMeta(): Promise<FieldOfflineMeta> {
  const defaultMeta: FieldOfflineMeta = {
    wifiOnlyPhotos: false,
    totalKbSynced: 0,
    lastSyncedAt: null
  };
  if (!hasIndexedDb()) {
    try {
      const raw = window.localStorage.getItem(FALLBACK_META_KEY);
      return raw ? { ...defaultMeta, ...(JSON.parse(raw) as Partial<FieldOfflineMeta>) } : defaultMeta;
    } catch {
      return defaultMeta;
    }
  }
  try {
    const db = await openDb();
    return await new Promise((resolve) => {
      const tx = db.transaction(META_STORE, "readonly");
      const req = tx.objectStore(META_STORE).get(META_KEY);
      req.onsuccess = () =>
        resolve(req.result ? { ...defaultMeta, ...(req.result as Partial<FieldOfflineMeta>) } : defaultMeta);
      req.onerror = () => resolve(defaultMeta);
    });
  } catch {
    return defaultMeta;
  }
}

export async function saveOfflineMeta(meta: FieldOfflineMeta): Promise<void> {
  if (!hasIndexedDb()) {
    try {
      window.localStorage.setItem(FALLBACK_META_KEY, JSON.stringify(meta));
    } catch {
      // Ignore storage quota errors
    }
    return;
  }
  try {
    const db = await openDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(META_STORE, "readwrite");
      tx.objectStore(META_STORE).put(meta, META_KEY);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    try {
      window.localStorage.setItem(FALLBACK_META_KEY, JSON.stringify(meta));
    } catch {
      // Ignore storage quota errors
    }
  }
}
