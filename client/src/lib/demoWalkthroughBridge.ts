import type { DonorUpdateDraft, FieldEntry } from "../data/mockSrcaData";

export const DEMO_CHANNEL_NAME = "srca-demo-walkthrough-v1";
export const DEMO_AUKI_ENTRY_ID = "FE-DEMO-AUKI-01";

export type DemoBridgeMessage =
  | { type: "SYNC_STATE"; fieldEntries: FieldEntry[]; donorUpdates: DonorUpdateDraft[] }
  | { type: "REQUEST_STATE" }
  | { type: "RESET_DEMO" }
  | { type: "ENSURE_PENDING_DEMO_ENTRY" }
  | { type: "ENSURE_APPROVED_DEMO_ENTRY" };

interface SharedDemoSandbox {
  fieldEntries: FieldEntry[];
  donorUpdates: DonorUpdateDraft[];
  listeners: Set<(msg: DemoBridgeMessage) => void>;
}

declare global {
  interface Window {
    __SRCA_DEMO_SANDBOX__?: SharedDemoSandbox;
  }
}

/**
 * Returns true ONLY when this document is embedded in a same-origin iframe
 * hosted inside our own /demo presentation route with ?demoPreview=1 or ?demoWalkthrough=1.
 * Never activates on top-level tabs or external origins, and never calls privileged server APIs.
 */
export function isDemoIframePreview(): boolean {
  if (typeof window === "undefined") return false;
  try {
    if (window.self === window.top) return false;
    if (window.parent.location.origin !== window.location.origin) return false;
    if (!window.parent.location.pathname.startsWith("/demo")) return false;
    const params = new URLSearchParams(window.location.search);
    return params.get("demoPreview") === "1" || params.get("demoWalkthrough") === "1";
  } catch {
    return false;
  }
}

export function isDemoWalkthroughFrame(): boolean {
  if (!isDemoIframePreview()) return false;
  try {
    return new URLSearchParams(window.location.search).get("demoWalkthrough") === "1";
  } catch {
    return false;
  }
}

export function createDemoAukiEntry(status: "pending" | "approved"): FieldEntry {
  return {
    id: DEMO_AUKI_ENTRY_ID,
    clientUuid: "fld-demo-auki-wash-01",
    templateType: "wash_build",
    projectOrBusiness: "Outer-Island Outreach (Malaita / Ulawa)",
    province: "Malaita",
    siteName: "Auki",
    pillar: "basic-human-needs",
    entryType: "people served",
    date: "2026-12-04",
    gps: "-8.7676, 160.7033",
    peopleServed: 2,
    waterSystemsBuilt: 1,
    photoLabel: "auki-wash-station.webp",
    photoCompressedKb: 112,
    photoUrl: "/images/real-wash-station.webp",
    photoAlt: "Completed household rainwater tank and wash station in Auki, Malaita",
    consentPersonName: "Mary Talo",
    isMinor: false,
    consentWithdrawn: false,
    note: "Installed rainwater tank & wash sink for 2 family members in Auki.",
    recordedBy: "Samuel K.",
    reviewStatus: status
  };
}

function getHostSandbox(): SharedDemoSandbox | null {
  if (typeof window === "undefined") return null;
  try {
    const host = window.top ?? window;
    if (host.location.origin !== window.location.origin) return null;
    if (!host.__SRCA_DEMO_SANDBOX__) {
      host.__SRCA_DEMO_SANDBOX__ = {
        fieldEntries: [],
        donorUpdates: [],
        listeners: new Set()
      };
    }
    return host.__SRCA_DEMO_SANDBOX__;
  } catch {
    return null;
  }
}

export function publishDemoMessage(msg: DemoBridgeMessage): void {
  const sandbox = getHostSandbox();
  if (sandbox) {
    if (msg.type === "SYNC_STATE") {
      sandbox.fieldEntries = msg.fieldEntries;
      sandbox.donorUpdates = msg.donorUpdates;
    }
    for (const listener of sandbox.listeners) {
      try {
        listener(msg);
      } catch {
        // Ignore stale iframe listener errors
      }
    }
  }

  if (typeof BroadcastChannel !== "undefined") {
    try {
      const ch = new BroadcastChannel(DEMO_CHANNEL_NAME);
      ch.postMessage(msg);
      ch.close();
    } catch {
      // Ignore BroadcastChannel errors
    }
  }
}

export function subscribeDemoMessages(handler: (msg: DemoBridgeMessage) => void): () => void {
  const sandbox = getHostSandbox();
  sandbox?.listeners.add(handler);

  let ch: BroadcastChannel | null = null;
  if (typeof BroadcastChannel !== "undefined") {
    try {
      ch = new BroadcastChannel(DEMO_CHANNEL_NAME);
      ch.onmessage = (ev: MessageEvent<DemoBridgeMessage>) => {
        if (ev.data && typeof ev.data.type === "string") {
          handler(ev.data);
        }
      };
    } catch {
      ch = null;
    }
  }

  return () => {
    sandbox?.listeners.delete(handler);
    try {
      ch?.close();
    } catch {
      // Ignore close errors
    }
  };
}

export function readSharedDemoState(): {
  fieldEntries: FieldEntry[];
  donorUpdates: DonorUpdateDraft[];
} | null {
  const sandbox = getHostSandbox();
  if (!sandbox || sandbox.fieldEntries.length === 0) return null;
  return {
    fieldEntries: sandbox.fieldEntries,
    donorUpdates: sandbox.donorUpdates
  };
}
