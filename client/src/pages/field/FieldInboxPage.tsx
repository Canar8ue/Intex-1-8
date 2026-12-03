import { Send } from "lucide-react";
import { FormEvent, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { usePrototype } from "../../context/PrototypeContext";
import { FIELD_STRINGS } from "../../lib/fieldI18n";

interface WorkerChatItem {
  id: string;
  threadKey: string;
  direction: "in" | "out";
  fromAddress: string;
  fromName: string;
  toAddresses?: string;
  subject: string;
  bodyText: string;
  isRead: boolean;
  createdAt: string;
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

export function FieldInboxPage() {
  const { isOfflineMode, fieldLang, currentFieldAccount } = usePrototype();
  const t = FIELD_STRINGS[fieldLang];
  const workerId = currentFieldAccount?.id || "ACC-FIELD";
  const workerName = currentFieldAccount?.displayName || "Field Worker";
  const cacheKey = `srca_worker_chat_cache_${workerId}`;

  const [messages, setMessages] = useState<WorkerChatItem[]>(() => {
    try {
      const raw = window.localStorage.getItem(cacheKey);
      return raw ? (JSON.parse(raw) as WorkerChatItem[]) : [];
    } catch {
      return [];
    }
  });
  const [draftText, setDraftText] = useState("");
  const [sending, setSending] = useState(false);
  const [errorNote, setErrorNote] = useState<string | null>(null);
  const bottomRef = useRef<HTMLDivElement | null>(null);

  const loadMessages = useCallback(async () => {
    if (isOfflineMode) return;
    try {
      const res = await fetch("/api/workers/messages?view=worker", {
        credentials: "include"
      });
      if (!res.ok) return;
      const data = (await res.json()) as { messages?: WorkerChatItem[] };
      if (!Array.isArray(data.messages)) return;
      setMessages(data.messages);
      try {
        window.localStorage.setItem(cacheKey, JSON.stringify(data.messages));
      } catch {
        // Ignore storage quota issues on small devices
      }
      const hasUnreadFromOffice = data.messages.some(
        (m) => m.direction === "in" && m.isRead === false
      );
      if (hasUnreadFromOffice) {
        fetch("/api/workers/messages/read", {
          method: "POST",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ workerId, readerRole: "worker" })
        }).catch(() => undefined);
      }
    } catch {
      // Cached messages remain visible when offline
    }
  }, [isOfflineMode, cacheKey, workerId]);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(cacheKey);
      setMessages(raw ? (JSON.parse(raw) as WorkerChatItem[]) : []);
    } catch {
      setMessages([]);
    }
  }, [cacheKey]);

  useEffect(() => {
    if (isOfflineMode) return;
    loadMessages();
    const timer = window.setInterval(loadMessages, 15000);
    return () => window.clearInterval(timer);
  }, [isOfflineMode, loadMessages]);

  const conversation = useMemo(() => {
    if (messages.length > 0) return messages;
    return [
      {
        id: "LOCAL-OFFICE-WELCOME",
        threadKey: `worker-${workerId}`,
        direction: "in" as const,
        fromAddress: "office@solomonriseandcare.com",
        fromName: t.officeChatName,
        subject: "Honiara Office Chat",
        bodyText:
          fieldLang === "pis"
            ? "Halo! Sapos iu nidim eni help lo vilej, mesijim ofis stret lo hia."
            : "Hi! Message the Honiara Office team anytime you need help in the field.",
        isRead: true,
        createdAt: new Date().toISOString()
      }
    ];
  }, [messages, workerId, t.officeChatName, fieldLang]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [conversation.length]);

  const handleSendMessage = async (e: FormEvent) => {
    e.preventDefault();
    if (!draftText.trim() || sending) return;
    if (isOfflineMode) {
      setErrorNote(t.offlineChatHint);
      return;
    }

    const text = draftText.trim();
    setSending(true);
    setErrorNote(null);

    try {
      const resp = await fetch("/api/workers/messages", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json", "X-SRCA-Actor": workerName },
        body: JSON.stringify({
          workerId,
          workerName,
          bodyText: text,
          senderRole: "worker"
        })
      });

      if (!resp.ok) {
        const d = (await resp.json().catch(() => ({}))) as { error?: string };
        setErrorNote(d.error || t.offlineChatHint);
        return;
      }

      const data = (await resp.json()) as { message?: WorkerChatItem };
      const created: WorkerChatItem = data.message ?? {
        id: `LOCAL-OUT-${Date.now()}`,
        threadKey: `worker-${workerId}`,
        direction: "out",
        fromAddress: "field@solomonriseandcare.com",
        fromName: workerName,
        toAddresses: "office@solomonriseandcare.com",
        subject: `Worker Chat · ${workerName}`,
        bodyText: text,
        isRead: true,
        createdAt: new Date().toISOString()
      };

      const next = [...messages, created];
      setMessages(next);
      setDraftText("");
      try {
        window.localStorage.setItem(cacheKey, JSON.stringify(next));
      } catch {
        // Ignore
      }
    } catch {
      setErrorNote(t.offlineChatHint);
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="flex min-h-[calc(100vh-11.5rem)] flex-col rounded-2xl bg-white shadow-xs border border-[#E2E8EE]">
      {/* Direct Honiara Office Chat Header */}
      <div className="flex items-center gap-3 border-b border-[#E5E8EC] px-4 py-3">
        <div className="relative shrink-0">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#0D4F8B] text-xs font-extrabold text-white">
            SR
          </div>
          {!isOfflineMode && (
            <span className="absolute bottom-0 right-0 h-3 w-3 rounded-full border-2 border-white bg-[#31A24C]" />
          )}
        </div>

        <div className="min-w-0 flex-1">
          <h1 className="truncate text-sm font-extrabold text-[#050505]">{t.officeChatName}</h1>
          <p className="text-[11px] font-medium text-[#65676B]">
            {isOfflineMode ? t.offlineStatus : t.directOfficeChatSub}
          </p>
        </div>
      </div>

      {/* Scrollable Speech Bubbles */}
      <div className="flex-1 space-y-2.5 overflow-y-auto px-3.5 py-4">
        {conversation.map((msg, idx) => {
          const isMe = msg.direction === "out";
          const isLatest = idx === conversation.length - 1;
          return (
            <div
              key={msg.id}
              className={`flex flex-col ${isMe ? "items-end" : "items-start"}`}
            >
              {!isMe && msg.fromName && (
                <span className="mb-0.5 px-1 text-[10px] font-semibold text-[#65676B]">
                  {msg.fromName}
                </span>
              )}
              <div
                className={`max-w-[82%] rounded-2xl px-3.5 py-2.5 text-sm leading-snug whitespace-pre-line ${
                  isMe
                    ? "rounded-br-xs bg-[#0D4F8B] text-white"
                    : "rounded-bl-xs bg-[#EBEEF2] text-[#050505]"
                }`}
              >
                {msg.bodyText}
              </div>
              <span className="mt-1 px-1 text-[10px] font-medium text-[#65676B]">
                {formatShortTime(msg.createdAt)}
                {isMe && isLatest ? ` · ${t.sentStatus}` : ""}
              </span>
            </div>
          );
        })}
        <div ref={bottomRef} />
      </div>

      {errorNote && (
        <div className="mx-3 mb-2 rounded-xl bg-[#FFF4E5] px-3 py-1.5 text-xs font-semibold text-[#8A4B08]">
          {errorNote}
        </div>
      )}

      {/* Messenger Pill Composer */}
      <form
        onSubmit={handleSendMessage}
        className="flex items-center gap-2 border-t border-[#E5E8EC] px-3 py-2.5"
      >
        <input
          type="text"
          value={draftText}
          onChange={(e) => setDraftText(e.target.value)}
          disabled={isOfflineMode}
          placeholder={isOfflineMode ? t.offlineStatus : t.messagePlaceholder}
          aria-label="Message Honiara Office"
          className="min-h-[44px] min-w-0 flex-1 rounded-full bg-[#EBEEF2] px-4 text-sm text-[#050505] placeholder:text-[#65676B] focus:outline-2 focus:outline-[#0084FF] disabled:opacity-60"
        />
        <button
          type="submit"
          disabled={isOfflineMode || !draftText.trim() || sending}
          aria-label="Send message"
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#0D4F8B] text-white transition disabled:bg-[#BCC0C4] cursor-pointer"
        >
          <Send className="h-4 w-4" />
        </button>
      </form>
    </div>
  );
}
