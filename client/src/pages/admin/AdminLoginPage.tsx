import { FormEvent, useState } from "react";
import { useNavigate } from "react-router-dom";
import { CheckCircle2, KeyRound, Lock, ShieldCheck } from "lucide-react";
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
    <div className="srca-card mx-auto max-w-4xl my-4 sm:my-10 overflow-hidden rounded-3xl grid lg:grid-cols-[0.95fr_1.05fr]">
      {/* Executive Deep Lagoon Navy Brand & Security Panel */}
      <div className="relative overflow-hidden bg-[#0B2844] p-7 sm:p-9 text-white flex flex-col justify-between">
        <img
          src="/images/hero-solomon-community-sm.webp?v=8"
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-20"
        />
        <div
          className="pointer-events-none absolute inset-0 bg-gradient-to-br from-[#0B2844]/92 via-[#0B2844]/85 to-[#0F4477]/88"
          aria-hidden="true"
        />

        <div className="relative z-10 space-y-6">
          <SrcaLogo variant="full" tone="white" className="h-9 w-auto" />
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#E5B93C]">
              SRCA Staff Workspace
            </p>
            <h2 className="mt-2 font-serif-display text-2xl sm:text-3xl font-bold leading-tight text-white">
              Operations &amp; Stewardship Portal
            </h2>
            <p className="mt-2.5 text-xs sm:text-sm leading-relaxed text-white/80">
              Manage field report approvals, donor inquiries, consent records, and public site updates from one verified console.
            </p>
          </div>
        </div>

        <ul className="relative z-10 mt-8 space-y-2.5 border-t border-white/15 pt-5 text-xs text-white/85">
          <li className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-[#E5B93C]" aria-hidden="true" />
            <span>TOTP multi-factor authentication required</span>
          </li>
          <li className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-[#E5B93C]" aria-hidden="true" />
            <span>Role-based access control (admin, editor, viewer)</span>
          </li>
          <li className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-[#E5B93C]" aria-hidden="true" />
            <span>Immutable audit logging on approvals &amp; exports</span>
          </li>
        </ul>
      </div>

      {/* Right MFA Login Form */}
      <div className="bg-white p-6 sm:p-9">
        <div className="flex items-center gap-3 pb-5 border-b border-[#E4DDD0]">
          <SrcaLogo variant="icon" tone="color" className="h-10 w-10 shrink-0 lg:hidden" />
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-[#111820]">Staff Sign-In &amp; MFA</h1>
            <p className="mt-1 text-xs text-[#4E5D6C]">
              Authorized SRCA staff only. Sign in with your staff email, password, and 6-digit
              authenticator code.
            </p>
          </div>
        </div>

        <form onSubmit={handleSignIn} className="mt-6 space-y-4">
          <label className="block text-sm">
            <span className="font-semibold text-[#111820]">Staff email</span>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              placeholder="name@solomonriseandcare.com"
              autoComplete="username"
              className="mt-1.5 w-full rounded-xl border border-[#E4DDD0] bg-[#FAF7F0] px-3.5 py-2.5 text-sm text-[#111820] focus:bg-white"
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
              placeholder="Enter your password"
              autoComplete="current-password"
              className="mt-1.5 w-full rounded-xl border border-[#E4DDD0] bg-[#FAF7F0] px-3.5 py-2.5 text-sm text-[#111820] focus:bg-white"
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
              placeholder="000000"
              autoComplete="one-time-code"
              className="mt-1.5 w-full rounded-xl border border-[#E4DDD0] bg-[#FAF7F0] px-3.5 py-2.5 text-center text-base font-semibold tracking-[0.25em] tabular-nums text-[#111820] focus:bg-white"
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
            className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full bg-[#0B2844] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#0F4477] disabled:opacity-60 transition-colors cursor-pointer"
          >
            <ShieldCheck className="h-4 w-4" aria-hidden="true" />
            <span>{busy ? "Signing in..." : "Sign In"}</span>
          </button>
        </form>
      </div>
    </div>
  );
}
