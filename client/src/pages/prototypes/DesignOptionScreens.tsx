import { useParams } from "react-router-dom";
import { CheckCircle2, Mic, WifiOff } from "lucide-react";
import { SrcaLogo } from "../../components/brand/SrcaLogo";
import { INITIAL_FIELD_ENTRIES, INITIAL_INQUIRIES, SRCA_BUSINESSES } from "../../data/mockSrcaData";

function MiniSolomonSvg({ ocean, land, pin }: { ocean: string; land: string; pin: string }) {
  return (
    <svg viewBox="0 0 380 210" className="w-full h-auto rounded-md" role="img" aria-label="Solomon Islands map">
      <rect x="0" y="0" width="380" height="210" rx="6" fill={ocean} />
      <path d="M44 58 L82 48 L96 62 L58 74 Z" fill={land} />
      <path d="M78 88 L128 84 L138 108 L92 112 Z" fill={land} />
      <path d="M168 84 L230 92 L238 108 L180 104 Z" fill={land} />
      <path d="M196 142 L262 148 L268 172 L202 164 Z" fill={land} />
      <path d="M268 108 L306 122 L316 162 L282 152 Z" fill={land} />
      {[
        { name: "Gizo", x: 102, y: 98 },
        { name: "Buala", x: 204, y: 98 },
        { name: "Honiara", x: 228, y: 156 },
        { name: "Auki", x: 284, y: 130 }
      ].map((pt) => (
        <g key={pt.name}>
          <circle cx={pt.x} cy={pt.y} r="6.5" fill={pin} stroke="#FFFFFF" strokeWidth="2" />
          <text x={pt.x + 10} y={pt.y + 4} fontSize="11" fontWeight="600" fill="#141615">
            {pt.name}
          </text>
        </g>
      ))}
    </svg>
  );
}

/* ---------------- DESIGN 1: Editorial Monochrome & Pacific Teal ---------------- */

