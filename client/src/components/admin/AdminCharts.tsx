export interface MonthlyTrendPoint {
  monthKey: string;
  label: string;
  inUsd: number;
  outUsd: number;
  hours: number;
  peopleHelped: number;
}

type CurrencyCode = "USD" | "SBD";

function formatCompactMoney(usd: number, currency: CurrencyCode, rate = 8.1): string {
  const val = currency === "SBD" ? Math.round(usd * rate) : Math.round(usd);
  const abs = Math.abs(val);
  const prefix = currency === "SBD" ? "SBD $" : "$";
  if (abs >= 1_000_000) return `${prefix}${(val / 1_000_000).toFixed(1)}M`;
  if (abs >= 1000) return `${prefix}${Math.round(val / 1000)}k`;
  return `${prefix}${val}`;
}

export function CashFlowBarChart({
  data,
  currency,
  rate,
  programDirectPct
}: {
  data: MonthlyTrendPoint[];
  currency: CurrencyCode;
  rate: number;
  programDirectPct: number;
}) {
  const points = data.length > 0 ? data : [{ monthKey: "now", label: "Current", inUsd: 0, outUsd: 0, hours: 0, peopleHelped: 0 }];
  const maxVal = Math.max(
    ...points.flatMap((p) => [p.inUsd, p.outUsd]),
    1000
  );
  const width = 520;
  const height = 220;
  const padL = 52;
  const padR = 16;
  const padT = 22;
  const padB = 34;
  const plotW = width - padL - padR;
  const plotH = height - padT - padB;
  const slotW = plotW / points.length;
  const barW = Math.min(26, Math.max(12, slotW * 0.28));

  const ticks = [0, 0.5, 1];

  return (
    <div className="rounded-2xl border border-[#E2E8EE] bg-white p-4 sm:p-5 shadow-2xs flex flex-col justify-between">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-base font-bold text-[#111820]">Cash In vs. Cash Out</h2>
          <p className="text-xs text-[#4E5D6C]">Monthly cash flow across grants, sales, and programs</p>
        </div>
        <div className="flex items-center gap-3 text-xs">
          <span className="inline-flex items-center gap-1.5 font-medium text-[#111820]">
            <span className="h-2.5 w-2.5 rounded-xs bg-[#175C3E]" aria-hidden="true" />
            Cash In
          </span>
          <span className="inline-flex items-center gap-1.5 font-medium text-[#111820]">
            <span className="h-2.5 w-2.5 rounded-xs bg-[#0F4477]" aria-hidden="true" />
            Cash Out
          </span>
          <span className="rounded-full bg-[#E8F4EE] px-2.5 py-0.5 text-[11px] font-semibold text-[#175C3E] tabular-nums">
            {programDirectPct}% to programs
          </span>
        </div>
      </div>

      <div className="mt-3">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full h-auto"
          role="img"
          aria-label="Monthly Cash In versus Cash Out bar chart"
        >
          {ticks.map((t) => {
            const y = padT + plotH * (1 - t);
            return (
              <g key={t}>
                <line
                  x1={padL}
                  y1={y}
                  x2={width - padR}
                  y2={y}
                  stroke="#E2E8EE"
                  strokeDasharray={t === 0 ? undefined : "3 3"}
                  strokeWidth="1"
                />
                <text
                  x={padL - 8}
                  y={y + 4}
                  textAnchor="end"
                  fontSize="10"
                  fill="#4E5D6C"
                  className="tabular-nums"
                >
                  {formatCompactMoney(maxVal * t, currency, rate)}
                </text>
              </g>
            );
          })}

          {points.map((pt, idx) => {
            const cx = padL + slotW * idx + slotW / 2;
            const inH = Math.max(2, (pt.inUsd / maxVal) * plotH);
            const outH = Math.max(2, (pt.outUsd / maxVal) * plotH);
            const inX = cx - barW - 3;
            const outX = cx + 3;
            const inY = padT + plotH - inH;
            const outY = padT + plotH - outH;

            return (
              <g key={pt.monthKey}>
                <rect x={inX} y={inY} width={barW} height={inH} rx={4} fill="#175C3E">
                  <title>{`${pt.label} Cash In: ${formatCompactMoney(pt.inUsd, currency, rate)}`}</title>
                </rect>
                <text
                  x={inX + barW / 2}
                  y={Math.max(12, inY - 5)}
                  textAnchor="middle"
                  fontSize="9.5"
                  fontWeight="600"
                  fill="#175C3E"
                >
                  {formatCompactMoney(pt.inUsd, currency, rate)}
                </text>

                <rect x={outX} y={outY} width={barW} height={outH} rx={4} fill="#0F4477">
                  <title>{`${pt.label} Cash Out: ${formatCompactMoney(pt.outUsd, currency, rate)}`}</title>
                </rect>
                <text
                  x={outX + barW / 2}
                  y={Math.max(12, outY - 5)}
                  textAnchor="middle"
                  fontSize="9.5"
                  fontWeight="600"
                  fill="#0F4477"
                >
                  {formatCompactMoney(pt.outUsd, currency, rate)}
                </text>

                <text
                  x={cx}
                  y={height - 10}
                  textAnchor="middle"
                  fontSize="11"
                  fontWeight="600"
                  fill="#4E5D6C"
                >
                  {pt.label}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
}

export function PillarDonutChart({
  education,
  basicHumanNeeds,
  jobCreation
}: {
  education: number;
  basicHumanNeeds: number;
  jobCreation: number;
}) {
  const total = education + basicHumanNeeds + jobCreation;
  const items = [
    { label: "Education", value: education, color: "#0F4477" },
    { label: "Basic Needs", value: basicHumanNeeds, color: "#175C3E" },
    { label: "Job Creation", value: jobCreation, color: "#C88A19" }
  ];

  const radius = 56;
  const circumference = 2 * Math.PI * radius;
  let offset = 0;

  return (
    <div className="rounded-2xl border border-[#E2E8EE] bg-white p-4 sm:p-5 shadow-2xs flex flex-col justify-between">
      <div>
        <h2 className="text-base font-bold text-[#111820]">People Helped by Area</h2>
        <p className="text-xs text-[#4E5D6C]">Approved field reports across SRCA programs</p>
      </div>

      <div className="mt-4 flex flex-col sm:flex-row items-center gap-5">
        <svg
          viewBox="0 0 156 156"
          className="h-36 w-36 shrink-0"
          role="img"
          aria-label="Donut chart of people helped by program area"
        >
          <circle
            cx="78"
            cy="78"
            r={radius}
            fill="none"
            stroke="#EDF2F7"
            strokeWidth="20"
          />
          {total > 0 &&
            items.map((item) => {
              const frac = item.value / total;
              const segLen = frac * circumference;
              const dashArray = `${segLen} ${circumference - segLen}`;
              const dashOffset = -offset;
              offset += segLen;
              return (
                <circle
                  key={item.label}
                  cx="78"
                  cy="78"
                  r={radius}
                  fill="none"
                  stroke={item.color}
                  strokeWidth="20"
                  strokeDasharray={dashArray}
                  strokeDashoffset={dashOffset}
                  transform="rotate(-90 78 78)"
                />
              );
            })}
          <text
            x="78"
            y="74"
            textAnchor="middle"
            fontSize="22"
            fontWeight="700"
            fill="#111820"
            className="tabular-nums"
          >
            {total.toLocaleString()}
          </text>
          <text x="78" y="92" textAnchor="middle" fontSize="10.5" fill="#4E5D6C">
            total served
          </text>
        </svg>

        <ul className="w-full space-y-2.5 text-xs">
          {items.map((item) => {
            const pct = total > 0 ? Math.round((item.value / total) * 100) : 0;
            return (
              <li key={item.label} className="flex items-center justify-between gap-2">
                <span className="flex items-center gap-2 font-medium text-[#111820]">
                  <span
                    className="h-2.5 w-2.5 rounded-full shrink-0"
                    style={{ backgroundColor: item.color }}
                    aria-hidden="true"
                  />
                  <span>{item.label}</span>
                </span>
                <span className="font-semibold tabular-nums text-[#4E5D6C]">
                  {item.value.toLocaleString()} ({pct}%)
                </span>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}

export function TeamHoursChart({
  byTeam,
  totalHours,
  fieldAppHours
}: {
  byTeam: { label: string; hours: number; source: string }[];
  totalHours: number;
  fieldAppHours: number;
}) {
  const rows = byTeam.slice(0, 5);
  const maxHours = Math.max(...rows.map((r) => r.hours), 1);

  return (
    <div className="rounded-2xl border border-[#E2E8EE] bg-white p-4 sm:p-5 shadow-2xs space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-base font-bold text-[#111820]">Hours by Crew</h2>
          <p className="text-xs text-[#4E5D6C]">
            {totalHours.toLocaleString()} hrs total ·{" "}
            <strong className="text-[#175C3E]">{fieldAppHours} hrs</strong> from Field App
          </p>
        </div>
      </div>

      <div className="space-y-3">
        {rows.map((team) => {
          const pct = Math.max(6, Math.round((team.hours / maxHours) * 100));
          const isField = team.source === "Field PWA";
          return (
            <div key={team.label} className="space-y-1">
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="font-medium text-[#111820] truncate">{team.label}</span>
                <span className="shrink-0 font-semibold tabular-nums text-[#111820]">
                  {team.hours.toLocaleString()} hrs
                </span>
              </div>
              <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#EBF0F5]">
                <div
                  className={`h-2.5 rounded-full ${isField ? "bg-[#175C3E]" : "bg-[#0F4477]"}`}
                  style={{ width: `${pct}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
