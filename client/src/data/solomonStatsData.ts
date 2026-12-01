export interface DigitalGapPoint {
  year: string;
  slbPct: number;
  worldPct: number;
  gapPts: number;
  offlineThousands: number;
}

/**
 * Verified World Bank / ITU (IT.NET.USER.ZS) and UN Population Division (SP.POP.TOTL)
 * series for Solomon Islands (SLB) vs. World average (WLD), 2019-2024.
 * Documented in docs/DATA_SOURCES.md.
 */
export const DIGITAL_GAP_SERIES: DigitalGapPoint[] = [
  { year: "2019", slbPct: 22.49, worldPct: 53.9, gapPts: 31.4, offlineThousands: 564 },
  { year: "2020", slbPct: 24.2, worldPct: 60.1, gapPts: 35.9, offlineThousands: 564 },
  { year: "2021", slbPct: 26.04, worldPct: 63.8, gapPts: 37.8, offlineThousands: 564 },
  { year: "2022", slbPct: 28.02, worldPct: 67.0, gapPts: 39.0, offlineThousands: 562 },
  { year: "2023", slbPct: 28.67, worldPct: 69.2, gapPts: 40.5, offlineThousands: 571 },
  { year: "2024", slbPct: 29.04, worldPct: 71.2, gapPts: 42.2, offlineThousands: 581 }
];

export const NATIONAL_CONTEXT = {
  vulnerableEmploymentPct: 68.7, // SL.EMP.VULN.ZS (2025: 68.65%)
  wageEmploymentPct: 30.1, // SL.EMP.WORK.ZS (2025: 30.06%)
  ruralPopulationPct: 68.7, // SP.RUR.TOTL.ZS (2025: 68.69%)
  ruralWithoutBasicWaterPct: 35.5, // 100 - SH.H2O.BASW.RU.ZS (2024: 64.53% covered)
  ruralElectricityAccessPct: 81.1, // EG.ELC.ACCS.RU.ZS (2024)
  offlinePct2024: 71.0, // 100 - 29.04% (2024)
  offlineCount2024Label: "581k", // 819,198 * 0.7096 = 581,303
  gapIncreasePts: "+10.8", // 42.16 - 31.41 pts from 2019 to 2024
  sourceCitation: "World Bank WDI (ITU, ILOSTAT, WHO/UNICEF JMP), 2024-2025"
} as const;
