import { FormEvent, useState } from "react";
import { useNavigate } from "react-router-dom";
import { KeyRound, Lock, ShieldCheck, UserCheck } from "lucide-react";
import { SrcaLogo } from "../../components/brand/SrcaLogo";
import { usePrototype } from "../../context/PrototypeContext";
import { StaffRole } from "../../data/mockSrcaData";

const DEMO_ACCOUNTS: {
  role: StaffRole;
  label: string;
  email: string;
  password: string;
  summary: string;
}[] = [
  {
    role: "admin",
    label: "Admin",
    email: "admin@solomonriseandcare.com",
    password: "DemoAdmin!2026",
    summary: "Full Mail, AI, CRM, CSV export & University funding"
  },
  {
    role: "editor",
    label: "Editor",
    email: "editor@solomonriseandcare.com",
    password: "DemoEditor!2026",
    summary: "Mail, AI triage, field approvals & CMS publishing (no CSV export)"
  },
  {
    role: "viewer",
    label: "Viewer",
    email: "viewer@solomonriseandcare.com",
    password: "DemoViewer!2026",
    summary: "Strictly read-only access across queues and logs"
  }
];

export function AdminLoginPage() {
  const { loginStaff } = usePrototype();
  const navigate = useNavigate();
  const [email, setEmail] = useState("admin@solomonriseandcare.com");
  const [password, setPassword] = useState("DemoAdmin!2026");
  const [code, setCode] = useState("123456");
  const [busy, setBusy] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const fillDemo = (acc: (typeof DEMO_ACCOUNTS)[number]) => {
    setEmail(acc.email);
    setPassword(acc.password);
    setCode("123456");
    setErrorMsg(null);
  };

  const handleSignIn = async (e: FormEvent) => {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    setErrorMsg(null);
    const res = await loginStaff(email, password, code);
    setBusy(false);
    if (!res.ok) {
      setErrorMsg(res.error || "Invalid credentials or MFA code.");
      return;
    }
    navigate("/admin");
  };

  return (
    <div className="mx-auto max-w-md my-4 sm:my-8 rounded-2xl border border-[#E2E8EE] bg-white p-5 sm:p-7 shadow-xs">
      <div className="flex items-center gap-3 pb-5 border-b border-[#E2E8EE]">
        <SrcaLogo variant="icon" tone="color" className="h-10 w-10 shrink-0" />
        <div>
          <h1 className="text-xl font-bold text-[#111820]">Staff Sign-In &amp; MFA</h1>
          <p className="text-xs text-[#4E5D6C]">
            Signed HttpOnly session cookies, password verification, and 6-digit TOTP MFA.
          </p>
        </div>
      </div>

      <div className="mt-4">
        <p className="text-[11px] font-semibold uppercase tracking-wider text-[#4E5D6C]">
          Quick Demo Accounts
        </p>
        <div className="mt-2 grid grid-cols-3 gap-2">
          {DEMO_ACCOUNTS.map((acc) => {
            const active = email.toLowerCase() === acc.email;
            return (
              <button
                key={acc.role}
                type="button"
                onClick={() => fillDemo(acc)}
                className={`rounded-xl border px-2.5 py-2 text-left text-xs transition-colors cursor-pointer ${
                  active
                    ? "border-[#0F4477] bg-[#EBF2F9] text-[#0F4477]"
                    : "border-[#E2E8EE] bg-[#F7F9FB] text-[#111820] hover:bg-white"
                }`}
              >
                <div className="flex items-center gap-1 font-semibold">
                  <UserCheck className="h-3 w-3 shrink-0" aria-hidden="true" />
                  <span>{acc.label}</span>
                </div>
              </button>
            );
          })}
        </div>
        <p className="mt-2 text-[11px] text-[#4E5D6C]">
          {DEMO_ACCOUNTS.find((a) => a.email === email.toLowerCase())?.summary ||
            "Demo authenticator code: 123456"}
        </p>
      </div>

      <form onSubmit={handleSignIn} className="mt-5 space-y-4">
        <label className="block text-sm">
          <span className="font-semibold text-[#111820]">Staff email</span>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            autoComplete="username"
            className="mt-1.5 w-full rounded-xl border border-[#E2E8EE] bg-[#F7F9FB] px-3.5 py-2.5 text-sm text-[#111820] focus:bg-white"
          />
        </label>

        <label className="block text-sm">
          <span className="flex items-center gap-1.5 font-semibold text-[#111820]">
            <Lock className="h-3.5 w-3.5 text-[#0F4477]" aria-hidden="true" />
            <span>Password</span>
          </span>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            autoComplete="current-password"
            className="mt-1.5 w-full rounded-xl border border-[#E2E8EE] bg-[#F7F9FB] px-3.5 py-2.5 text-sm text-[#111820] focus:bg-white"
          />
        </label>

        <label className="block text-sm">
          <span className="flex items-center gap-1.5 font-semibold text-[#111820]">
            <KeyRound className="h-3.5 w-3.5 text-[#0F4477]" aria-hidden="true" />
            <span>6-digit authenticator code</span>
          </span>
          <input
            type="text"
            inputMode="numeric"
            maxLength={6}
            value={code}
            onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
            required
            className="mt-1.5 w-full rounded-xl border border-[#E2E8EE] bg-[#F7F9FB] px-3.5 py-2.5 text-center text-base font-semibold tracking-[0.25em] tabular-nums text-[#111820] focus:bg-white"
          />
        </label>

        {errorMsg && (
          <div
            role="alert"
            className="rounded-xl border border-[#B42318]/25 bg-[#FEF3F2] px-3.5 py-2.5 text-xs font-semibold text-[#B42318]"
          >
            {errorMsg}
          </div>
        )}

        <button
          type="submit"
          disabled={busy}
          className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#0F4477] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#0B335A] disabled:opacity-60 transition-colors cursor-pointer"
        >
          <ShieldCheck className="h-4 w-4" aria-hidden="true" />
          <span>{busy ? "Verifying MFA..." : "Verify MFA & Sign In"}</span>
        </button>
      </form>
    </div>
  );
}
