import { usePrototype } from "../../context/PrototypeContext";

export function ConsentRegistryPage() {
  const { fieldEntries, role, toggleConsentWithdrawal } = usePrototype();
  const records = fieldEntries.filter((e) => e.consentPersonName);

  return (
    <div className="space-y-6">
      <div className="rounded-lg border border-[#DCDFD9] bg-white p-5">
        <h1 className="text-2xl font-bold text-[#141615]">Story &amp; Photo Consent Registry</h1>
        <p className="mt-1 text-sm text-[#4B5552]">
          Guardian consent is mandatory for minors. Withdrawing consent immediately removes the
          story and photo from every public page.
        </p>
      </div>

      <div className="overflow-x-auto rounded-lg border border-[#DCDFD9] bg-white">
        <table className="w-full text-left text-sm">
          <thead className="bg-[#F7F7F5] text-xs uppercase tracking-wider text-[#4B5552]">
            <tr>
              <th className="px-4 py-3">Entry</th>
              <th className="px-4 py-3">Person / Guardian</th>
              <th className="px-4 py-3">Media Asset</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#DCDFD9]">
            {records.map((rec) => (
              <tr key={rec.id}>
                <td className="px-4 py-3 tabular-nums text-xs">
                  <p className="font-semibold text-[#141615]">{rec.id}</p>
                  <p className="text-[#4B5552]">{rec.date}</p>
                </td>
                <td className="px-4 py-3">
                  <p className="font-medium text-[#141615]">{rec.consentPersonName}</p>
                  {rec.isMinor && (
                    <p className="text-xs text-[#9E5E16]">
                      Minor · Guardian: {rec.guardianName}
                    </p>
                  )}
                </td>
                <td className="px-4 py-3 text-xs text-[#4B5552]">
                  {rec.photoLabel ?? "Story text"} ({rec.photoCompressedKb ?? 0} KB)
                </td>
                <td className="px-4 py-3 text-xs">
                  {rec.consentWithdrawn ? (
                    <span className="rounded bg-[#FEF3F2] px-2 py-1 font-semibold text-[#B42318]">
                      Withdrawn (Hidden)
                    </span>
                  ) : (
                    <span className="rounded bg-[#E8F2F1] px-2 py-1 font-semibold text-[#0E5A58]">
                      Active Consent
                    </span>
                  )}
                </td>
                <td className="px-4 py-3 text-right">
                  <button
                    type="button"
                    disabled={role === "viewer"}
                    onClick={() => toggleConsentWithdrawal(rec.id)}
                    className="rounded border border-[#DCDFD9] px-3 py-1.5 text-xs font-medium hover:bg-[#F7F7F5] disabled:opacity-45 cursor-pointer"
                  >
                    {rec.consentWithdrawn ? "Restore Consent" : "Withdraw Consent"}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
