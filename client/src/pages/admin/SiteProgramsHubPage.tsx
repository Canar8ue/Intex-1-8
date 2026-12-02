import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { FileCheck2, FilePenLine, GraduationCap, History } from "lucide-react";
import { AuditLogPage } from "./AuditLogPage";
import { CmsPage } from "./CmsPage";
import { ConsentRegistryPage } from "./ConsentRegistryPage";
import { UniversityReviewPage } from "./UniversityReviewPage";

export type SiteProgramsTab = "university" | "cms" | "consent" | "audit";

export function SiteProgramsHubPage({ initialTab }: { initialTab?: SiteProgramsTab }) {
  const [searchParams, setSearchParams] = useSearchParams();
  const paramTab = searchParams.get("tab") as SiteProgramsTab | null;

  const [tab, setTab] = useState<SiteProgramsTab>(
    paramTab && ["university", "cms", "consent", "audit"].includes(paramTab)
      ? paramTab
      : initialTab || "university"
  );

  useEffect(() => {
    if (paramTab && ["university", "cms", "consent", "audit"].includes(paramTab)) {
      setTab(paramTab);
    } else if (initialTab) {
      setTab(initialTab);
    }
  }, [paramTab, initialTab]);

  const switchTab = (next: SiteProgramsTab) => {
    setTab(next);
    setSearchParams({ tab: next }, { replace: true });
  };

  const tabs: { id: SiteProgramsTab; label: string; icon: typeof GraduationCap }[] = [
    { id: "university", label: "University Projects", icon: GraduationCap },
    { id: "cms", label: "Website Pages", icon: FilePenLine },
    { id: "consent", label: "Photo Permissions", icon: FileCheck2 },
    { id: "audit", label: "Activity Log", icon: History }
  ];

  return (
    <div className="space-y-5">
      <section className="rounded-2xl border border-[#E2E8EE] bg-white p-4 sm:p-5 shadow-2xs flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-[#111820]">
            Site &amp; Programs
          </h1>
          <p className="mt-0.5 text-xs sm:text-sm text-[#4E5D6C]">
            Manage student projects, public website copy, photo permissions, and activity history.
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Site and programs sections">
          {tabs.map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => switchTab(item.id)}
                className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold cursor-pointer transition-colors ${
                  active
                    ? "border-[#0F4477] bg-[#0F4477] text-white"
                    : "border-[#E2E8EE] bg-white text-[#4E5D6C] hover:text-[#111820]"
                }`}
              >
                <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      </section>

      {tab === "university" && <UniversityReviewPage embedded />}
      {tab === "cms" && <CmsPage embedded />}
      {tab === "consent" && <ConsentRegistryPage embedded />}
      {tab === "audit" && <AuditLogPage embedded />}
    </div>
  );
}
