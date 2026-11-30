import { Link } from "react-router-dom";
import { SrcaLogo } from "../../components/brand/SrcaLogo";

const DESIGNS = [
  {
    id: "design-1",
    title: "Design 1 — Editorial Monochrome & Pacific Teal (Selected)",
    summary:
      "95% neutral paper/ink with Pacific Reef Teal (#0E5A58) accents, high WCAG 2.2 AA contrast (18:1 body, 7.7:1 teal), hairline-divided impact ledger, and ultra-lean 3G bundle.",
    screens: [
      { label: "Screen 1: Public Home", to: "/prototypes/design-1/screen-1" },
      { label: "Screen 2: Admin CRM", to: "/prototypes/design-1/screen-2" },
      { label: "Screen 3: Field PWA", to: "/prototypes/design-1/screen-3" }
    ]
  },
  {
    id: "design-2",
    title: "Design 2 — Warm Archipelagic Earth & Split-Band Editorial",
    summary:
      "Parchment (#FBF8F3), basalt ink (#1E1B18), terracotta (#9A4A2E), and palm-leaf green (#2F5238). Full-width dark banner hero, top-nav Admin workspace, and stepped mobile wizard.",
    screens: [
      { label: "Screen 1: Public Home", to: "/prototypes/design-2/screen-1" },
      { label: "Screen 2: Admin CRM", to: "/prototypes/design-2/screen-2" },
      { label: "Screen 3: Field PWA", to: "/prototypes/design-2/screen-3" }
    ]
  },
  {
    id: "design-3",
    title: "Design 3 — Structured Civic Data Portal",
    summary:
      "Slate-white (#F8FAFC) and deep Pacific navy (#0F2942) built for rapid institutional funder auditing, immediate map-plus-ledger split, 3-pane CRM desk, and dense mobile sync table.",
    screens: [
      { label: "Screen 1: Public Home", to: "/prototypes/design-3/screen-1" },
      { label: "Screen 2: Admin CRM", to: "/prototypes/design-3/screen-2" },
      { label: "Screen 3: Field PWA", to: "/prototypes/design-3/screen-3" }
    ]
  }
];

export function PrototypesIndexPage() {
  return (
    <div className="min-h-screen bg-[#F7F7F5] text-[#141615] px-4 py-10 sm:px-6">
      <div className="mx-auto max-w-5xl space-y-8">
        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-[#DCDFD9] pb-6">
          <div>
            <SrcaLogo variant="full" tone="color" className="h-8 w-auto" />
            <h1 className="mt-4 text-3xl font-bold">IS 401 Tuesday — AI-Generated UI Options</h1>
            <p className="mt-1 text-sm text-[#4B5552]">
              Compare three distinct design directions across Public Home, Admin CRM, and Field PWA
              before sketching or iterating.
            </p>
          </div>
          <div className="flex gap-2 text-sm">
            <Link to="/" className="rounded-md bg-[#0E5A58] px-4 py-2 font-medium text-white">
              Open Live App
            </Link>
            <Link
              to="/admin"
              className="rounded-md border border-[#DCDFD9] bg-white px-4 py-2 font-medium"
            >
              Admin Portal
            </Link>
            <Link
              to="/field"
              className="rounded-md border border-[#DCDFD9] bg-white px-4 py-2 font-medium"
            >
              Field PWA
            </Link>
          </div>
        </header>

        <div className="space-y-5">
          {DESIGNS.map((design) => (
            <section
              key={design.id}
              className="rounded-lg border border-[#DCDFD9] bg-white p-6 space-y-4"
            >
              <div>
                <h2 className="text-xl font-bold text-[#141615]">{design.title}</h2>
                <p className="mt-1 text-sm text-[#4B5552]">{design.summary}</p>
              </div>
              <div className="grid gap-3 sm:grid-cols-3">
                {design.screens.map((scr) => (
                  <Link
                    key={scr.to}
                    to={scr.to}
                    className="rounded-md border border-[#DCDFD9] bg-[#F7F7F5] px-4 py-3 text-sm font-medium text-[#0E5A58] hover:bg-[#E8F2F1] transition-colors"
                  >
                    {scr.label} →
                  </Link>
                ))}
              </div>
            </section>
          ))}
        </div>
      </div>
    </div>
  );
}
