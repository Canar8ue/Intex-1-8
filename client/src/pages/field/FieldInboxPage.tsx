import { ChevronLeft, Search, Send, SquarePen } from "lucide-react";
import { FormEvent, useEffect, useMemo, useRef, useState } from "react";
import { usePrototype } from "../../context/PrototypeContext";
import { FIELD_STRINGS } from "../../lib/fieldI18n";

interface FieldMailItem {
  id: string;
  threadKey?: string;
  direction?: "in" | "out";
  fromAddress: string;
  fromName: string;
  toAddresses?: string;
  subject: string;
  bodyText: string;
  aiSummary?: string;
  box: string;
  isRead?: boolean;
  createdAt: string;
}

interface ChatThread {
  threadKey: string;
  contactName: string;
  contactAddress: string;
  subject: string;
  avatarColor: string;
  unread: boolean;
  messages: FieldMailItem[];
  lastMessage: FieldMailItem;
}

const CACHE_KEY = "srca_field_mail_cache";
const AVATAR_PALETTE = ["#0084FF", "#0E7C5B", "#C26D10", "#0A5C8A", "#6D4AFF"];

function pickColor(seed: string): string {
  let acc = 0;
  for (let i = 0; i < seed.length; i++) acc += seed.charCodeAt(i);
  return AVATAR_PALETTE[acc % AVATAR_PALETTE.length];
}

