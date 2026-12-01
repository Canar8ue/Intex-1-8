export interface DigitalGapPoint {
  year: string;
  slbPct: number;
  worldPct: number;
  gapPts: number;
  offlineThousands: number;
}

/**
 * Verified World Bank / ITU (IT.NET.USER.ZS), ILOSTAT, WHO/UNICEF JMP,
 * UN DESA, and World Bank Country Diagnostic / Economic Update figures for
 * Solomon Islands (SLB). Documented in docs/DATA_SOURCES.md.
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
  ruralElectricityAccessPct: 81.1, // EG.ELC.ACCS.RU.ZS (2024 rural)
  offlinePct2024: 71.0, // 100 - 29.04% (2024)
  offlineCount2024Label: "581k", // 819,198 * 0.7096 = 581,303
  gapIncreasePts: "+10.8", // 42.16 - 31.41 pts from 2019 to 2024
  // Client brief & World Bank Country Diagnostic (2024) / Economic Update (June 2026)
  populationApproxLabel: "~840k",
  gdpPerCapitaUsd: 2300,
  hdiRank: "156th of 193",
  belowPovertyLinePct: 61, // % living below $3.65/day (last household survey)
  gridConnectedPct: 17, // % connected to national power grid
  annualYouthEnteringJobMarket: 9000,
  annualFormalJobsCreated: 2100,
  sourceCitation: "World Bank Country Diagnostic (2024), Economic Update (June 2026), ITU & ILOSTAT"
} as const;

/**
 * Official Solomon Rise & Care Association (SRCA) program operational figures
 * reported in the November 2026 BYU Information Systems client briefing.
 */
export const SRCA_PROGRAM_BASELINE = {
  childrenInSchool: 977,
  washStationsBuilt: 105,
  washPeopleServedMin: 450,
  localEmployees: 110,
  widowsAndMothersFed: 65,
  microloansIssuedMin: 600,
  foundedYear: 2025,
  asOfLabel: "November 2026",
  sourceCitation: "SR&C program data, November 2026"
} as const;

/**
 * Official Solomon Rise and Care Association Company Profile details
 * (CT 134 OF 2026, Charitable Trust Act, Honiara, Solomon Islands).
 */
export const SRCA_ORGANIZATION = {
  legalName: "Solomon Rise and Care Association",
  registration: "CT 134 OF 2026, Charitable Trust Act",
  motto: "Rising Together, Caring Forever",
  physicalAddress: "Unit F, Ace Compound, Kukum Highway, Honiara, Solomon Islands",
  postalAddress: "PO Box 739, Honiara, Solomon Islands",
  phones: ["+677 715 0132", "+677 756 6868"],
  officialEmail: "solomonriseandcare@gmail.com",
  accountingPolicy:
    "Cash-based accounting with monthly reports submitted to donors and authorities.",
  coreValues: [
    "Faith in Action",
    "Compassion",
    "Integrity",
    "Self-Reliance",
    "Family-Centred Support"
  ]
} as const;

export interface OrchardCharitiesFiling {
  taxYear: number;
  revenueUsd: number;
  totalExpensesUsd: number;
  grantsPaidUsd: number;
  adminOperatingUsd: number;
  endingAssetsUsd: number;
  directGrantPct: number;
}

/**
 * Public IRS Form 990-PF filings for Orchard Charities (501(c)(3) Private Foundation,
 * EIN 87-1167341, Orem, UT), SRCA's primary funding foundation to date, retrieved
 * via ProPublica Nonprofit Explorer API v2. Note: Orchard Charities is a multi-cause
 * foundation supporting SRCA alongside regional education/health charities.
 */
export const ORCHARD_CHARITIES_990PF = {
  ein: "87-1167341",
  name: "Orchard Charities",
  cityState: "Orem, Utah",
  rulingDate: "February 2022",
  directors: "Janis Lindley & Corey Lindley",
  hasPublicWebsite: false,
  sampleOtherGrantees: [
    "Utah Valley University Foundation",
    "Stella H. Oaks Foundation",
    "Huntsman Mental Health Foundation",
    "Now I Can Foundation",
    "Mama Baby International"
  ],
  propublicaUrl: "https://projects.propublica.org/nonprofits/organizations/871167341",
  filings: [
    {
      taxYear: 2024,
      revenueUsd: 950000,
      totalExpensesUsd: 922778,
      grantsPaidUsd: 887500,
      adminOperatingUsd: 35278,
      endingAssetsUsd: 42051,
      directGrantPct: 96.2
    },
    {
      taxYear: 2023,
      revenueUsd: 435000,
      totalExpensesUsd: 452755,
      grantsPaidUsd: 451305,
      adminOperatingUsd: 1450,
      endingAssetsUsd: 14829,
      directGrantPct: 99.7
    },
    {
      taxYear: 2022,
      revenueUsd: 360760,
      totalExpensesUsd: 328176,
      grantsPaidUsd: 325100,
      adminOperatingUsd: 3076,
      endingAssetsUsd: 32584,
      directGrantPct: 99.1
    }
  ] as OrchardCharitiesFiling[],
  threeYearSummary: {
    grantsPaidUsd: 1663905,
    totalExpensesUsd: 1703709,
    directGrantPct: 97.7
  }
} as const;

/**
 * Official Solomon Islands Ministry of Education and Human Resource Development (MEHRD)
 * urban school fee limits under the Education Act 2023 & Regulations (solomons.gov.sb),
 * converted at the Central Bank of Solomon Islands (CBSI) indicative rate (~8.1 SBD/USD).
 */
export const MEHRD_SCHOOL_FEE_CAPS = {
  exchangeRateNote: "1 USD ≈ 8.1 SBD (CBSI)",
  sourceLabel: "MEHRD Education Act 2023 & CBSI",
  caps: [
    {
      level: "Primary (Urban / Honiara)",
      sbdPerYear: 1200,
      approxUsdPerYear: 150,
      mode: "Day"
    },
    {
      level: "Junior Secondary (Urban / Honiara)",
      sbdPerYear: 2000,
      approxUsdPerYear: 245,
      mode: "Day (SBD $4,500 boarding)"
    },
    {
      level: "Senior Secondary (Urban / Honiara)",
      sbdPerYear: 4000,
      approxUsdPerYear: 495,
      mode: "Day (SBD $9,000 boarding)"
    }
  ],
  note: "Uniforms, books, and stationery are extra — covered via SR&C's authorized Church P-13 Subsidy Scholarship partnership."
} as const;
