import { FormEvent, useState } from "react";
import { useNavigate } from "react-router-dom";
import { KeyRound, Lock, ShieldCheck } from "lucide-react";
import { SrcaLogo } from "../../components/brand/SrcaLogo";
import { usePrototype } from "../../context/PrototypeContext";

export function AdminLoginPage() {
  const { loginStaff } = usePrototype();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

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
    <div className="mx-auto my-6 sm:my-12 max-w-[440px] overflow-hidden rounded-2xl border border-[#E3E7EC] bg-white shadow-md">
      <div className="grid h-1.5 grid-cols-3" aria-hidden="true">
        <div className="bg-[#0D4F8B]" />
        <div className="bg-[#136F4A]" />
        <div className="bg-[#F5C423]" />
      </div>

      <div className="p-6 sm:p-8">
        <div className="flex items-center gap-3 pb-5 border-b border-[#E3E7EC]">
          <SrcaLogo variant="icon" tone="color" className="h-10 w-10 shrink-0" />
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#0D4F8B]">
              SRCA Staff Workspace
            </p>
            <h1 className="text-xl sm:text-2xl font-extrabold text-[#0E2A47]">
              Staff Sign-In &amp; MFA
            </h1>
          </div>
        </div>

        <p className="mt-4 text-xs leading-relaxed text-[#526273]">
          Authorized SRCA staff only. Sign in with your staff email, password, and 6-digit
          authenticator code.
        </p>

        <form onSubmit={handleSignIn} className="mt-5 space-y-4">
          <label className="block text-sm">
            <span className="font-semibold text-[#0E2A47]">Staff email</span>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              placeholder="name@solomonriseandcare.com"
              autoComplete="username"
              className="mt-1.5 min-h-[46px] w-full rounded-xl border border-[#E3E7EC] bg-[#F2F5F8] px-3.5 py-2.5 text-sm text-[#0E2A47] focus:border-[#0D4F8B] focus:bg-white focus:outline-none"
            />
          </label>

          <label className="block text-sm">
            <span className="flex items-center gap-1.5 font-semibold text-[#0E2A47]">
              <Lock className="h-3.5 w-3.5 text-[#0D4F8B]" aria-hidden="true" />
              <span>Password</span>
            </span>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              placeholder="Enter your password"
              autoComplete="current-password"
              className="mt-1.5 min-h-[46px] w-full rounded-xl border border-[#E3E7EC] bg-[#F2F5F8] px-3.5 py-2.5 text-sm text-[#0E2A47] focus:border-[#0D4F8B] focus:bg-white focus:outline-none"
            />
          </label>

          <label className="block text-sm">
            <span className="flex items-center gap-1.5 font-semibold text-[#0E2A47]">
              <KeyRound className="h-3.5 w-3.5 text-[#0D4F8B]" aria-hidden="true" />
              <span>6-digit authenticator code</span>
            </span>
            <input
              type="text"
              inputMode="numeric"
              maxLength={6}
              value={code}
              onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
              required
              placeholder="000000"
              autoComplete="one-time-code"
              className="mt-1.5 min-h-[46px] w-full rounded-xl border border-[#E3E7EC] bg-[#F2F5F8] px-3.5 py-2.5 text-center text-base font-semibold tracking-[0.25em] tabular-nums text-[#0E2A47] focus:border-[#0D4F8B] focus:bg-white focus:outline-none"
            />
          </label>

          {errorMsg && (
            <div
              role="alert"
              className="rounded-xl border border-[#B83B28]/30 bg-[#FCECE8] px-3.5 py-2.5 text-xs font-semibold text-[#B83B28]"
            >
              {errorMsg}
            </div>
          )}

          <button
            type="submit"
            disabled={busy}
            className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-full bg-[#0D4F8B] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#093B6A] disabled:opacity-60 transition-colors cursor-pointer"
          >
            <ShieldCheck className="h-4 w-4" aria-hidden="true" />
            <span>{busy ? "Signing in..." : "Sign In"}</span>
          </button>
        </form>

        <p className="mt-5 border-t border-[#E3E7EC] pt-4 text-[11px] leading-relaxed text-[#526273]">
          Protected by TOTP multi-factor authentication, role-based access control, and audit logging.
        </p>
      </div>
    </div>
  );
}