function initialsFor(name: string): string {
  return (
    name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() || "")
      .join("") || "SR"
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

export function FieldInboxPage() {
  const { isOfflineMode, fieldLang, currentFieldAccount } = usePrototype();
  const t = FIELD_STRINGS[fieldLang];

  const [messages, setMessages] = useState<FieldMailItem[]>(() => {
    try {
      const raw = window.localStorage.getItem(CACHE_KEY);
      return raw ? (JSON.parse(raw) as FieldMailItem[]) : [];
    } catch {
      return [];
    }
  });
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedThreadKey, setSelectedThreadKey] = useState<string | null>(null);
  const [draftText, setDraftText] = useState("");
  const [sending, setSending] = useState(false);
  const [errorNote, setErrorNote] = useState<string | null>(null);
  const bottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (isOfflineMode) return;
    let active = true;
    fetch("/api/mail/messages?account=field@solomonriseandcare.com&box=all", {
      credentials: "include"
    })
      .then((r) => (r.ok ? r.json() : null))
      .then((mailData: { messages?: FieldMailItem[] } | null) => {
        if (!active || !mailData?.messages) return;
        setMessages(mailData.messages);
        try {
          window.localStorage.setItem(CACHE_KEY, JSON.stringify(mailData.messages));
        } catch {
          // Ignore quota issues on small phones
        }
      })
      .catch(() => {
        // Offline cache remains displayed
      });
    return () => {
      active = false;
    };
  }, [isOfflineMode]);

  const threads = useMemo<ChatThread[]>(() => {
    const groups = new Map<string, FieldMailItem[]>();
    for (const m of messages) {
      const key =
        m.threadKey ||
        `sub-${m.subject.replace(/^re:\s*/i, "").trim().toLowerCase() || m.id}`;
      const list = groups.get(key) || [];
      list.push(m);
      groups.set(key, list);
    }

    const built: ChatThread[] = [];
    for (const [threadKey, rawList] of groups.entries()) {
      const sorted = [...rawList].sort(
        (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
      );
      const lastMessage = sorted[sorted.length - 1];
      const inbound = sorted.find(
        (m) =>
          m.direction === "in" ||
          m.fromAddress.toLowerCase() !== "field@solomonriseandcare.com"
      );
      const contactName =
        inbound?.fromName?.trim() ||
        (inbound?.fromAddress === "contact@solomonriseandcare.com"
          ? t.officeChatName
          : inbound?.fromAddress || t.officeChatName);
      const contactAddress = inbound?.fromAddress || "contact@solomonriseandcare.com";
      const unread = sorted.some((m) => m.direction !== "out" && m.isRead === false);

      built.push({
        threadKey,
        contactName,
        contactAddress,
        subject: sorted[0].subject,
        avatarColor: pickColor(contactName),
        unread,
        messages: sorted,
        lastMessage,
      });
    }

    built.sort(
      (a, b) =>
        new Date(b.lastMessage.createdAt).getTime() -
        new Date(a.lastMessage.createdAt).getTime()
    );

    // Ensure Honiara Office quick chat always exists so new workers can message right away
    const hasOffice = built.some(
      (th) => th.contactAddress.toLowerCase() === "contact@solomonriseandcare.com"
    );
    if (!hasOffice) {
      const welcomeMsg: FieldMailItem = {
        id: "LOCAL-OFFICE-WELCOME",
        threadKey: "office-honiara-chat",
        direction: "in",
        fromAddress: "contact@solomonriseandcare.com",
        fromName: t.officeChatName,
        toAddresses: "field@solomonriseandcare.com",
        subject: "Honiara Office Support",
        bodyText:
          fieldLang === "pis"
            ? "Halo! Sapos iu nidim eni help lo vilej, mesijim mifala lo hia."
            : "Hi team! Message the Honiara office anytime if you need help in the field.",
        box: "inbox",
        isRead: true,
        createdAt: new Date().toISOString(),
      };
      built.push({
        threadKey: "office-honiara-chat",
        contactName: t.officeChatName,
        contactAddress: "contact@solomonriseandcare.com",
        subject: welcomeMsg.subject,
        avatarColor: "#0084FF",
        unread: false,
        messages: [welcomeMsg],
        lastMessage: welcomeMsg,
      });
    }

    return built;
  }, [messages, t.officeChatName, fieldLang]);

  const filteredThreads = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return threads;
    return threads.filter(
      (th) =>
        th.contactName.toLowerCase().includes(q) ||
        th.lastMessage.bodyText.toLowerCase().includes(q)
    );
  }, [threads, searchQuery]);

  const activeThread =
    threads.find((th) => th.threadKey === selectedThreadKey) ?? null;

  useEffect(() => {
    if (activeThread) {
      bottomRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [selectedThreadKey, activeThread?.messages.length]);

  const handleOpenThread = (th: ChatThread) => {
    setSelectedThreadKey(th.threadKey);
    setErrorNote(null);
    const unreadInbound = th.messages.filter(
      (m) => m.direction !== "out" && m.isRead === false && !m.id.startsWith("LOCAL-")
    );
    if (unreadInbound.length === 0) return;

    const unreadIds = new Set(unreadInbound.map((m) => m.id));
    setMessages((prev) => {
      const next = prev.map((m) => (unreadIds.has(m.id) ? { ...m, isRead: true } : m));
      try {
        window.localStorage.setItem(CACHE_KEY, JSON.stringify(next));
      } catch {
        // Ignore quota errors
      }
      return next;
    });
    if (!isOfflineMode) {
      for (const m of unreadInbound) {
        fetch(`/api/mail/messages/${encodeURIComponent(m.id)}/update`, {
          method: "POST",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ isRead: true })
        }).catch(() => undefined);
      }
    }
  };

  const handleOpenNewOfficeChat = () => {
    const office = threads.find(
      (th) => th.contactAddress.toLowerCase() === "contact@solomonriseandcare.com"
    );
    if (office) {
      handleOpenThread(office);
    }
  };

  const handleSendMessage = async (e: FormEvent) => {
    e.preventDefault();
    if (!activeThread || !draftText.trim() || sending) return;
    if (isOfflineMode) {
      setErrorNote(t.offlineChatHint);
      return;
    }

    const text = draftText.trim();
    const actor = currentFieldAccount?.displayName || "Field Worker";
    setSending(true);
    setErrorNote(null);

    try {
      // Reply on latest real server inbound message if one exists; otherwise compose directly
      const inboundReplyTarget = [...activeThread.messages]
        .reverse()
        .find((m) => m.direction === "in" && !m.id.startsWith("LOCAL-"));

      let sentOk = false;
      let errMsg: string | null = null;
      if (inboundReplyTarget) {
        const resp = await fetch(`/api/mail/messages/${inboundReplyTarget.id}/reply`, {
          method: "POST",
          credentials: "include",
          headers: { "Content-Type": "application/json", "X-SRCA-Actor": actor },
          body: JSON.stringify({ bodyText: text }),
        });
        sentOk = resp.ok;
        if (!resp.ok) {
          const d = (await resp.json().catch(() => ({}))) as { error?: string };
          errMsg = d.error || `Failed (${resp.status})`;
        }
      } else {
        const resp = await fetch("/api/mail/compose", {
          method: "POST",
          credentials: "include",
          headers: { "Content-Type": "application/json", "X-SRCA-Actor": actor },
          body: JSON.stringify({
            fromAddress: "field@solomonriseandcare.com",
            toAddress: activeThread.contactAddress || "contact@solomonriseandcare.com",
            subject: `${actor}: ${activeThread.subject}`,
            bodyText: text,
            threadKey: activeThread.threadKey,
          }),
        });
        sentOk = resp.ok;
        if (!resp.ok) {
          const d = (await resp.json().catch(() => ({}))) as { error?: string };
          errMsg = d.error || `Failed (${resp.status})`;
        }
      }

      if (!sentOk) {
        setErrorNote(errMsg || t.offlineChatHint);
        return;
      }

      const optimistic: FieldMailItem = {
        id: `LOCAL-OUT-${Date.now()}`,
        threadKey: activeThread.threadKey,
        direction: "out",
        fromAddress: "field@solomonriseandcare.com",
        fromName: actor,
        toAddresses: activeThread.contactAddress,
        subject: activeThread.subject,
        bodyText: text,
        box: "sent",
        isRead: true,
        createdAt: new Date().toISOString(),
      };
      const updated = [...messages, optimistic];
      setMessages(updated);
      setDraftText("");
      try {
        window.localStorage.setItem(CACHE_KEY, JSON.stringify(updated));
      } catch {
        // Ignore
      }
    } catch {
      setErrorNote(t.offlineChatHint);
    } finally {
      setSending(false);
    }
  };

  // VIEW 1: MESSENGER CHATS LIST
  if (!activeThread) {
    return (
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-extrabold tracking-tight text-[#0F2C3F]">
            {t.chatsTitle}
          </h1>
          <button
            type="button"
            onClick={handleOpenNewOfficeChat}
            aria-label={t.newMessageTitle}
            title={t.newMessageTitle}
            className="flex h-11 w-11 items-center justify-center rounded-full bg-[#EBEEF2] text-[#0F2C3F] transition hover:bg-[#DFE4EA]"
          >
            <SquarePen className="h-5 w-5" />
          </button>
        </div>

        {/* Messenger-style Rounded Gray Search */}
        <div className="relative">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#65676B]" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t.searchChats}
            aria-label={t.searchChats}
            className="min-h-[44px] w-full rounded-full bg-[#EBEEF2] pl-10 pr-4 text-sm text-[#0F2C3F] placeholder:text-[#65676B] focus:outline-2 focus:outline-[#0084FF]"
          />
        </div>

        {/* Thread Rows */}
        <div className="divide-y divide-[#F0F2F5] rounded-2xl bg-white shadow-xs">
          {filteredThreads.map((th) => {
            const isOut = th.lastMessage.direction === "out";
            const preview = `${isOut ? `${t.youPrefix}: ` : ""}${th.lastMessage.bodyText}`;
            return (
              <button
                key={th.threadKey}
                type="button"
                onClick={() => handleOpenThread(th)}
                className="flex min-h-[72px] w-full items-center gap-3 px-3.5 py-2.5 text-left transition hover:bg-[#F5F7FA]"
              >
                <div className="relative shrink-0">
                  <div
                    className="flex h-12 w-12 items-center justify-center rounded-full text-sm font-extrabold text-white"
                    style={{ backgroundColor: th.avatarColor }}
                  >
                    {initialsFor(th.contactName)}
                  </div>
                  {!isOfflineMode &&
                    th.contactAddress.toLowerCase().endsWith("@solomonriseandcare.com") && (
                      <span className="absolute bottom-0 right-0 h-3.5 w-3.5 rounded-full border-2 border-white bg-[#31A24C]" />
                    )}
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-baseline justify-between gap-2">
                    <span
                      className={`truncate text-[15px] ${
                        th.unread ? "font-extrabold text-[#050505]" : "font-bold text-[#0F2C3F]"
                      }`}
                    >
                      {th.contactName}
                    </span>
                    <span className="shrink-0 text-[11px] font-medium text-[#65676B]">
                      {formatShortTime(th.lastMessage.createdAt)}
                    </span>
                  </div>
                  <p
                    className={`mt-0.5 truncate text-[13px] ${
                      th.unread ? "font-bold text-[#050505]" : "text-[#65676B]"
                    }`}
                  >
                    {preview}
                  </p>
                </div>

                {th.unread && <span className="h-3 w-3 shrink-0 rounded-full bg-[#0084FF]" />}
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  // VIEW 2: OPEN MESSENGER CONVERSATION
  return (
    <div className="flex min-h-[calc(100vh-11.5rem)] flex-col rounded-2xl bg-white shadow-xs">
      {/* Compact Sticky Thread Header */}
      <div className="flex items-center gap-2 border-b border-[#E5E8EC] px-2.5 py-2">
        <button
          type="button"
          onClick={() => setSelectedThreadKey(null)}
          aria-label={t.back}
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-[#0084FF] hover:bg-[#F0F2F5]"
        >
          <ChevronLeft className="h-6 w-6" />
        </button>

        <div className="relative shrink-0">
          <div
            className="flex h-10 w-10 items-center justify-center rounded-full text-xs font-extrabold text-white"
            style={{ backgroundColor: activeThread.avatarColor }}
          >
            {initialsFor(activeThread.contactName)}
          </div>
          {!isOfflineMode &&
            activeThread.contactAddress.toLowerCase().endsWith("@solomonriseandcare.com") && (
              <span className="absolute bottom-0 right-0 h-3 w-3 rounded-full border-2 border-white bg-[#31A24C]" />
            )}
        </div>

        <div className="min-w-0 flex-1">
          <div className="truncate text-sm font-extrabold text-[#050505]">
            {activeThread.contactName}
          </div>
          <div className="text-[11px] font-medium text-[#65676B]">
            {isOfflineMode
              ? t.offlineStatus
              : activeThread.contactAddress.toLowerCase().endsWith("@solomonriseandcare.com")
                ? t.activeNow
                : activeThread.contactAddress}
          </div>
        </div>
      </div>

      {/* Scrollable Speech Bubbles */}
      <div className="flex-1 space-y-2.5 overflow-y-auto px-3.5 py-4">
        {activeThread.messages.map((msg, idx) => {
          const isMe =
            msg.direction === "out" ||
            msg.fromAddress.toLowerCase() === "field@solomonriseandcare.com";
          const isLatest = idx === activeThread.messages.length - 1;
          return (
            <div
              key={msg.id}
              className={`flex flex-col ${isMe ? "items-end" : "items-start"}`}
            >
              <div
                className={`max-w-[82%] rounded-2xl px-3.5 py-2.5 text-sm leading-snug whitespace-pre-line ${
                  isMe
                    ? "rounded-br-xs bg-[#0084FF] text-white"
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
          className="min-h-[44px] min-w-0 flex-1 rounded-full bg-[#EBEEF2] px-4 text-sm text-[#050505] placeholder:text-[#65676B] focus:outline-2 focus:outline-[#0084FF] disabled:opacity-60"
        />
        <button
          type="submit"
          disabled={isOfflineMode || !draftText.trim() || sending}
          aria-label="Send message"
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#0084FF] text-white transition disabled:bg-[#BCC0C4]"
        >
          <Send className="h-4 w-4" />
        </button>
      </form>
    </div>
  );
}
