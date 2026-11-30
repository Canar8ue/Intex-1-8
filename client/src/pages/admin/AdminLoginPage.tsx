import { FormEvent, useState } from "react";
import { useNavigate } from "react-router-dom";
import { usePrototype } from "../../context/PrototypeContext";
import { StaffRole } from "../../data/mockSrcaData";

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
    <div className="mx-auto max-w-md rounded-lg border border-[#DCDFD9] bg-white p-6">
      <h1 className="text-2xl font-bold text-[#141615]">Staff Sign-In &amp; MFA</h1>
      <p className="mt-1 text-sm text-[#4B5552]">
        Prototype authentication flow supporting TOTP MFA and three RBAC roles.
      </p>

      <form onSubmit={handleSignIn} className="mt-5 space-y-4">
        <label className="block text-sm">
          <span className="font-medium text-[#141615]">Staff email</span>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="mt-1 w-full rounded-md border border-[#DCDFD9] px-3 py-2 text-sm"
          />
        </label>

        <label className="block text-sm">
          <span className="font-medium text-[#141615]">Prototype role</span>
          <select
            value={selectedRole}
            onChange={(e) => setSelectedRole(e.target.value as StaffRole)}
            className="mt-1 w-full rounded-md border border-[#DCDFD9] bg-white px-3 py-2 text-sm"
          >
            <option value="admin">admin (full CRM + CSV export + publish)</option>
            <option value="editor">editor (CRM + publish, no CSV export)</option>
            <option value="viewer">viewer (read-only)</option>
          </select>
        </label>

        <label className="block text-sm">
          <span className="font-medium text-[#141615]">6-digit authenticator code</span>
          <input
            type="text"
            inputMode="numeric"
            maxLength={6}
            value={code}
            onChange={(e) => setCode(e.target.value)}
            className="mt-1 w-full rounded-md border border-[#DCDFD9] px-3 py-2 text-sm tabular-nums"
          />
        </label>

        <button
          type="submit"
          className="w-full rounded-md bg-[#0E5A58] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#0A4341] cursor-pointer"
        >
          Verify MFA &amp; Continue
        </button>
      </form>
    </div>
  );
}