function Design1Screen1() {
  return (
    <div className="h-[1000px] w-full overflow-hidden bg-white text-[#141615] flex flex-col">
      <header className="border-b border-[#DCDFD9] px-10 py-5 flex items-center justify-between">
        <SrcaLogo variant="full" tone="color" className="h-9 w-auto" />
        <nav className="flex items-center gap-7 text-sm font-medium text-[#4B5552]">
          <span>Our Work</span>
          <span>Impact Map</span>
          <span>Businesses</span>
          <span>Accountability</span>
          <span>University Board</span>
          <span className="rounded-md bg-[#0E5A58] px-4 py-2 text-white">Get Involved</span>
        </nav>
      </header>

      <div className="flex-1 px-10 py-10 grid grid-cols-[1.2fr_0.9fr] gap-10 items-start">
        <div className="space-y-8">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#0E5A58]">
              Solomon Rise &amp; Care Association
            </p>
            <h1 className="mt-3 text-5xl font-bold leading-[1.1] tracking-tight">
              Education, clean water, and local jobs across the Solomon Islands.
            </h1>
            <p className="mt-4 text-lg text-[#4B5552] max-w-xl">
              Every headline figure on this site is calculated from approved field entries, keeping
              donors and institutional partners connected to verified island progress.
            </p>
            <div className="mt-6 flex gap-3">
              <span className="rounded-md bg-[#0E5A58] px-5 py-3 text-sm font-medium text-white">
                Partner with SRCA
              </span>
              <span className="rounded-md border border-[#DCDFD9] px-5 py-3 text-sm font-medium">
                View verified impact map
              </span>
            </div>
          </div>

          <div className="border-y border-[#DCDFD9] divide-y divide-[#DCDFD9]">
            {[
              { name: "Education", stat: "38 computers placed", desc: "Digital literacy labs and device repair in Guadalcanal, Malaita, and Isabel." },
              { name: "Basic Human Needs", stat: "6 water systems built", desc: "School rainwater catchments and household resilience outside Honiara." },
              { name: "Job Creation", stat: "69 workshop employees", desc: "Joinery, solar repair, and coastal cold storage building steady local incomes." }
            ].map((p) => (
              <div key={p.name} className="py-4 grid grid-cols-[180px_1fr_auto] items-center gap-4">
                <div>
                  <p className="font-semibold text-[#141615]">{p.name}</p>
                  <p className="text-xs font-medium text-[#0E5A58] tabular-nums">{p.stat}</p>
                </div>
                <p className="text-sm text-[#4B5552]">{p.desc}</p>
                <span className="text-xs font-medium text-[#0E5A58]">View pillar →</span>
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-6">
          <div className="rounded-lg border border-[#DCDFD9] bg-[#F7F7F5] p-6">
            <div className="flex items-center justify-between border-b border-[#DCDFD9] pb-3">
              <span className="text-sm font-semibold">Field-Verified Summary</span>
              <span className="text-xs text-[#4B5552] tabular-nums">As of 2026-11-24</span>
            </div>
            <div className="mt-3 divide-y divide-[#DCDFD9]">
              <div className="py-2.5 flex justify-between items-baseline">
                <span className="text-sm text-[#4B5552]">People served (approved entries)</span>
                <span className="text-2xl font-semibold tabular-nums">637</span>
              </div>
              <div className="py-2.5 flex justify-between items-baseline">
                <span className="text-sm text-[#4B5552]">SRCA staff &amp; business roles</span>
                <span className="text-2xl font-semibold tabular-nums">~115</span>
              </div>
              <div className="py-2.5 flex justify-between items-baseline">
                <span className="text-sm text-[#4B5552]">Active provinces</span>
                <span className="text-2xl font-semibold tabular-nums">4</span>
              </div>
            </div>
            <p className="mt-3 flex items-center gap-1.5 text-xs text-[#4B5552]">
              <CheckCircle2 className="h-3.5 w-3.5 text-[#0E5A58]" />
              Updated automatically from staff-reviewed field submissions.
            </p>
          </div>

          <div className="rounded-lg border border-[#DCDFD9] bg-[#F7F7F5] p-5">
            <div className="flex justify-between items-center mb-3">
              <span className="text-sm font-semibold">Impact Map Preview</span>
              <span className="text-xs text-[#0E5A58] font-medium">6 approved entries</span>
            </div>
            <MiniSolomonSvg ocean="#E8F2F1" land="#C4D7D4" pin="#0E5A58" />
          </div>
        </div>
      </div>
    </div>
  );
}

function Design1Screen2() {
  return (
    <div className="h-[1000px] w-full overflow-hidden bg-[#F7F7F5] text-[#141615] flex flex-col">
      <header className="border-b border-[#DCDFD9] bg-white px-8 py-4 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <SrcaLogo variant="full" tone="color" className="h-8 w-auto" />
          <span className="border-l border-[#DCDFD9] pl-4 text-sm font-semibold">Staff Admin Portal</span>
        </div>
        <div className="flex items-center gap-3 text-xs">
          <span className="rounded border border-[#DCDFD9] px-2.5 py-1 font-medium">Role: admin</span>
          <span className="rounded bg-[#E8F2F1] px-2.5 py-1 font-semibold text-[#0E5A58]">MFA verified</span>
          <span className="rounded border border-[#DCDFD9] px-2.5 py-1">Export CSV</span>
        </div>
      </header>

      <div className="flex-1 grid grid-cols-[220px_1fr_340px] gap-6 p-8">
        <aside className="space-y-1.5 text-sm font-medium">
          {["Overview", "Lite CRM & AI Triage", "Field Review & Conflicts", "Consent Registry", "Site CMS", "University Board", "Audit Log"].map((nav, i) => (
            <div
              key={nav}
              className={`rounded-md px-3 py-2.5 ${
                i === 1 ? "bg-[#0E5A58] text-white" : "text-[#4B5552] bg-white/60"
              }`}
            >
              {nav}
            </div>
          ))}
        </aside>

        <section className="space-y-5">
          <div className="grid grid-cols-4 gap-3">
            {[
              { label: "Overdue (>5 days)", value: "1", color: "text-[#B42318]" },
              { label: "Pending field reviews", value: "1", color: "text-[#9E5E16]" },
              { label: "Offline conflicts", value: "1", color: "text-[#141615]" },
              { label: "AI override rate", value: "11%", color: "text-[#0E5A58]" }
            ].map((kpi) => (
              <div key={kpi.label} className="rounded-lg border border-[#DCDFD9] bg-white p-4">
                <p className="text-xs text-[#4B5552]">{kpi.label}</p>
                <p className={`mt-1 text-2xl font-bold tabular-nums ${kpi.color}`}>{kpi.value}</p>
              </div>
            ))}
          </div>

          <div className="rounded-lg border border-[#DCDFD9] bg-white overflow-hidden">
            <div className="border-b border-[#DCDFD9] px-5 py-3.5 flex justify-between items-center">
              <h1 className="text-lg font-bold">Lite CRM &amp; Inquiry Triage</h1>
              <span className="text-xs text-[#4B5552]">DeepSeek Flash + Human Review</span>
            </div>
            <table className="w-full text-left text-sm">
              <thead className="bg-[#F7F7F5] text-xs uppercase text-[#4B5552]">
                <tr>
                  <th className="px-4 py-3">Submitter</th>
                  <th className="px-4 py-3">AI Classification</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">SLA</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#DCDFD9]">
                {INITIAL_INQUIRIES.map((inq, idx) => (
                  <tr key={inq.id} className={idx === 0 ? "bg-[#E8F2F1]/55" : ""}>
                    <td className="px-4 py-3.5">
                      <p className="font-semibold">{inq.name}</p>
                      <p className="text-xs text-[#4B5552]">{inq.organizationAndRole ?? inq.email}</p>
                    </td>
                    <td className="px-4 py-3.5 text-xs">
                      <span className="font-medium text-[#0E5A58] capitalize">
                        {inq.aiSuggestedType} ({Math.round(inq.aiConfidence * 100)}%)
                      </span>
                      <p className="text-[#4B5552]">Owner: {inq.owner}</p>
                    </td>
                    <td className="px-4 py-3.5 text-xs font-medium">{inq.status}</td>
                    <td className="px-4 py-3.5 text-right text-xs tabular-nums">
                      {inq.businessDaysOpen >= 5 ? (
                        <span className="rounded bg-[#FEF3F2] px-2 py-1 font-semibold text-[#B42318]">
                          {inq.businessDaysOpen}d overdue
                        </span>
                      ) : (
                        `${inq.businessDaysOpen}d`
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <aside className="rounded-lg border border-[#DCDFD9] bg-white p-5 flex flex-col justify-between">
          <div className="space-y-4">
            <div className="border-b border-[#DCDFD9] pb-3">
              <p className="text-xs text-[#4B5552]">INQ-104 · Pacific Resilience Foundation</p>
              <h2 className="mt-1 text-lg font-bold">Dr. Helen Vance</h2>
              <p className="mt-2 text-xs leading-relaxed text-[#4B5552]">
                {INITIAL_INQUIRIES[0].message}
              </p>
            </div>
            <div className="rounded-md bg-[#F7F7F5] p-3 text-xs space-y-1">
              <p className="font-semibold">Staff Override Check</p>
              <p className="text-[#4B5552]">AI owner: Tanner Abbott · Override logged if changed</p>
            </div>
            <div className="space-y-1.5">
              <p className="text-xs font-semibold">AI Draft Reply (Human Approval Required)</p>
              <div className="rounded-md border border-[#DCDFD9] p-3 text-xs leading-relaxed text-[#141615]">
                {INITIAL_INQUIRIES[0].draftReply}
              </div>
            </div>
          </div>
          <div className="rounded-md bg-[#0E5A58] py-2.5 text-center text-xs font-semibold text-white">
            Approve &amp; Send via Amazon SES
          </div>
        </aside>
      </div>
    </div>
  );
}

function Design1Screen3() {
  return (
    <div className="h-[1000px] w-full overflow-hidden bg-[#EFEFEA] text-[#141615] p-10 grid grid-cols-[400px_1fr] gap-10 items-center">
      {/* Android 360px Field PWA Frame */}
      <div className="mx-auto w-[375px] h-[860px] rounded-[28px] border-4 border-[#141615] bg-white overflow-hidden flex flex-col shadow-lg">
        <div className="bg-[#141615] text-white px-4 py-3.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold">SRCA Field App</span>
            <span className="inline-flex items-center gap-1 rounded-full bg-[#9E5E16] px-2.5 py-0.5 text-[11px] font-medium">
              <WifiOff className="h-3 w-3" /> Offline Mode
            </span>
          </div>
          <p className="mt-1.5 text-[11px] text-[#D5E2E0]">
            3 entries saved on device · Auto-syncs when signal returns
          </p>
        </div>

        <div className="flex-1 p-4 space-y-3.5 text-xs overflow-hidden">
          <h1 className="text-base font-bold text-[#141615]">New Field Entry</h1>
          <div className="rounded-md border border-[#DCDFD9] p-2.5">
            <p className="text-[#4B5552]">Project or Business</p>
            <p className="font-semibold text-sm">Gizo Clean Water Catchments</p>
          </div>
          <div className="grid grid-cols-2 gap-2.5">
            <div className="rounded-md border border-[#DCDFD9] p-2.5">
              <p className="text-[#4B5552]">Pillar</p>
              <p className="font-semibold">Basic Human Needs</p>
            </div>
            <div className="rounded-md border border-[#DCDFD9] p-2.5">
              <p className="text-[#4B5552]">People served</p>
              <p className="font-semibold tabular-nums text-sm">48</p>
            </div>
          </div>
          <div className="rounded-md bg-[#F7F7F5] p-3 space-y-1">
            <p>GPS: <strong className="tabular-nums">-8.1030, 156.8419</strong></p>
            <p>Photo: <strong className="text-[#0E5A58]">Compressed 1.9 MB → 91 KB WebP</strong></p>
          </div>
          <div className="rounded-md border border-[#DCDFD9] p-3 space-y-1.5">
            <p className="font-semibold">Consent Registry Check</p>
            <p className="text-[#4B5552]">Consent recorded: Ruth Pitakaka (Guardian for Grace)</p>
          </div>
          <div className="rounded-md border border-[#0E5A58]/40 bg-[#E8F2F1] p-3 flex items-center justify-between">
            <div>
              <p className="font-semibold text-[#0E5A58]">Voice Note Queued (Z.ai glm-asr)</p>
              <p className="text-[#4B5552]">22s audio stored offline for transcription</p>
            </div>
            <Mic className="h-4 w-4 text-[#0E5A58]" />
          </div>
        </div>

        <div className="p-4 border-t border-[#DCDFD9] bg-[#F7F7F5]">
          <div className="rounded-md bg-[#0E5A58] py-3 text-center text-sm font-semibold text-white">
            Save to Device Queue
          </div>
        </div>
      </div>

      {/* Right Context Column */}
      <div className="space-y-6 max-w-xl">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[#0E5A58]">
            Design 1 · Field PWA (Offline-First)
          </p>
          <h2 className="mt-2 text-4xl font-bold leading-tight">
            Built for budget Android phones and slow provincial links.
          </h2>
          <p className="mt-3 text-base text-[#4B5552]">
            First load stays under 1 MB with zero heavy tiles or video downloads. Field staff log
            visits offline in IndexedDB and resolve edits cleanly without silent overwrites.
          </p>
        </div>

        <div className="divide-y divide-[#DCDFD9] border-y border-[#DCDFD9] bg-white rounded-lg px-5">
          <div className="py-4 flex justify-between text-sm">
            <span className="font-medium">Initial App Shell Size</span>
            <span className="font-semibold tabular-nums text-[#0E5A58]">~84 KB gzipped (&lt;1 MB limit)</span>
          </div>
          <div className="py-4 flex justify-between text-sm">
            <span className="font-medium">Client-Side Photo Optimization</span>
            <span className="font-semibold tabular-nums">WebP resize &le; 150 KB before upload</span>
          </div>
          <div className="py-4 flex justify-between text-sm">
            <span className="font-medium">Offline Conflict Protection</span>
            <span className="font-semibold">Side-by-side Admin resolution queue</span>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ---------------- DESIGN 2: Warm Archipelagic Earth & Split-Band Editorial ---------------- */

function Design2Screen1() {
  return (
    <div className="h-[1000px] w-full overflow-hidden bg-[#FBF8F3] text-[#1E1B18] flex flex-col">
      <header className="bg-[#2F5238] text-white px-10 py-4 flex items-center justify-between">
        <SrcaLogo variant="full" tone="white" className="h-8 w-auto" />
        <nav className="flex items-center gap-6 text-sm text-white/90">
          <span>Education</span>
          <span>Clean Water</span>
          <span>Businesses</span>
          <span>Accountability</span>
          <span className="rounded-full bg-[#9A4A2E] px-4 py-1.5 font-medium text-white">
            Get Involved
          </span>
        </nav>
      </header>

      <section className="bg-[#2F5238] text-white px-10 py-12 grid grid-cols-[1.3fr_0.8fr] gap-10 items-center">
        <div>
          <h1 className="text-5xl font-bold leading-[1.1]">
            Strengthening Solomon Islands communities from the ground up.
          </h1>
          <p className="mt-4 text-lg text-white/85 max-w-xl">
            Combining rural technical education, clean water catchments, and community-owned
            small businesses across four provinces.
          </p>
          <div className="mt-6 flex gap-3">
            <span className="rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-[#1E1B18]">
              Explore Our Work
            </span>
            <span className="rounded-full border border-white/40 px-5 py-2.5 text-sm font-medium">
              Apply to University Board
            </span>
          </div>
        </div>
        <div className="rounded-xl bg-[#24402B] p-6 border border-white/15 space-y-3">
          <p className="text-xs uppercase tracking-wider text-[#F2EBE0]">Approved Field Outcomes</p>
          <div className="grid grid-cols-2 gap-4 pt-2">
            <div>
              <p className="text-3xl font-bold tabular-nums">637</p>
              <p className="text-xs text-white/80">People served</p>
            </div>
            <div>
              <p className="text-3xl font-bold tabular-nums">69</p>
              <p className="text-xs text-white/80">Business roles</p>
            </div>
            <div>
              <p className="text-3xl font-bold tabular-nums">38</p>
              <p className="text-xs text-white/80">Computers placed</p>
            </div>
            <div>
              <p className="text-3xl font-bold tabular-nums">6</p>
              <p className="text-xs text-white/80">Water catchments</p>
            </div>
          </div>
        </div>
      </section>

      <section className="flex-1 px-10 py-8 grid grid-cols-2 gap-8 items-start">
        <div className="rounded-xl bg-[#F2EBE0] p-6 space-y-3">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#9A4A2E]">
            Consented Field Story · Isabel Province
          </p>
          <h2 className="text-2xl font-bold">Buala Community Learning Center</h2>
          <p className="text-sm leading-relaxed text-[#4A433B]">
            Local small-business bookkeepers now complete monthly workshop ledgers on offline laptops
            powered by rooftop solar kits. Verified by field coordinator M. Sogavare (FE-2026-041).
          </p>
        </div>

        <div className="space-y-3">
          <h2 className="text-xl font-bold">SRCA Social Enterprises</h2>
          {SRCA_BUSINESSES.map((biz) => (
            <div key={biz.id} className="rounded-xl border border-[#E2D9CB] bg-white p-4 flex justify-between items-center">
              <div>
                <p className="font-semibold">{biz.name}</p>
                <p className="text-xs text-[#4A433B]">{biz.province} · {biz.employees} employees</p>
              </div>
              <span className="text-sm font-bold text-[#9A4A2E] tabular-nums">
                {biz.selfSustainingPct}% self-sustaining
              </span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

function Design2Screen2() {
  return (
    <div className="h-[1000px] w-full overflow-hidden bg-[#FBF8F3] text-[#1E1B18] flex flex-col">
      <header className="bg-white border-b border-[#E2D9CB] px-8 py-4 flex items-center justify-between">
        <div className="flex items-center gap-6">
          <SrcaLogo variant="full" tone="black" className="h-8 w-auto" />
          <nav className="flex gap-5 text-sm font-medium text-[#4A433B]">
            <span className="text-[#9A4A2E] border-b-2 border-[#9A4A2E] pb-1">CRM &amp; Field Queue</span>
            <span>Consent Registry</span>
            <span>Site CMS</span>
            <span>Audit Log</span>
          </nav>
        </div>
        <span className="rounded-full bg-[#F2EBE0] px-3 py-1 text-xs font-semibold">
          Editor / Admin · MFA Active
        </span>
      </header>

      <div className="flex-1 p-8 grid grid-cols-2 gap-8">
        <section className="rounded-xl border border-[#E2D9CB] bg-white p-6 space-y-5">
          <div className="flex justify-between items-center">
            <h1 className="text-xl font-bold">Field Verification &amp; Conflicts</h1>
            <span className="text-xs font-semibold text-[#9A4A2E]">1 pending · 1 conflict</span>
          </div>
          <div className="rounded-lg bg-[#F2EBE0] p-4 space-y-2">
            <p className="text-xs font-semibold text-[#9A4A2E]">FE-2026-043 · Malaita</p>
            <p className="font-bold">Auki Secondary Computer Annex</p>
            <p className="text-xs text-[#4A433B]">48 people served · Consent verified: Esther Kwaoga</p>
            <div className="pt-2 flex gap-2">
              <span className="rounded-md bg-[#2F5238] px-3 py-1.5 text-xs font-semibold text-white">Approve</span>
              <span className="rounded-md border border-[#E2D9CB] bg-white px-3 py-1.5 text-xs">Inspect</span>
            </div>
          </div>

          <div className="rounded-lg border border-[#E2D9CB] p-4 space-y-2 text-xs">
            <p className="font-bold text-sm">Offline Conflict: Honiara Joinery (FE-2026-044)</p>
            <div className="grid grid-cols-2 gap-3 pt-1">
              <div className="rounded bg-[#FBF8F3] p-3">
                <p className="font-semibold">Version A · S. Kere</p>
                <p>28 employees · 30 benches</p>
              </div>
              <div className="rounded bg-[#FBF8F3] p-3">
                <p className="font-semibold">Version B · T. Wale</p>
                <p>30 employees · 36 benches</p>
              </div>
            </div>
          </div>
        </section>

        <section className="rounded-xl border border-[#E2D9CB] bg-[#F2EBE0] p-6 space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-bold">Partner &amp; Donor CRM</h2>
            <span className="text-xs font-semibold text-[#9A4A2E]">1 inquiry &gt; 5 business days</span>
          </div>
          <div className="space-y-3">
            {INITIAL_INQUIRIES.slice(0, 3).map((inq) => (
              <div key={inq.id} className="rounded-lg bg-white p-4 space-y-1.5">
                <div className="flex justify-between text-xs">
                  <span className="font-bold text-sm">{inq.name}</span>
                  <span className="text-[#9A4A2E] font-semibold">{inq.status}</span>
                </div>
                <p className="text-xs text-[#4A433B]">{inq.message}</p>
                <p className="text-[11px] text-[#2F5238] font-medium">
                  AI Draft Ready · Owner: {inq.owner}
                </p>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}

function Design2Screen3() {
  return (
    <div className="h-[1000px] w-full overflow-hidden bg-[#F2EBE0] text-[#1E1B18] p-10 grid grid-cols-[400px_1fr] gap-10 items-center">
      <div className="mx-auto w-[375px] h-[860px] rounded-[28px] border-4 border-[#1E1B18] bg-[#FBF8F3] overflow-hidden flex flex-col shadow-lg">
        <div className="bg-[#2F5238] text-white px-5 py-4">
          <p className="text-xs uppercase tracking-wider text-[#E2D9CB]">Step 2 of 2 · Offline Safe</p>
          <h1 className="text-lg font-bold mt-0.5">Log Community Visit</h1>
        </div>
        <div className="flex-1 p-5 space-y-4 text-xs">
          <div className="rounded-xl bg-white border border-[#E2D9CB] p-4 space-y-2">
            <p className="font-semibold text-sm">Auki Solar &amp; Device Repair</p>
            <p className="text-[#4A433B]">Malaita Province · GPS -8.7676, 160.7034</p>
          </div>
          <div className="rounded-xl bg-white border border-[#E2D9CB] p-4 space-y-2">
            <p className="font-semibold">Business Metrics</p>
            <div className="grid grid-cols-2 gap-2">
              <div className="rounded bg-[#F2EBE0] p-2.5">Employees: <strong>19</strong></div>
              <div className="rounded bg-[#F2EBE0] p-2.5">Hours: <strong>640</strong></div>
            </div>
          </div>
          <div className="rounded-xl bg-white border border-[#E2D9CB] p-4 space-y-1">
            <p className="font-semibold">Consent &amp; Photo</p>
            <p className="text-[#4A433B]">Peter Maesulia consented · WebP 88 KB</p>
          </div>
        </div>
        <div className="border-t border-[#E2D9CB] bg-white p-4 space-y-2">
          <div className="rounded-full bg-[#9A4A2E] py-3 text-center text-sm font-semibold text-white">
            Save Visit Locally
          </div>
          <div className="grid grid-cols-3 text-center text-[11px] font-semibold text-[#4A433B] pt-1">
            <span className="text-[#9A4A2E]">Record</span>
            <span>Queue (2)</span>
            <span>Sync</span>
          </div>
        </div>
      </div>

      <div className="space-y-4 max-w-xl">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#9A4A2E]">
          Design 2 · Stepped Field Wizard
        </p>
        <h2 className="text-4xl font-bold">Warm storytelling and guided mobile steps.</h2>
        <p className="text-base text-[#4A433B]">
          Uses larger stepped cards for novice staff, though warm parchment backgrounds reduce outdoor
          glare contrast compared to Design 1.
        </p>
      </div>
    </div>
  );
}

/* ---------------- DESIGN 3: Structured Civic Data Portal ---------------- */

function Design3Screen1() {
  return (
    <div className="h-[1000px] w-full overflow-hidden bg-[#F8FAFC] text-[#0F2942] flex flex-col">
      <div className="bg-[#0F2942] text-white px-8 py-2.5 flex justify-between text-xs tabular-nums">
        <span>Verified Impact Ledger · As of 2026-11-24</span>
        <span>637 People Served · ~115 Staff · 4 Provinces · 6 Approved Field Entries</span>
      </div>
      <header className="bg-white border-b border-[#CBD5E1] px-8 py-4 flex items-center justify-between">
        <SrcaLogo variant="full" tone="black" className="h-8 w-auto" />
        <nav className="flex items-center gap-6 text-sm font-medium text-[#334155]">
          <span>Programs</span>
          <span>Impact Map</span>
          <span>Enterprises</span>
          <span>Financial Audit</span>
          <span>University Board</span>
          <span className="rounded bg-[#1D4ED8] px-4 py-2 text-white">Submit Inquiry</span>
        </nav>
      </header>

      <div className="flex-1 p-8 grid grid-cols-[1.05fr_1.15fr] gap-8 items-start">
        <div className="rounded-lg border border-[#CBD5E1] bg-white p-6 space-y-5">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">
              Solomon Islands Verified Program &amp; Enterprise Portal
            </h1>
            <p className="mt-2 text-sm text-[#475569]">
              Direct public ledger linking donor funding, university challenges, and approved field
              entries across four provinces.
            </p>
          </div>
          <MiniSolomonSvg ocean="#EFF6FF" land="#CBD5E1" pin="#1D4ED8" />
          <div className="grid grid-cols-3 gap-3 text-center">
            <div className="rounded border border-[#CBD5E1] p-3">
              <p className="text-xl font-bold tabular-nums">38</p>
              <p className="text-xs text-[#475569]">Computers</p>
            </div>
            <div className="rounded border border-[#CBD5E1] p-3">
              <p className="text-xl font-bold tabular-nums">6</p>
              <p className="text-xs text-[#475569]">Water Systems</p>
            </div>
            <div className="rounded border border-[#CBD5E1] p-3">
              <p className="text-xl font-bold tabular-nums">69</p>
              <p className="text-xs text-[#475569]">Workshop Jobs</p>
            </div>
          </div>
        </div>

        <div className="rounded-lg border border-[#CBD5E1] bg-white overflow-hidden">
          <div className="border-b border-[#CBD5E1] bg-[#F1F5F9] px-5 py-3 flex justify-between items-center">
            <h2 className="text-sm font-bold uppercase tracking-wider">Approved Field Entries</h2>
            <span className="text-xs text-[#1D4ED8] font-medium">Filter: All Provinces</span>
          </div>
          <table className="w-full text-left text-xs">
            <thead className="border-b border-[#CBD5E1] text-[#475569]">
              <tr>
                <th className="px-4 py-2.5">Entry ID</th>
                <th className="px-4 py-2.5">Project / Site</th>
                <th className="px-4 py-2.5 text-right">Served</th>
                <th className="px-4 py-2.5">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0]">
              {INITIAL_FIELD_ENTRIES.filter((e) => e.reviewStatus === "approved").map((e) => (
                <tr key={e.id}>
                  <td className="px-4 py-3 font-semibold tabular-nums text-[#1D4ED8]">{e.id}</td>
                  <td className="px-4 py-3">
                    <p className="font-semibold text-[#0F2942]">{e.projectOrBusiness}</p>
                    <p className="text-[#475569]">{e.siteName}, {e.province}</p>
                  </td>
                  <td className="px-4 py-3 text-right font-semibold tabular-nums">{e.peopleServed}</td>
                  <td className="px-4 py-3 tabular-nums text-[#475569]">{e.date}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function Design3Screen2() {
  return (
    <div className="h-[1000px] w-full overflow-hidden bg-[#F8FAFC] text-[#0F2942] grid grid-cols-[190px_1fr_320px]">
      <aside className="bg-[#0F2942] text-white p-5 space-y-6">
        <SrcaLogo variant="icon" tone="white" className="h-8 w-8" />
        <nav className="space-y-2 text-xs font-medium text-slate-300">
          <div className="rounded bg-[#1D4ED8] px-3 py-2 text-white">CRM Inbox (4)</div>
          <div className="px-3 py-2">Field Queue (1)</div>
          <div className="px-3 py-2">Conflicts (1)</div>
          <div className="px-3 py-2">Consent Log</div>
          <div className="px-3 py-2">CMS Versions</div>
          <div className="px-3 py-2">Audit Trail</div>
        </nav>
      </aside>

      <main className="p-6 space-y-4">
        <div className="flex justify-between items-center">
          <h1 className="text-xl font-bold">Institutional Command Desk — CRM</h1>
          <span className="rounded bg-[#1D4ED8] px-3 py-1.5 text-xs font-medium text-white">
            Admin Export CSV
          </span>
        </div>
        <div className="rounded border border-[#CBD5E1] bg-white overflow-hidden">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#F1F5F9] text-[#475569] uppercase">
              <tr>
                <th className="px-3 py-2.5">ID</th>
                <th className="px-3 py-2.5">Contact</th>
                <th className="px-3 py-2.5">AI Confidence</th>
                <th className="px-3 py-2.5">Status</th>
                <th className="px-3 py-2.5 text-right">Days</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0]">
              {INITIAL_INQUIRIES.map((inq) => (
                <tr key={inq.id}>
                  <td className="px-3 py-3 tabular-nums font-semibold">{inq.id}</td>
                  <td className="px-3 py-3">{inq.name}</td>
                  <td className="px-3 py-3 tabular-nums">{Math.round(inq.aiConfidence * 100)}%</td>
                  <td className="px-3 py-3">{inq.status}</td>
                  <td className="px-3 py-3 text-right tabular-nums">{inq.businessDaysOpen}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </main>

      <aside className="border-l border-[#CBD5E1] bg-white p-5 space-y-4 text-xs">
        <h2 className="text-sm font-bold">Conflict &amp; Audit Inspector</h2>
        <div className="rounded border border-[#CBD5E1] bg-[#F8FAFC] p-3 space-y-1">
          <p className="font-semibold">CNF-01 · Honiara Joinery</p>
          <p className="text-[#475569]">Version A (28 emp) vs Version B (30 emp)</p>
        </div>
        <div className="rounded border border-[#CBD5E1] bg-[#F8FAFC] p-3 space-y-1">
          <p className="font-semibold">AUD-501 · Tanner Abbott</p>
          <p className="text-[#475569]">Approved FE-2026-041 (Buala)</p>
        </div>
      </aside>
    </div>
  );
}

function Design3Screen3() {
  return (
    <div className="h-[1000px] w-full overflow-hidden bg-[#F1F5F9] text-[#0F2942] p-10 grid grid-cols-[400px_1fr] gap-10 items-center">
      <div className="mx-auto w-[375px] h-[860px] rounded-[28px] border-4 border-[#0F2942] bg-white overflow-hidden flex flex-col shadow-lg">
        <div className="bg-[#0F2942] text-white px-4 py-3 text-xs flex justify-between items-center">
          <span className="font-bold">SRCA Sync Table</span>
          <span className="rounded bg-[#1D4ED8] px-2 py-0.5">Queue: 3</span>
        </div>
        <div className="flex-1 p-4 space-y-3 text-xs">
          <div className="rounded border border-[#CBD5E1] divide-y divide-[#E2E8F0]">
            <div className="p-2.5 flex justify-between"><span>Gizo Water Check</span><strong className="text-[#B42318]">Queued</strong></div>
            <div className="p-2.5 flex justify-between"><span>Honiara Joinery</span><strong className="text-[#9E5E16]">Conflict</strong></div>
            <div className="p-2.5 flex justify-between"><span>Buala Literacy</span><strong className="text-[#0E5A58]">Synced</strong></div>
          </div>
          <div className="rounded border border-[#CBD5E1] p-3 space-y-2 bg-[#F8FAFC]">
            <p className="font-bold">Quick Numeric Entry</p>
            <div className="grid grid-cols-2 gap-2">
              <div className="rounded bg-white border border-[#CBD5E1] p-2">Served: <strong>42</strong></div>
              <div className="rounded bg-white border border-[#CBD5E1] p-2">Hours: <strong>120</strong></div>
            </div>
          </div>
        </div>
        <div className="p-4 border-t border-[#CBD5E1]">
          <div className="rounded bg-[#1D4ED8] py-2.5 text-center text-xs font-semibold text-white">
            Commit Entry to IndexedDB
          </div>
        </div>
      </div>

      <div className="space-y-4 max-w-xl">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#1D4ED8]">
          Design 3 · Civic Data Portal
        </p>
        <h2 className="text-4xl font-bold">High-density tables for institutional auditing.</h2>
        <p className="text-base text-[#475569]">
          Excellent for desktop funder audits, though dense multi-row checklists feel tighter on
          360px budget Android screens in the field.
        </p>
      </div>
    </div>
  );
}

export function DesignOptionScreen() {
  const { designId, screenId } = useParams<{ designId: string; screenId: string }>();

  if (designId === "design-1" && screenId === "screen-1") return <Design1Screen1 />;
  if (designId === "design-1" && screenId === "screen-2") return <Design1Screen2 />;
  if (designId === "design-1" && screenId === "screen-3") return <Design1Screen3 />;

  if (designId === "design-2" && screenId === "screen-1") return <Design2Screen1 />;
  if (designId === "design-2" && screenId === "screen-2") return <Design2Screen2 />;
  if (designId === "design-2" && screenId === "screen-3") return <Design2Screen3 />;

  if (designId === "design-3" && screenId === "screen-1") return <Design3Screen1 />;
  if (designId === "design-3" && screenId === "screen-2") return <Design3Screen2 />;
  if (designId === "design-3" && screenId === "screen-3") return <Design3Screen3 />;

  return <Design1Screen1 />;
}
