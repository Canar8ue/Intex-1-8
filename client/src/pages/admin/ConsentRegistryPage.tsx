import { usePrototype } from "../../context/PrototypeContext";

export function ConsentRegistryPage() {
  const { fieldEntries, role, toggleConsentWithdrawal } = usePrototype();
  const records = fieldEntries.filter((e) => e.consentPersonName);

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-[#E2E8EE] bg-white p-5">
        <h1 className="text-2xl font-bold text-[#111820]">Story &amp; Photo Consent Registry</h1>
        <p className="mt-1 text-sm text-[#4E5D6C]">
          Guardian consent is mandatory for minors. Withdrawing consent immediately removes the
          story and photo from every public page and revokes media API access.
        </p>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-[#E2E8EE] bg-white">
        <table className="w-full text-left text-sm">
          <thead className="bg-[#F7F9FB] text-xs uppercase tracking-wider text-[#4E5D6C]">
            <tr>
              <th className="px-4 py-3">Entry</th>
              <th className="px-4 py-3">Person / Guardian</th>
              <th className="px-4 py-3">Media Asset</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E2E8EE]">
            {records.map((rec) => (
              <tr key={rec.id}>
                <td className="px-4 py-3 tabular-nums text-xs">
                  <p className="font-semibold text-[#111820]">{rec.id}</p>
                  <p className="text-[#4E5D6C]">{rec.date}</p>
                </td>
                <td className="px-4 py-3">
                  <p className="font-medium text-[#111820]">{rec.consentPersonName}</p>
                  {rec.isMinor && (
                    <p className="text-xs text-[#946208]">
                      Minor · Guardian: {rec.guardianName}
                    </p>
                  )}
                </td>
                <td className="px-4 py-3 text-xs text-[#4E5D6C]">
                  {rec.photoLabel ?? "Story text"} ({rec.photoCompressedKb ?? 0} KB)
                </td>
                <td className="px-4 py-3 text-xs">
                  {rec.consentWithdrawn ? (
                    <span className="rounded-full bg-[#FEF3F2] px-2.5 py-1 font-semibold text-[#B42318]">
                      Withdrawn (Hidden)
                    </span>
                  ) : (
                    <span className="rounded-full bg-[#E8F4EE] px-2.5 py-1 font-semibold text-[#175C3E]">
                      Active Consent
                    </span>
                  )}
                </td>
                <td className="px-4 py-3 text-right">
                  <button
                    type="button"
                    disabled={role === "viewer"}
                    onClick={() => toggleConsentWithdrawal(rec.id)}
                    className="rounded-full border border-[#DCE6EF] px-3.5 py-1.5 text-xs font-medium text-[#111820] hover:bg-[#F7F9FB] disabled:opacity-45 cursor-pointer"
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
