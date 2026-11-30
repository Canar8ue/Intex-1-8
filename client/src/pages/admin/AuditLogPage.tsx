import { usePrototype } from "../../context/PrototypeContext";

export function AuditLogPage() {
  const { auditLogs } = usePrototype();

  return (
    <div className="space-y-6">
      <div className="rounded-lg border border-[#DCDFD9] bg-white p-5">
        <h1 className="text-2xl font-bold text-[#141615]">Security &amp; Operations Audit Log</h1>
        <p className="mt-1 text-sm text-[#4B5552]">
          Every approval, conflict resolution, consent withdrawal, and CMS publish is recorded.
        </p>
      </div>

      <div className="overflow-x-auto rounded-lg border border-[#DCDFD9] bg-white">
        <table className="w-full text-left text-sm">
          <thead className="bg-[#F7F7F5] text-xs uppercase tracking-wider text-[#4B5552]">
            <tr>
              <th className="px-4 py-3">Timestamp</th>
              <th className="px-4 py-3">Actor &amp; Role</th>
              <th className="px-4 py-3">Action</th>
              <th className="px-4 py-3">Entity</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#DCDFD9]">
            {auditLogs.map((log) => (
              <tr key={log.id}>
                <td className="px-4 py-3 text-xs tabular-nums text-[#4B5552]">{log.timestamp}</td>
                <td className="px-4 py-3 text-xs font-medium text-[#141615]">
                  {log.actor} ({log.role})
                </td>
                <td className="px-4 py-3 text-sm text-[#141615]">{log.action}</td>
                <td className="px-4 py-3 text-xs text-[#4B5552]">{log.entity}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
