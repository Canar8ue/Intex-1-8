import { FormEvent, useState } from "react";
import { useNavigate } from "react-router-dom";
import { KeyRound, ShieldCheck } from "lucide-react";
import { SrcaLogo } from "../../components/brand/SrcaLogo";
import { usePrototype } from "../../context/PrototypeContext";
import { StaffRole } from "../../data/mockSrcaData";

const ROLE_OPTIONS: { value: StaffRole; title: string; summary: string }[] = [
  {
    value: "admin",
    title: "Admin",
    summary: "Full Mail, AI triage, CRM, CSV export & site publishing"
  },
  {
    value: "editor",
    title: "Editor",
    summary: "Mail, AI triage, field approvals & site publishing (no CSV export)"
  },
  {
    value: "viewer",
    title: "Viewer",
    summary: "Read-only access across admin queues and logs"
  }
];

export function AdminLoginPage() {
  const { setRole, setMfaVerified } = usePrototype();
  const navigate = useNavigate();
  const [email, setEmail] = useState("admin@solomonriseandcare.org");
  const [selectedRole, setSelectedRole] = useState<StaffRole>("admin");
  const [code, setCode] = useState("123456");

  const handleSignIn = (e: FormEvent) => {
    e.preventDefault();
    setRole(selectedRole);
    setMfaVerified(code.trim().length === 6);
    navigate("/admin");
  };

  return (
    <div className="mx-auto max-w-md my-4 rounded-2xl border border-[#E2E8EE] bg-white p-7 shadow-xs">
      <div className="flex items-center gap-3 pb-5 border-b border-[#E2E8EE]">
        <SrcaLogo variant="icon" tone="color" className="h-10 w-10 shrink-0" />
        <div>
          <h1 className="text-xl font-bold text-[#111820]">Staff Sign-In &amp; MFA</h1>
          <p className="text-xs text-[#4E5D6C]">
            TOTP multi-factor verification and role-based access control.
          </p>
        </div>
      </div>

      <form onSubmit={handleSignIn} className="mt-5 space-y-5">
        <label className="block text-sm">
          <span className="font-semibold text-[#111820]">Staff email</span>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className="mt-1.5 w-full rounded-xl border border-[#E2E8EE] bg-[#F7F9FB] px-3.5 py-2.5 text-sm text-[#111820] focus:bg-white"
          />
        </label>

        <fieldset>
          <legend className="text-sm font-semibold text-[#111820]">Staff role</legend>
          <div className="mt-2 space-y-2">
            {ROLE_OPTIONS.map((opt) => {
              const active = selectedRole === opt.value;
              return (
                <label
                  key={opt.value}
                  className={`flex items-start gap-3 rounded-xl border p-3 text-xs cursor-pointer transition-colors ${
                    active
                      ? "border-[#0F4477] bg-[#EBF2F9]"
                      : "border-[#E2E8EE] bg-white hover:bg-[#F7F9FB]"
                  }`}
                >
                  <input
                    type="radio"
                    name="staff-role"
                    value={opt.value}
                    checked={active}
                    onChange={() => setSelectedRole(opt.value)}
                    className="mt-0.5 accent-[#0F4477]"
                  />
                  <div>
                    <p className="font-semibold text-[#111820]">{opt.title}</p>
                    <p className="mt-0.5 text-[#4E5D6C]">{opt.summary}</p>
                  </div>
                </label>
              );
            })}
          </div>
        </fieldset>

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
            onChange={(e) => setCode(e.target.value)}
            className="mt-1.5 w-full rounded-xl border border-[#E2E8EE] bg-[#F7F9FB] px-3.5 py-2.5 text-center text-base font-semibold tracking-[0.25em] tabular-nums text-[#111820] focus:bg-white"
          />
        </label>

        <button
          type="submit"
          className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#0F4477] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#0B335A] transition-colors cursor-pointer"
        >
          <ShieldCheck className="h-4 w-4" aria-hidden="true" />
          <span>Verify MFA &amp; Continue</span>
        </button>
      </form>
    </div>
  );
}
