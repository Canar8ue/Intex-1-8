import { Link, NavLink, Outlet } from "react-router-dom";
import { SrcaLogo } from "../components/brand/SrcaLogo";
import { usePrototype } from "../context/PrototypeContext";
import { StaffRole } from "../data/mockSrcaData";

const ADMIN_NAV = [
  { to: "/admin", label: "Overview", end: true },
  { to: "/admin/mail", label: "Mail & AI Assistant" },
  { to: "/admin/crm", label: "Lite CRM & AI Triage" },
  { to: "/admin/field-review", label: "Field Review & Conflicts" },
  { to: "/admin/consent", label: "Consent Registry" },
  { to: "/admin/cms", label: "Site CMS" },
  { to: "/admin/university", label: "University Board" },
  { to: "/admin/audit", label: "Audit Log" }
];

export function AdminLayout() {
  const { role, setRole, mfaVerified, setMfaVerified } = usePrototype();

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F9FB] text-[#111820]">
      <header className="border-b border-[#E2E8EE] bg-white px-4 py-3 sm:px-6 lg:px-8 xl:px-10">
        <div className="mx-auto flex max-w-[96rem] flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <Link to="/" aria-label="Return to Public Site">
              <SrcaLogo variant="full" tone="color" className="h-8 w-auto" />
            </Link>
            <span className="border-l border-[#E2E8EE] pl-4 text-sm font-semibold text-[#111820]">
              Staff Admin Portal
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-3 text-xs">
            <label className="flex items-center gap-1.5">
              <span className="text-[#4E5D6C]">Active role:</span>
              <select
                value={role}
                onChange={(e) => setRole(e.target.value as StaffRole)}
                className="rounded-lg border border-[#E2E8EE] bg-white px-2.5 py-1 font-medium text-[#111820]"
                aria-label="Switch demo staff role"
              >
                <option value="admin">admin</option>
                <option value="editor">editor</option>
                <option value="viewer">viewer</option>
              </select>
            </label>

            <button
              type="button"
              onClick={() => setMfaVerified(!mfaVerified)}
              className={`rounded-full border px-3 py-1 font-medium cursor-pointer ${
                mfaVerified
                  ? "border-[#175C3E] bg-[#E8F4EE] text-[#175C3E]"
                  : "border-[#B42318] bg-[#FEF3F2] text-[#B42318]"
              }`}
            >
              {mfaVerified ? "MFA verified" : "MFA required"}
            </button>

            <Link
              to="/field"
              className="rounded-full border border-[#E2E8EE] px-3 py-1 hover:bg-[#F7F9FB]"
            >
              Field PWA
            </Link>
            <Link
              to="/"
              className="rounded-full border border-[#E2E8EE] px-3 py-1 hover:bg-[#F7F9FB]"
            >
              Public Site
            </Link>
          </div>
        </div>
      </header>

      <div className="mx-auto grid w-full max-w-[96rem] flex-1 gap-6 px-4 py-6 sm:px-6 lg:px-8 xl:px-10 lg:grid-cols-[230px_1fr] xl:grid-cols-[248px_1fr]">
        <nav className="space-y-1" aria-label="Admin navigation">
          {ADMIN_NAV.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `block rounded-xl px-3.5 py-2 text-sm font-medium transition-colors ${
                  isActive
                    ? "bg-[#0F4477] text-white"
                    : "text-[#4E5D6C] hover:bg-white hover:text-[#111820]"
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
          <Link
            to="/admin/login"
            className="mt-4 block rounded-xl border border-[#E2E8EE] bg-white px-3.5 py-2 text-xs font-medium text-[#4E5D6C] hover:text-[#111820]"
          >
            MFA &amp; Role Login Screen
          </Link>
        </nav>

        <main className="min-w-0">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
