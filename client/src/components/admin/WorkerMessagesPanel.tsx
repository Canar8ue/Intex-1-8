import { ChevronLeft, MapPin, Search, Send } from "lucide-react";
import { FormEvent, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { usePrototype } from "../../context/PrototypeContext";

interface WorkerChatItem {
  id: string;
  threadKey: string;
  direction: "in" | "out";
  fromAddress: string;
  fromName: string;
  subject: string;
  bodyText: string;
  isRead: boolean;
  createdAt: string;
}

interface WorkerThreadSummary {
  workerId: string;
  displayName: string;
  island: string;
  province: string;
  avatarColor: string;
  reportCount: number;
  unreadCount: number;
  messages: WorkerChatItem[];
  lastMessage: WorkerChatItem | null;
}

function initialsFor(name: string): string {
  return (
    name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((p) => p[0]?.toUpperCase() || "")
      .join("") || "W"
  );
}

function formatShortTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso.slice(0, 10);
  const now = new Date();
  const sameDay =
    date.getFullYear() === now.getFullYear() &&
    date.getMonth() === now.getMonth() &&
    date.getDate() === now.getDate();
  if (sameDay) {
    return date.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
  }
  return date.toLocaleDateString([], { month: "short", day: "numeric" });
}

interface WorkerMessagesPanelProps {
  selectedWorkerId?: string | null;
  onSelectWorkerId?: (workerId: string) => void;
  onViewOnMap?: (workerName: string) => void;
  onUnreadChange?: (unreadCount: number) => void;
}

