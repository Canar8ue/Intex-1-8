import { FormEvent, useEffect, useState } from "react";
import { usePrototype } from "../../context/PrototypeContext";

interface FieldMailItem {
  id: string;
  fromAddress: string;
  fromName: string;
  subject: string;
  bodyText: string;
  aiSummary: string;
  box: string;
  createdAt: string;
}

const CACHE_KEY = "srca_field_mail_cache";

export function FieldInboxPage() {
  const { isOfflineMode } = usePrototype();
  const [messages, setMessages] = useState<FieldMailItem[]>(() => {
    try {
      const raw = window.localStorage.getItem(CACHE_KEY);
      return raw ? (JSON.parse(raw) as FieldMailItem[]) : [];
    } catch {
      return [];
    }
  });
  const [showSummaries, setShowSummaries] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [replyText, setReplyText] = useState("");
  const [statusNote, setStatusNote] = useState<string | null>(null);

  useEffect(() => {
    if (isOfflineMode) return;
    let active = true;
    Promise.all([
      fetch("/api/mail/messages?account=field@solomonriseandcare.com&box=all").then((r) =>
        r.ok ? r.json() : null
      ),
      fetch("/api/ai/status").then((r) => (r.ok ? r.json() : null))
    ])
      .then(([mailData, aiData]) => {
        if (!active) return;
        if (mailData?.messages) {
          setMessages(mailData.messages);
          try {
            window.localStorage.setItem(CACHE_KEY, JSON.stringify(mailData.messages));
          } catch {
            // Ignore storage limits
          }
        }
        if (aiData?.settings?.showInlineSummaries) {
          setShowSummaries(true);
        }
      })
      .catch(() => {
        // Offline fallback uses cached localStorage list
      });
    return () => {
      active = false;
    };
  }, [isOfflineMode]);

  const selected = messages.find((m) => m.id === selectedId) ?? messages[0] ?? null;

  const handleQuickReply = async (e: FormEvent) => {
    e.preventDefault();
    if (!selected || !replyText.trim() || isOfflineMode) return;
    try {
      const resp = await fetch(`/api/mail/messages/${selected.id}/reply`, {
        method: "POST",
        headers: { "Content-Type": "application/json", "X-SRCA-Actor": "Field Coordinator" },
        body: JSON.stringify({ bodyText: replyText.trim() })
      });
      if (resp.ok) {
        setReplyText("");
        setStatusNote("Reply recorded and sent from field@solomonriseandcare.com.");
      } else {
        setStatusNote("Could not send reply while offline or restricted.");
      }
    } catch {
      setStatusNote("Network unavailable. Switch online to send.");
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-base font-bold text-[#111820]">Field Mail</h1>
          <p className="text-[11px] text-[#4E5D6C]">field@solomonriseandcare.com</p>
        </div>
        <span className="rounded-full bg-[#EBF2F9] px-2.5 py-0.5 text-[11px] font-medium text-[#0F4477] tabular-nums">
          {messages.length} msgs
        </span>
      </div>

      {isOfflineMode && (
        <div className="rounded-xl border border-[#D49A22] bg-[#FBF5E6] p-2.5 text-xs text-[#946208]">
          Offline mode: showing cached field messages. Reconnect to sync or reply.
        </div>
      )}

      {messages.length === 0 ? (
        <div className="rounded-xl border border-[#E2E8EE] bg-[#F7F9FB] p-4 text-xs text-[#4E5D6C]">
          No cached field messages yet. Connect once to sync `field@solomonriseandcare.com`.
        </div>
      ) : (
        <div className="space-y-2.5">
          {messages.map((msg) => (
            <button
              key={msg.id}
              type="button"
              onClick={() => {
                setSelectedId(msg.id);
                setStatusNote(null);
              }}
              className={`w-full rounded-xl border p-3 text-left transition-colors cursor-pointer ${
                selected?.id === msg.id
                  ? "border-[#0F4477] bg-[#EBF2F9]/55"
                  : "border-[#E2E8EE] bg-white hover:bg-[#F7F9FB]"
              }`}
            >
              {showSummaries && msg.aiSummary && (
                <div className="mb-1.5 rounded-lg bg-[#EBF2F9] px-2 py-1 text-[11px] font-medium text-[#0F4477]">
                  AI Summary: {msg.aiSummary}
                </div>
              )}
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="font-semibold text-[#111820] truncate">
                  {msg.fromName || msg.fromAddress}
                </span>
                <span className="text-[10px] text-[#4E5D6C] tabular-nums">
                  {msg.createdAt.slice(0, 10)}
                </span>
              </div>
              <p className="mt-0.5 text-xs font-medium text-[#111820] truncate">{msg.subject}</p>
            </button>
          ))}
        </div>
      )}

      {selected && (
        <div className="rounded-xl border border-[#E2E8EE] bg-[#F7F9FB] p-3.5 space-y-3">
          <div>
            <p className="text-xs font-bold text-[#111820]">{selected.subject}</p>
            <p className="text-[11px] text-[#4E5D6C]">From: {selected.fromAddress}</p>
          </div>
          <p className="text-xs leading-relaxed text-[#111820] whitespace-pre-line">
            {selected.bodyText}
          </p>

          <form onSubmit={handleQuickReply} className="space-y-2 pt-2 border-t border-[#E2E8EE]">
            <textarea
              rows={2}
              value={replyText}
              onChange={(e) => setReplyText(e.target.value)}
              disabled={isOfflineMode}
              placeholder={isOfflineMode ? "Reconnect to send reply" : "Quick reply from field@..."}
              className="w-full rounded-lg border border-[#E2E8EE] bg-white p-2 text-xs"
            />
            <button
              type="submit"
              disabled={isOfflineMode || !replyText.trim()}
              className="w-full rounded-full bg-[#0F4477] py-2 text-xs font-medium text-white disabled:opacity-45 cursor-pointer"
            >
              Send Reply
            </button>
            {statusNote && <p className="text-[11px] text-[#175C3E]">{statusNote}</p>}
          </form>
        </div>
      )}
    </div>
  );
}
