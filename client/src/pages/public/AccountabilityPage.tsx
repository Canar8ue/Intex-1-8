import { Link } from "react-router-dom";

export function AccountabilityPage() {
  const allocations = [
    { category: "Education & Digital Literacy Hubs", share: "34%", amountUsd: "$64,600" },
    { category: "Job Creation Seed Workshops", share: "31%", amountUsd: "$58,900" },
    { category: "Clean Water & Basic Human Needs", share: "23%", amountUsd: "$43,700" },
    { category: "Field Operations, Governance & Audit", share: "12%", amountUsd: "$22,800" }
  ];

  const documents = [
    { title: "2025-2026 Annual Field & Financial Report", format: "PDF · 420 KB", updated: "Nov 2026" },
    { title: "SRCA Board Governance & Conflict-of-Interest Policy", format: "PDF · 180 KB", updated: "Oct 2026" },
    { title: "Photo, Story & Minor Guardian Consent Standard", format: "PDF · 145 KB", updated: "Nov 2026" }
  ];

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 space-y-10">
      <header className="border-b border-[#DCDFD9] pb-6">
        <h1 className="text-3xl font-bold text-[#141615] sm:text-4xl">Accountability</h1>
        <p className="mt-2 max-w-2xl text-sm text-[#4B5552]">
          Clear stewardship reporting for institutional funders and individual donors. All downloadable
          documents are compact PDFs designed for fast loading.
        </p>
      </header>

      <section>
        <h2 className="text-xl font-bold text-[#141615]">Where Funding Goes (2026 Allocation)</h2>
        <div className="mt-4 overflow-x-auto rounded-lg border border-[#DCDFD9]">
          <table className="w-full text-left text-sm">
            <thead className="bg-[#F7F7F5] text-xs uppercase tracking-wider text-[#4B5552]">
              <tr>
                <th className="px-4 py-3">Program / Category</th>
                <th className="px-4 py-3 text-right">Share</th>
                <th className="px-4 py-3 text-right">Allocated</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#DCDFD9]">
              {allocations.map((row) => (
                <tr key={row.category}>
                  <td className="px-4 py-3 font-medium text-[#141615]">{row.category}</td>
                  <td className="px-4 py-3 text-right tabular-nums text-[#0E5A58] font-semibold">
                    {row.share}
                  </td>
                  <td className="px-4 py-3 text-right tabular-nums text-[#4B5552]">
                    {row.amountUsd}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section>
        <h2 className="text-xl font-bold text-[#141615]">Governance &amp; Annual Documents</h2>
        <div className="mt-4 divide-y divide-[#DCDFD9] border-y border-[#DCDFD9]">
          {documents.map((doc) => (
            <div
              key={doc.title}
              className="flex flex-col justify-between gap-2 py-4 sm:flex-row sm:items-center"
            >
              <div>
                <p className="font-medium text-[#141615]">{doc.title}</p>
                <p className="text-xs text-[#4B5552]">
                  {doc.format} · Updated {doc.updated}
                </p>
              </div>
              <Link
                to="/contact?type=funder"
                className="text-sm font-medium text-[#0E5A58] hover:underline"
              >
                Request full audit packet
              </Link>
            </div>
          ))}
        </div>
      </section>

      <p className="text-sm text-[#4B5552]">
        Review our data minimization and consent practices in the{" "}
        <Link to="/privacy" className="font-medium text-[#0E5A58] underline">
          Privacy Policy
        </Link>
        .
      </p>
    </div>
  );
}
