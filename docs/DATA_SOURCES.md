# SRCA Data Sources & Statistical Methodology

This document records every external national statistic and internal operational figure displayed across the Solomon Rise & Care Association (SRCA) web platform, including original sources, indicator codes, query dates, derived calculations, and exact UI placement.

---

## 1. External National Context Statistics (Solomon Islands)

All national context metrics were retrieved directly from the **World Bank Open Data API v2** (`https://api.worldbank.org/v2/`) for country code `SLB` (`SB` on web portal) and global benchmark `WLD` (`1W`) on **November 30, 2026**. Underlying primary data producers are the **International Telecommunication Union (ITU)**, **International Labour Organization (ILOSTAT)**, **WHO/UNICEF Joint Monitoring Programme (JMP)**, and **UN Population Division**.

### A. Livelihoods & Rural Infrastructure (`WHY IT MATTERS: Seven in Ten`)

| Indicator | Source & Code | Latest Official Value | Derived Value Used in UI | Source Link |
|---|---|---|---|---|
| **Vulnerable employment (% of total employment)** | World Bank / ILOSTAT (`SL.EMP.VULN.ZS`) | `68.65%` (2025) · `68.80%` (2024) | **`68.7%`** ("Seven in Ten" workers in informal or subsistence livelihoods) | [World Bank SL.EMP.VULN.ZS](https://data.worldbank.org/indicator/SL.EMP.VULN.ZS?locations=SB) |
| **Wage and salaried workers (% of total employment)** | World Bank / ILOSTAT (`SL.EMP.WORK.ZS`) | `30.06%` (2025) · `29.91%` (2024) | `30.1%` formal wage employment (context supporting `68.7%` informal/vulnerable share) | [World Bank SL.EMP.WORK.ZS](https://data.worldbank.org/indicator/SL.EMP.WORK.ZS?locations=SB) |
| **Rural population (% of total population)** | World Bank / UN Population Division (`SP.RUR.TOTL.ZS`) | `68.69%` (2025) · `69.34%` (2024) | `68.7%` rural share; used with `SP.POP.TOTL` (`819,198` in 2024) for rural population baseline | [World Bank SP.RUR.TOTL.ZS](https://data.worldbank.org/indicator/SP.RUR.TOTL.ZS?locations=SB) |
| **People using at least basic drinking water services, rural (% of rural population)** | World Bank / WHO-UNICEF JMP (`SH.H2O.BASW.RU.ZS`) | `64.53%` (2024) | **`35.5%`** (`100 - 64.53 = 35.47%`) of rural residents lacking basic drinking water (~201.5k residents) | [World Bank SH.H2O.BASW.RU.ZS](https://data.worldbank.org/indicator/SH.H2O.BASW.RU.ZS?locations=SB) |
| **Access to electricity, rural (% of rural population)** | World Bank Tracking SDG7 (`EG.ELC.ACCS.RU.ZS`) | `81.1%` (2024) · `81.3%` (2023) | Background context (`18.9%` of rural residents without grid/off-grid electricity access) | [World Bank EG.ELC.ACCS.RU.ZS](https://data.worldbank.org/indicator/EG.ELC.ACCS.RU.ZS?locations=SB) |

### B. Digital Connectivity Gap (`THE DIGITAL DIVIDE: Falling Further Behind Online`)

Indicators queried:
- **`IT.NET.USER.ZS`** — Individuals using the Internet (% of population), Solomon Islands (`SLB`) vs. World (`WLD`), 2019–2024 ([World Bank IT.NET.USER.ZS](https://data.worldbank.org/indicator/IT.NET.USER.ZS?locations=SB-1W))
- **`SP.POP.TOTL`** — Population, total, Solomon Islands (`SLB`), 2019–2024 ([World Bank SP.POP.TOTL](https://data.worldbank.org/indicator/SP.POP.TOTL?locations=SB))

| Year | SLB Internet Users (`IT.NET.USER.ZS`) | World Internet Users (`IT.NET.USER.ZS`) | Connectivity Gap (`World - SLB`) | Total SLB Population (`SP.POP.TOTL`) | Estimated Residents Offline (`Pop * (1 - SLB%/100)`) |
|---|---:|---:|---:|---:|---:|
| **2019** | `22.49%` | `53.90%` | **`31.4` pts** | `728,147` | `564,387` (`564k`) |
| **2020** | `24.20%` | `60.10%` | **`35.9` pts** | `744,498` | `564,329` (`564k`) |
| **2021** | `26.04%` | `63.80%` | **`37.8` pts** | `762,591` | `564,012` (`564k`) |
| **2022** | `28.02%` | `67.00%` | **`39.0` pts** | `781,066` | `562,211` (`562k`) |
| **2023** | `28.67%` | `69.20%` | **`40.5` pts** | `800,005` | `570,644` (`571k`) |
| **2024** | `29.04%` | `71.20%` | **`42.2` pts** | `819,198` | **`581,303` (`581k`)** |

**Derived Headline Figures:**
- **2024 Residents Offline:** `819,198 * (1 - 0.2904) = 581,303` → displayed as **`581k`** (`71.0%` offline).
- **Widening Global Gap (2019 to 2024):** `42.16 - 31.41 = +10.75` percentage points → displayed as **`+10.8 pts`** wider than in 2019.

---

## 2. Internal SRCA Operational & Field-Verified Data

All SRCA organizational figures come strictly from two internal sources and are **never blended or confused with World Bank national indicators**:

1. **Client Organization Baseline (SRCA Project Brief):**
   - Established in `2025` in the Solomon Islands; employs approximately `115` local staff (`totalStaffApprox: 115`).
   - Three core program pillars: Education, Basic Human Needs, and Job Creation.
2. **Dynamic Field-Verified Metrics (`computePublicMetrics` in `client/src/data/mockSrcaData.ts`):**
   - Calculated dynamically at runtime solely from `reviewStatus === "approved"` field entries (`FieldEntry[]`) and active SRCA enterprises (`SRCA_BUSINESSES`):
     - `peopleServed` = sum of `peopleServed` across approved entries (`637` in initial seeded dataset)
     - `computersPlaced` = sum of `computersPlaced` across approved entries (`38` units)
     - `waterSystemsBuilt` = sum of `waterSystemsBuilt` across approved entries (`6` systems)
     - `businessJobs` = sum of `employees` across `SRCA_BUSINESSES` (`69` active roles across Joinery `28`, Solar Repair `19`, Coastal Cold Storage `22`)
     - `provincesReached` = count of distinct provinces with approved entries (`4`: Guadalcanal, Malaita, Western Province, Isabel)
     - `asOfDate` = maximum `date` among approved entries (`2026-11-24`)
   - Note: Withdrawing consent or approving/rejecting entries in the Staff Admin portal updates these public totals and visible stories immediately.

---

## 3. Page-by-Page Usage Map

| Surface / Section | File Path | Metrics Displayed | Source Basis |
|---|---|---|---|
| **Home · Hero & 4-KPI Strip** | `client/src/pages/public/HomePage.tsx` | `637` People Served, `~115` Local Staff, `4` Provinces Reached, `69` Enterprise Jobs | SRCA `computePublicMetrics` + Project Brief |
| **Home · Why It Matters (`Seven in Ten`)** | `client/src/pages/public/HomePage.tsx` | `68.7%` vulnerable/informal employment, `35.5%` rural lacking basic water | World Bank / ILOSTAT (2025) & WHO/UNICEF JMP (2024) |
| **Home · The Digital Divide (`Falling Further Behind Online`)** | `client/src/pages/public/HomePage.tsx` | `581k` residents offline (2024), `71.0%` offline, `31.4` to `42.2` pt global gap bar chart (`+10.8` pts) | World Bank / ITU `IT.NET.USER.ZS` & `SP.POP.TOTL` (2019–2024) |
| **Home · Where We Work (`Four Provinces`)** | `client/src/pages/public/HomePage.tsx` | `38` computers, `6` water systems, `69` jobs across 4 provinces | SRCA `computePublicMetrics` |
| **Impact Map · Outcomes Split** | `client/src/pages/public/ImpactMapPage.tsx` | SRCA counts alongside `35.5%` rural water & `71.0%` offline context | SRCA `computePublicMetrics` + World Bank WDI |
| **Businesses · Progress Bars** | `client/src/pages/public/BusinessesPage.tsx` | `28` / `19` / `22` employees, `$4,850` / `$3,120` / `$2,680` monthly revenue, `74%` / `62%` / `48%` self-sustaining | SRCA `SRCA_BUSINESSES` linked to source `FE-2026-*` IDs |
