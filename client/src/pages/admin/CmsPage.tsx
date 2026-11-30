import { useState } from "react";
import { usePrototype } from "../../context/PrototypeContext";

export function CmsPage() {
  const { cmsPages, role, saveCmsDraft } = usePrototype();
  const [selectedId, setSelectedId] = useState(cmsPages[0].id);
  const current = cmsPages.find((p) => p.id === selectedId) ?? cmsPages[0];
  const [headline, setHeadline] = useState(current.headline);
  const [summary, setSummary] = useState(current.summary);

  const handleSelect = (id: string) => {
    setSelectedId(id);
    const page = cmsPages.find((p) => p.id === id);
    if (page) {
      setHeadline(page.headline);
      setSummary(page.summary);
    }
  };

  return (
    <div className="space-y-6">
      <div className="rounded-lg border border-[#DCDFD9] bg-white p-5">
        <h1 className="text-2xl font-bold text-[#141615]">Site Content Management (CMS)</h1>
        <p className="mt-1 text-sm text-[#4B5552]">
          Staff edit public copy as drafts and publish with full version history.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.3fr_1fr]">
        <div className="rounded-lg border border-[#DCDFD9] bg-white p-5 space-y-4">
          <div className="flex flex-wrap gap-2">
            {cmsPages.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => handleSelect(p.id)}
                className={`rounded-md border px-3 py-1.5 text-xs font-medium cursor-pointer ${
                  p.id === current.id
                    ? "border-[#0E5A58] bg-[#0E5A58] text-white"
                    : "border-[#DCDFD9] bg-white text-[#141615]"
                }`}
              >
                {p.title}
              </button>
            ))}
          </div>

          <label className="block text-sm">
            <span className="font-medium text-[#141615]">Headline</span>
            <input
              type="text"
              value={headline}
              onChange={(e) => setHeadline(e.target.value)}
              className="mt-1 w-full rounded-md border border-[#DCDFD9] px-3 py-2 text-sm"
            />
          </label>

          <label className="block text-sm">
            <span className="font-medium text-[#141615]">Summary copy</span>
            <textarea
              rows={3}
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              className="mt-1 w-full rounded-md border border-[#DCDFD9] px-3 py-2 text-sm"
            />
          </label>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              disabled={role === "viewer"}
              onClick={() => saveCmsDraft(current.id, headline, summary, false)}
              className="rounded-md border border-[#DCDFD9] bg-[#F7F7F5] px-4 py-2 text-xs font-medium disabled:opacity-45 cursor-pointer"
            >
              Save Draft
            </button>
            <button
              type="button"
              disabled={role === "viewer"}
              onClick={() => saveCmsDraft(current.id, headline, summary, true)}
              className="rounded-md bg-[#0E5A58] px-4 py-2 text-xs font-medium text-white hover:bg-[#0A4341] disabled:opacity-45 cursor-pointer"
            >
              Publish Update
            </button>
          </div>
        </div>

        <aside className="rounded-lg border border-[#DCDFD9] bg-white p-5">
          <h2 className="text-base font-bold text-[#141615]">Version History</h2>
          <ul className="mt-3 divide-y divide-[#EFEFEA] text-xs">
            {current.history.map((h) => (
              <li key={h.version} className="py-3">
                <p className="font-semibold text-[#141615]">
                  v{h.version} · {h.updatedBy}
                </p>
                <p className="text-[#4B5552]">{h.updatedAt}</p>
                <p className="mt-1 text-[#141615]">{h.headline}</p>
              </li>
            ))}
          </ul>
        </aside>
      </div>
    </div>
  );
}
