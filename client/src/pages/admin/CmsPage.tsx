import { useEffect, useState } from "react";
import { CheckCircle2, FilePenLine, History, RotateCcw, Save, Send } from "lucide-react";
import { usePrototype } from "../../context/PrototypeContext";

export function CmsPage({ embedded = false }: { embedded?: boolean }) {
  const { cmsPages, role, saveCmsDraft, rollbackCmsVersion } = usePrototype();
  const isViewer = role === "viewer";

  const [selectedId, setSelectedId] = useState(cmsPages[0]?.id ?? "");
  const current = cmsPages.find((p) => p.id === selectedId) ?? cmsPages[0] ?? null;
  const [headline, setHeadline] = useState(current?.headline ?? "");
  const [summary, setSummary] = useState(current?.summary ?? "");
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    if (current) {
      setHeadline(current.headline);
      setSummary(current.summary);
    }
  }, [current?.id, current?.version]);

  if (!current) {
    return (
      <div className="rounded-2xl border border-[#E2E8EE] bg-white p-8 text-center text-sm text-[#4E5D6C]">
        No CMS pages loaded yet.
      </div>
    );
  }

  const handleSelect = (id: string) => {
    setSelectedId(id);
    setNotice(null);
    const page = cmsPages.find((p) => p.id === id);
    if (page) {
      setHeadline(page.headline);
      setSummary(page.summary);
    }
  };

  const handleSave = async (publish: boolean) => {
    if (isViewer) return;
    await saveCmsDraft(current.id, headline, summary, publish);
    setNotice(
      publish
        ? `Published live update to ${current.title} (v${current.version + 1}).`
        : `Saved draft for ${current.title} (v${current.version + 1}). Public live copy unchanged.`
    );
  };

  const handleRestore = async (version: number) => {
    if (isViewer) return;
    await rollbackCmsVersion(current.id, version);
    setNotice(`Restored content from v${version} as live v${current.version + 1}.`);
  };

  return (
    <div className="space-y-5 sm:space-y-6">
      {!embedded && (
        <section className="rounded-2xl border border-[#E2E8EE] bg-white p-4 sm:p-6 shadow-2xs flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-[#111820]">
              Website Pages
            </h1>
            <p className="mt-1 text-xs sm:text-sm text-[#4E5D6C]">
              Save drafts, publish updates, or restore any prior version.
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EBF2F9] px-3 py-1.5 text-xs font-semibold text-[#0F4477]">
            <FilePenLine className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{cmsPages.length} pages</span>
          </span>
        </section>
      )}

      <div className="grid gap-5 sm:gap-6 lg:grid-cols-[1.35fr_1fr] items-start">
        <div className="rounded-2xl border border-[#E2E8EE] bg-white p-4 sm:p-6 shadow-2xs space-y-5">
          <div className="flex overflow-x-auto no-scrollbar gap-2 pb-1 sm:flex-wrap sm:overflow-visible sm:pb-0">
            {cmsPages.map((p) => {
              const isActive = p.id === current.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => handleSelect(p.id)}
                  className={`inline-flex min-h-[36px] shrink-0 items-center gap-2 rounded-full border px-4 py-1.5 text-xs font-semibold cursor-pointer transition-colors ${
                    isActive
                      ? "border-[#0F4477] bg-[#0F4477] text-white"
                      : "border-[#E2E8EE] bg-white text-[#111820] hover:bg-[#F7F9FB]"
                  }`}
                >
                  <span>{p.title}</span>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] tabular-nums ${
                      isActive
                        ? "bg-white/20 text-white"
                        : p.status === "Published"
                          ? "bg-[#E8F4EE] text-[#175C3E]"
                          : "bg-[#FBF5E6] text-[#946208]"
                    }`}
                  >
                    {p.status} · v{p.version}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Live vs Draft Transparency Banner */}
          <div className="rounded-xl border border-[#E2E8EE] bg-[#F7F9FB] p-3.5 text-xs space-y-1">
            <div className="flex items-center justify-between gap-2">
              <span className="font-semibold text-[#175C3E]">Currently Live on {current.slug}</span>
              <span className="text-[#4E5D6C]">Status: {current.status}</span>
            </div>
            <p className="font-semibold text-[#111820]">{current.publishedHeadline}</p>
            <p className="text-[#4E5D6C]">{current.publishedSummary}</p>
          </div>

          {notice && (
            <div
              role="status"
              className="flex items-center gap-2 rounded-xl border border-[#175C3E]/25 bg-[#E8F4EE] px-4 py-2.5 text-xs font-semibold text-[#175C3E]"
            >
              <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{notice}</span>
            </div>
          )}

          <label className="block text-sm">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-[#111820]">Draft Headline</span>
              <span className="text-xs text-[#4E5D6C] tabular-nums">{headline.length} chars</span>
            </div>
            <input
              type="text"
              disabled={isViewer}
              value={headline}
              onChange={(e) => setHeadline(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-[#E2E8EE] bg-[#F7F9FB] px-3.5 py-2.5 text-sm text-[#111820] focus:bg-white disabled:opacity-60"
            />
          </label>

          <label className="block text-sm">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-[#111820]">Draft Summary Copy</span>
              <span className="text-xs text-[#4E5D6C] tabular-nums">{summary.length} chars</span>
            </div>
            <textarea
              rows={4}
              disabled={isViewer}
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-[#E2E8EE] bg-[#F7F9FB] px-3.5 py-2.5 text-sm leading-relaxed text-[#111820] focus:bg-white disabled:opacity-60"
            />
          </label>

          <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center sm:justify-between gap-3 border-t border-[#E2E8EE] pt-4">
            <span className="text-xs text-[#4E5D6C] tabular-nums">
              Route: <strong className="text-[#111820]">{current.slug}</strong> · Last updated by{" "}
              {current.updatedBy}
            </span>

            <div className="grid grid-cols-2 sm:flex sm:flex-wrap gap-2">
              <button
                type="button"
                disabled={isViewer}
                onClick={() => handleSave(false)}
                className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-full border border-[#E2E8EE] bg-[#F7F9FB] px-4 py-2.5 text-xs font-semibold text-[#111820] hover:bg-[#EDF2F7] disabled:opacity-45 cursor-pointer transition-colors"
              >
                <Save className="h-3.5 w-3.5 text-[#0F4477]" aria-hidden="true" />
                <span>Save Draft</span>
              </button>
              <button
                type="button"
                disabled={isViewer}
                onClick={() => handleSave(true)}
                className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-full bg-[#0F4477] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#0B335A] disabled:opacity-45 cursor-pointer transition-colors"
              >
                <Send className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Publish Update</span>
              </button>
            </div>
          </div>
        </div>

        <aside className="rounded-2xl border border-[#E2E8EE] bg-white p-4 sm:p-6 shadow-2xs">
          <div className="flex items-center gap-2">
            <History className="h-4 w-4 text-[#0F4477]" aria-hidden="true" />
            <h2 className="text-base font-bold text-[#111820]">Version History</h2>
          </div>
          <ul className="mt-4 divide-y divide-[#E2E8EE] text-xs">
            {current.history.map((h) => (
              <li key={h.version} className="py-3.5 first:pt-0 last:pb-0 space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 font-semibold text-[#111820]">
                    <span className="rounded-full bg-[#EBF2F9] px-2 py-0.5 text-[11px] font-semibold text-[#0F4477] tabular-nums">
                      v{h.version}
                    </span>
                    <span>{h.updatedBy}</span>
                  </span>
                  <span className="tabular-nums text-[#4E5D6C]">{h.updatedAt}</span>
                </div>
                <p className="text-[#4E5D6C] leading-relaxed">{h.headline}</p>
                <div className="flex items-center justify-between gap-2 pt-0.5">
                  <span className="text-[11px] text-[#4E5D6C]">{h.status}</span>
                  {h.version !== current.version && (
                    <button
                      type="button"
                      disabled={isViewer}
                      onClick={() => handleRestore(h.version)}
                      className="inline-flex items-center gap-1 rounded-full border border-[#E2E8EE] bg-[#F7F9FB] px-2.5 py-1 text-[11px] font-semibold text-[#0F4477] hover:bg-[#EBF2F9] disabled:opacity-45 cursor-pointer"
                    >
                      <RotateCcw className="h-3 w-3" aria-hidden="true" />
                      <span>Restore</span>
                    </button>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </aside>
      </div>
    </div>
  );
}