export function WorkerMessagesPanel({
  selectedWorkerId,
  onSelectWorkerId,
  onViewOnMap,
  onUnreadChange
}: WorkerMessagesPanelProps) {
  const { fieldAccounts, fieldEntries, role, staffSession } = usePrototype();
  const isViewer = role === "viewer";
  const [messages, setMessages] = useState<WorkerChatItem[]>([]);
  const [searchQ, setSearchQ] = useState("");
  const [activeId, setActiveId] = useState<string>(selectedWorkerId || fieldAccounts[0]?.id || "ACC-MERE");
  const [mobileChatOpen, setMobileChatOpen] = useState(Boolean(selectedWorkerId));
  const [draft, setDraft] = useState("");
  const [sending, setSending] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const bottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (selectedWorkerId) {
      setActiveId(selectedWorkerId);
      setMobileChatOpen(true);
    }
  }, [selectedWorkerId]);

  const loadMessages = useCallback(async () => {
    try {
      const res = await fetch("/api/workers/messages", { credentials: "include" });
      if (!res.ok) return;
      const data = (await res.json()) as {
        messages?: WorkerChatItem[];
        unreadForAdmin?: number;
      };
      if (Array.isArray(data.messages)) {
        setMessages(data.messages);
      }
      if (typeof data.unreadForAdmin === "number") {
        onUnreadChange?.(data.unreadForAdmin);
      }
    } catch {
      // Offline/test safe
    }
  }, [onUnreadChange]);

  useEffect(() => {
    loadMessages();
    const timer = window.setInterval(loadMessages, 15000);
    return () => window.clearInterval(timer);
  }, [loadMessages]);

  const threads = useMemo<WorkerThreadSummary[]>(() => {
    const byKey = new Map<string, WorkerChatItem[]>();
    for (const m of messages) {
      const list = byKey.get(m.threadKey) || [];
      list.push(m);
      byKey.set(m.threadKey, list);
    }

    const built: WorkerThreadSummary[] = fieldAccounts.map((acc) => {
      const threadKey = `worker-${acc.id}`;
      const list = [...(byKey.get(threadKey) || [])].sort(
        (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
      );
      byKey.delete(threadKey);

      const unreadCount = list.filter((m) => m.direction === "out" && !m.isRead).length;
      const reportCount = fieldEntries.filter(
        (e) => e.recordedBy.toLowerCase() === acc.displayName.toLowerCase()
      ).length;

      return {
        workerId: acc.id,
        displayName: acc.displayName,
        island: acc.defaultIsland,
        province: acc.defaultProvince,
        avatarColor: acc.avatarColor,
        reportCount,
        unreadCount,
        messages: list,
        lastMessage: list[list.length - 1] ?? null
      };
    });

    // Include any extra worker threads that don't match a seeded account
    for (const [threadKey, rawList] of byKey.entries()) {
      const workerId = threadKey.replace(/^worker-/, "");
      const sorted = [...rawList].sort(
        (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
      );
      const fromWorker = sorted.find((m) => m.direction === "out");
      const name = fromWorker?.fromName || workerId;
      built.push({
        workerId,
        displayName: name,
        island: "Field",
        province: "Solomon Islands",
        avatarColor: "#0A5C8A",
        reportCount: fieldEntries.filter(
          (e) => e.recordedBy.toLowerCase() === name.toLowerCase()
        ).length,
        unreadCount: sorted.filter((m) => m.direction === "out" && !m.isRead).length,
        messages: sorted,
        lastMessage: sorted[sorted.length - 1] ?? null
      });
    }

    return built.sort((a, b) => {
      const ta = a.lastMessage ? new Date(a.lastMessage.createdAt).getTime() : 0;
      const tb = b.lastMessage ? new Date(b.lastMessage.createdAt).getTime() : 0;
      return tb - ta;
    });
  }, [messages, fieldAccounts, fieldEntries]);

  const filteredThreads = useMemo(() => {
    const q = searchQ.trim().toLowerCase();
    if (!q) return threads;
    return threads.filter(
      (th) =>
        th.displayName.toLowerCase().includes(q) ||
        th.island.toLowerCase().includes(q) ||
        (th.lastMessage?.bodyText.toLowerCase().includes(q) ?? false)
    );
  }, [threads, searchQ]);

  const activeThread = threads.find((th) => th.workerId === activeId) ?? threads[0] ?? null;

  const markRead = useCallback(
    async (workerId: string) => {
      if (isViewer) return;
      const targetKey = `worker-${workerId}`;
      const hasUnread = messages.some(
        (m) => m.threadKey === targetKey && m.direction === "out" && !m.isRead
      );
      if (!hasUnread) return;

      setMessages((prev) =>
        prev.map((m) =>
          m.threadKey === targetKey && m.direction === "out" ? { ...m, isRead: true } : m
        )
      );
      try {
        await fetch("/api/workers/messages/read", {
          method: "POST",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ workerId, readerRole: "office" })
        });
        await loadMessages();
      } catch {
        // Ignore
      }
    },
    [isViewer, messages, loadMessages]
  );

  useEffect(() => {
    if (activeThread) {
      markRead(activeThread.workerId);
    }
  }, [activeThread?.workerId, markRead]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [activeThread?.workerId, activeThread?.messages.length]);

  const selectWorker = (workerId: string) => {
    setActiveId(workerId);
    onSelectWorkerId?.(workerId);
    setMobileChatOpen(true);
    setErrorMsg(null);
  };

  const handleSend = async (e: FormEvent) => {
    e.preventDefault();
    if (!activeThread || !draft.trim() || sending || isViewer) return;
    const text = draft.trim();
    setSending(true);
    setErrorMsg(null);

    try {
      const resp = await fetch("/api/workers/messages", {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
          "X-SRCA-Role": role,
          "X-SRCA-Actor": staffSession?.name || "SRCA Office"
        },
        body: JSON.stringify({
          workerId: activeThread.workerId,
          workerName: activeThread.displayName,
          bodyText: text,
          senderRole: "office"
        })
      });
      if (!resp.ok) {
        const d = (await resp.json().catch(() => ({}))) as { error?: string };
        setErrorMsg(d.error || "Could not send message.");
        return;
      }
      const data = (await resp.json()) as { message?: WorkerChatItem };
      const created: WorkerChatItem = data.message ?? {
        id: `LOCAL-${Date.now()}`,
        threadKey: `worker-${activeThread.workerId}`,
        direction: "in",
        fromAddress: "office@solomonriseandcare.com",
        fromName: staffSession?.name || "SRCA Office",
        subject: `Worker Chat · ${activeThread.displayName}`,
        bodyText: text,
        isRead: true,
        createdAt: new Date().toISOString()
      };
      setMessages((prev) => [...prev, created]);
      setDraft("");
    } catch {
      setErrorMsg("Network error sending message.");
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="grid gap-4 lg:grid-cols-[310px_1fr] items-stretch">
      {/* Left: Worker Conversations List */}
      <div
        className={`rounded-2xl border border-[#E2E8EE] bg-white shadow-2xs flex flex-col overflow-hidden ${
          mobileChatOpen ? "hidden lg:flex" : "flex"
        }`}
      >
        <div className="p-3.5 border-b border-[#E2E8EE] space-y-2.5">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-[#111820]">Field Workers</h2>
            <span className="text-[11px] font-medium text-[#4E5D6C] tabular-nums">
              {threads.length} people
            </span>
          </div>
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#4E5D6C]" />
            <input
              type="search"
              value={searchQ}
              onChange={(e) => setSearchQ(e.target.value)}
              placeholder="Search worker or island..."
              aria-label="Search worker chats"
              className="w-full rounded-full bg-[#F2F4F7] pl-8 pr-3 py-2 text-xs text-[#111820] placeholder:text-[#65676B] focus:outline-2 focus:outline-[#0084FF]"
            />
          </div>
        </div>

        <div className="divide-y divide-[#F0F2F5] overflow-y-auto max-h-[520px]">
          {filteredThreads.map((th) => {
            const isSelected = activeThread?.workerId === th.workerId;
            const previewText = th.lastMessage
              ? `${th.lastMessage.direction === "in" ? "You: " : ""}${th.lastMessage.bodyText}`
              : `${th.island}, ${th.province} · Start chat`;
            return (
              <button
                key={th.workerId}
                type="button"
                onClick={() => selectWorker(th.workerId)}
                className={`flex w-full items-center gap-3 px-3.5 py-3 text-left transition-colors cursor-pointer ${
                  isSelected ? "bg-[#EBF4FF]" : "hover:bg-[#F7F9FB]"
                }`}
              >
                <span
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-xs font-extrabold text-white"
                  style={{ backgroundColor: th.avatarColor }}
                >
                  {initialsFor(th.displayName)}
                </span>

                <div className="min-w-0 flex-1">
                  <div className="flex items-baseline justify-between gap-2">
                    <span
                      className={`truncate text-sm ${
                        th.unreadCount > 0 ? "font-extrabold text-[#111820]" : "font-bold text-[#111820]"
                      }`}
                    >
                      {th.displayName}
                    </span>
                    {th.lastMessage && (
                      <span className="shrink-0 text-[11px] text-[#65676B] tabular-nums">
                        {formatShortTime(th.lastMessage.createdAt)}
                      </span>
                    )}
                  </div>
                  <p
                    className={`mt-0.5 truncate text-xs ${
                      th.unreadCount > 0 ? "font-semibold text-[#111820]" : "text-[#65676B]"
                    }`}
                  >
                    {previewText}
                  </p>
                </div>

                {th.unreadCount > 0 && (
                  <span className="inline-flex h-5 min-w-[20px] shrink-0 items-center justify-center rounded-full bg-[#0084FF] px-1.5 text-[10px] font-bold text-white tabular-nums">
                    {th.unreadCount}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Right: Messenger Chat Window */}
      <div
        className={`rounded-2xl border border-[#E2E8EE] bg-white shadow-2xs flex flex-col min-h-[460px] max-h-[600px] ${
          mobileChatOpen ? "flex" : "hidden lg:flex"
        }`}
      >
        {!activeThread ? (
          <div className="flex-1 flex items-center justify-center p-8 text-xs text-[#4E5D6C]">
            Select a field worker to start messaging.
          </div>
        ) : (
          <>
            <div className="flex items-center justify-between gap-2 border-b border-[#E5E8EC] px-3.5 py-2.5">
              <div className="flex items-center gap-2.5 min-w-0">
                <button
                  type="button"
                  onClick={() => setMobileChatOpen(false)}
                  aria-label="Back to worker list"
                  className="lg:hidden flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[#0084FF] hover:bg-[#F0F2F5]"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
                <span
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-xs font-extrabold text-white"
                  style={{ backgroundColor: activeThread.avatarColor }}
                >
                  {initialsFor(activeThread.displayName)}
                </span>
                <div className="min-w-0">
                  <h3 className="truncate text-sm font-bold text-[#111820]">
                    {activeThread.displayName}
                  </h3>
                  <p className="truncate text-[11px] text-[#4E5D6C]">
                    {activeThread.island}, {activeThread.province} · {activeThread.reportCount}{" "}
                    report(s)
                  </p>
                </div>
              </div>

              {onViewOnMap && (
                <button
                  type="button"
                  onClick={() => onViewOnMap(activeThread.displayName)}
                  className="inline-flex shrink-0 items-center gap-1 rounded-full border border-[#E2E8EE] bg-[#F7F9FB] px-3 py-1.5 text-xs font-semibold text-[#0F4477] hover:bg-[#EBF2F9] cursor-pointer"
                >
                  <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>View on Map</span>
                </button>
              )}
            </div>

            <div className="flex-1 space-y-2.5 overflow-y-auto px-4 py-4">
              {activeThread.messages.length === 0 ? (
                <div className="py-12 text-center text-xs text-[#4E5D6C]">
                  No messages with {activeThread.displayName} yet. Send a quick note below.
                </div>
              ) : (
                activeThread.messages.map((msg) => {
                  const isOffice = msg.direction === "in";
                  return (
                    <div
                      key={msg.id}
                      className={`flex flex-col ${isOffice ? "items-end" : "items-start"}`}
                    >
                      {!isOffice && (
                        <span className="mb-0.5 px-1 text-[10px] font-semibold text-[#65676B]">
                          {msg.fromName}
                        </span>
                      )}
                      <div
                        className={`max-w-[78%] rounded-2xl px-3.5 py-2.5 text-sm leading-snug whitespace-pre-line ${
                          isOffice
                            ? "rounded-br-xs bg-[#0084FF] text-white"
                            : "rounded-bl-xs bg-[#EBEEF2] text-[#050505]"
                        }`}
                      >
                        {msg.bodyText}
                      </div>
                      <span className="mt-1 px-1 text-[10px] text-[#65676B]">
                        {formatShortTime(msg.createdAt)}
                        {isOffice ? ` · ${msg.fromName}` : ""}
                      </span>
                    </div>
                  );
                })
              )}
              <div ref={bottomRef} />
            </div>

            {errorMsg && (
              <div className="mx-4 mb-2 rounded-xl bg-[#FEF3F2] px-3 py-1.5 text-xs font-semibold text-[#B42318]">
                {errorMsg}
              </div>
            )}

            <form
              onSubmit={handleSend}
              className="flex items-center gap-2 border-t border-[#E5E8EC] px-3.5 py-2.5"
            >
              <input
                type="text"
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                disabled={isViewer || sending}
                placeholder={
                  isViewer
                    ? "Read-only viewer mode"
                    : `Message ${activeThread.displayName}...`
                }
                aria-label={`Message ${activeThread.displayName}`}
                className="min-h-[42px] min-w-0 flex-1 rounded-full bg-[#F0F2F5] px-4 text-sm text-[#111820] placeholder:text-[#65676B] focus:outline-2 focus:outline-[#0084FF] disabled:opacity-60"
              />
              <button
                type="submit"
                disabled={isViewer || !draft.trim() || sending}
                aria-label="Send worker message"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#0084FF] text-white transition disabled:bg-[#BCC0C4] cursor-pointer"
              >
                <Send className="h-4 w-4" aria-hidden="true" />
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
