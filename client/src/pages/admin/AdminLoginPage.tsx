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
    <div className="mx-auto max-w-md my-4 sm:my-8 rounded-2xl border border-[#E2E8EE] bg-white p-5 sm:p-7 shadow-xs">
      <div className="flex items-center gap-3 pb-5 border-b border-[#E2E8EE]">
        <SrcaLogo variant="icon" tone="color" className="h-10 w-10 shrink-0" />
        <div>
          <h1 className="text-xl font-bold text-[#111820]">Staff Sign-In &amp; MFA</h1>
          <p className="text-xs text-[#4E5D6C]">
            Authorized SRCA staff only. Sign in with your staff email, password, and 6-digit
            authenticator code.
          </p>
        </div>
      </div>

      <form onSubmit={handleSignIn} className="mt-5 space-y-4">
        <label className="block text-sm">
          <span className="font-semibold text-[#111820]">Staff email</span>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            placeholder="name@solomonriseandcare.com"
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
            placeholder="Enter your password"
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
            placeholder="000000"
            autoComplete="one-time-code"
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
          <span>{busy ? "Signing in..." : "Sign In"}</span>
        </button>
      </form>
    </div>
  );
}
