import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { ClipboardCheck, MapPin, MessageCircle } from "lucide-react";
import { WorkerMessagesPanel } from "../../components/admin/WorkerMessagesPanel";
import { WorkersMapPanel } from "../../components/admin/WorkersMapPanel";
import { usePrototype } from "../../context/PrototypeContext";
import { FieldReviewPage } from "./FieldReviewPage";

export type WorkersHubTab = "approvals" | "messages" | "map";

export function WorkersHubPage({ initialTab }: { initialTab?: WorkersHubTab }) {
  const { fieldEntries, conflicts } = usePrototype();
  const [searchParams, setSearchParams] = useSearchParams();
  const paramTab = searchParams.get("tab") as WorkersHubTab | null;

  const [tab, setTab] = useState<WorkersHubTab>(
    paramTab && ["approvals", "messages", "map"].includes(paramTab)
      ? paramTab
      : initialTab || "approvals"
  );
  const [unreadChats, setUnreadChats] = useState(0);
  const [selectedWorkerId, setSelectedWorkerId] = useState<string | null>(null);
  const [mapWorkerFilter, setMapWorkerFilter] = useState<string | null>(null);

  useEffect(() => {
    if (paramTab && ["approvals", "messages", "map"].includes(paramTab)) {
      setTab(paramTab);
    } else if (initialTab) {
      setTab(initialTab);
    }
  }, [paramTab, initialTab]);

  useEffect(() => {
    fetch("/api/workers/messages", { credentials: "include" })
      .then((r) => (r.ok ? r.json() : null))
      .then((d: { unreadForAdmin?: number } | null) => {
        if (d && typeof d.unreadForAdmin === "number") {
          setUnreadChats(d.unreadForAdmin);
        }
      })
      .catch(() => undefined);
  }, []);

  const switchTab = (next: WorkersHubTab) => {
    setTab(next);
    setSearchParams({ tab: next }, { replace: true });
  };

  const pendingApprovals =
    fieldEntries.filter((e) => e.reviewStatus === "pending").length +
    conflicts.filter((c) => !c.resolvedChoice).length;

  return (
    <div className="space-y-5">
      <section className="rounded-2xl border border-[#E2E8EE] bg-white p-4 sm:p-5 shadow-2xs flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-[#111820]">Workers</h1>
          <p className="mt-0.5 text-xs sm:text-sm text-[#4E5D6C]">
            Approve field reports, message workers, and view team locations.
          </p>
        </div>

        <div className="flex flex-wrap gap-2" role="tablist" aria-label="Workers sections">
          <button
            type="button"
            role="tab"
            aria-selected={tab === "approvals"}
            onClick={() => switchTab("approvals")}
            className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-full border px-4 py-1.5 text-xs font-semibold cursor-pointer transition-colors ${
              tab === "approvals"
                ? "border-[#0F4477] bg-[#0F4477] text-white"
                : "border-[#E2E8EE] bg-white text-[#4E5D6C] hover:text-[#111820]"
            }`}
          >
            <ClipboardCheck className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Approvals</span>
            {pendingApprovals > 0 && (
              <span
                className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold tabular-nums ${
                  tab === "approvals"
                    ? "bg-white/20 text-white"
                    : "bg-[#FBF5E6] text-[#946208]"
                }`}
              >
                {pendingApprovals}
              </span>
            )}
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={tab === "messages"}
            onClick={() => switchTab("messages")}
            className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-full border px-4 py-1.5 text-xs font-semibold cursor-pointer transition-colors ${
              tab === "messages"
                ? "border-[#0F4477] bg-[#0F4477] text-white"
                : "border-[#E2E8EE] bg-white text-[#4E5D6C] hover:text-[#111820]"
            }`}
          >
            <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Messages</span>
            {unreadChats > 0 && (
              <span
                className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold tabular-nums ${
                  tab === "messages"
                    ? "bg-white/20 text-white"
                    : "bg-[#0084FF] text-white"
                }`}
              >
                {unreadChats}
              </span>
            )}
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={tab === "map"}
            onClick={() => switchTab("map")}
            className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-full border px-4 py-1.5 text-xs font-semibold cursor-pointer transition-colors ${
              tab === "map"
                ? "border-[#0F4477] bg-[#0F4477] text-white"
                : "border-[#E2E8EE] bg-white text-[#4E5D6C] hover:text-[#111820]"
            }`}
          >
            <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Map &amp; Team</span>
          </button>
        </div>
      </section>

      {tab === "approvals" && <FieldReviewPage embedded />}

      {tab === "messages" && (
        <WorkerMessagesPanel
          selectedWorkerId={selectedWorkerId}
          onSelectWorkerId={setSelectedWorkerId}
          onUnreadChange={setUnreadChats}
          onViewOnMap={(workerName) => {
            setMapWorkerFilter(workerName);
            switchTab("map");
          }}
        />
      )}

      {tab === "map" && (
        <WorkersMapPanel
          selectedWorkerFilter={mapWorkerFilter}
          onMessageWorker={(workerId) => {
            setSelectedWorkerId(workerId);
            switchTab("messages");
          }}
        />
      )}
    </div>
  );
}
