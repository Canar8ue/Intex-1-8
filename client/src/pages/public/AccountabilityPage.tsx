import { Link } from "react-router-dom";

export function AccountabilityPage() {
  const allocations = [
    { category: "Education & Digital Literacy Hubs", share: 34, amountUsd: "$64,600", color: "bg-[#0F4477]" },
    { category: "Job Creation Seed Workshops", share: 31, amountUsd: "$58,900", color: "bg-[#175C3E]" },
    { category: "Clean Water & Basic Human Needs", share: 23, amountUsd: "$43,700", color: "bg-[#4E84BA]" },
    { category: "Field Operations, Governance & Audit", share: 12, amountUsd: "$22,800", color: "bg-[#C88A19]" }
  ];

  const documents = [
    { title: "2025-2026 Annual Field & Financial Report", format: "PDF · 420 KB", updated: "Nov 2026" },
    { title: "SRCA Board Governance & Conflict-of-Interest Policy", format: "PDF · 180 KB", updated: "Oct 2026" },
    { title: "Photo, Story & Minor Guardian Consent Standard", format: "PDF · 145 KB", updated: "Nov 2026" }
  ];

  return (
    <div className="bg-white">
      <div className="mx-auto max-w-5xl px-4 py-14 sm:px-6 lg:px-8 space-y-14">
        <header className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#0F4477]">
            Stewardship
          </p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-[#111820] sm:text-5xl">
            Where every dollar goes.
          </h1>
          <p className="mt-3 text-base text-[#4E5D6C]">
            Transparent reporting for institutional funders and individual donors.
          </p>
        </header>

        <section className="grid gap-10 lg:grid-cols-[1fr_1.15fr] items-start">
          <div className="rounded-2xl border border-[#E2E8EE] bg-[#F7F9FB] p-6 space-y-5">
            <h2 className="text-xl font-bold text-[#111820]">2026 Program Allocation</h2>
            <div className="space-y-4">
              {allocations.map((row) => (
                <div key={row.category}>
                  <div className="flex items-center justify-between text-xs font-medium text-[#111820]">
                    <span>{row.category}</span>
                    <span className="tabular-nums font-semibold text-[#0F4477]">{row.share}%</span>
                  </div>
                  <div className="mt-1.5 h-2.5 w-full rounded-full bg-[#DCE6EF]">
                    <div
                      className={`h-2.5 rounded-full ${row.color}`}
                      style={{ width: `${row.share}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
            <p className="text-xs text-[#4E5D6C]">
              88% of total funding supports direct education, clean water, and local jobs.
            </p>
          </div>

          <div className="overflow-x-auto rounded-2xl border border-[#E2E8EE] bg-white">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#F7F9FB] text-xs uppercase tracking-wider text-[#4E5D6C]">
                <tr>
                  <th className="px-5 py-3.5">Program or Category</th>
                  <th className="px-5 py-3.5 text-right">Share</th>
                  <th className="px-5 py-3.5 text-right">Allocated</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8EE]">
                {allocations.map((row) => (
                  <tr key={row.category}>
                    <td className="px-5 py-4 font-medium text-[#111820]">{row.category}</td>
                    <td className="px-5 py-4 text-right tabular-nums font-semibold text-[#0F4477]">
                      {row.share}%
                    </td>
                    <td className="px-5 py-4 text-right tabular-nums text-[#4E5D6C]">
                      {row.amountUsd}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section>
          <h2 className="text-2xl font-bold text-[#111820]">Governance &amp; Annual Documents</h2>
          <div className="mt-4 divide-y divide-[#E2E8EE] border-y border-[#E2E8EE]">
            {documents.map((doc) => (
              <div
                key={doc.title}
                className="flex flex-col justify-between gap-2 py-5 sm:flex-row sm:items-center"
              >
                <div>
                  <p className="font-semibold text-[#111820]">{doc.title}</p>
                  <p className="mt-0.5 text-xs text-[#4E5D6C]">
                    {doc.format} · Updated {doc.updated}
                  </p>
                </div>
                <Link
                  to="/contact?type=funder"
                  className="text-sm font-medium text-[#0F4477] hover:underline"
                >
                  Request full audit packet
                </Link>
              </div>
            ))}
          </div>
        </section>

        <p className="text-sm text-[#4E5D6C]">
          Review our data minimization and consent practices in the{" "}
          <Link to="/privacy" className="font-medium text-[#0F4477] underline">
            Privacy Policy
          </Link>
          .
        </p>
      </div>
    </div>
  );
}
