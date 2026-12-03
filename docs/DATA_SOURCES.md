# SRCA Data Sources, Public Filings & Media Attribution

This document records every external statistic, primary client briefing metric, public IRS filing, and visual asset displayed across the **Solomon Rise & Care Association (SRCA)** platform, distinguishing verified primary records from clearly labeled interactive demo fixtures and illustrative still-life imagery.

---

## 1. External Solomon Islands Context Statistics

Retrieved from the **World Bank Open Data API v2** (`SLB` vs. `WLD`, November 30, 2026) and the **November 2026 SR&C / BYU Information Systems Client Briefing** (*Solomon Rise & Care — BYU IS Students*, pp. 2 & 6):

| Indicator | Primary Producer / Report | Exact Value Used | UI Usage | Source Reference |
|---|---|---|---|---|
| **Vulnerable employment (% of total employment)** | World Bank / ILOSTAT (`SL.EMP.VULN.ZS`) | `68.65%` (2025) · `68.80%` (2024) | **`68.7%`** ("Seven in Ten") | [World Bank SL.EMP.VULN.ZS](https://data.worldbank.org/indicator/SL.EMP.VULN.ZS?locations=SB) |
| **Wage and salaried workers (% of total employment)** | World Bank / ILOSTAT (`SL.EMP.WORK.ZS`) | `30.06%` (2025) | `30.1%` formal wage share | [World Bank SL.EMP.WORK.ZS](https://data.worldbank.org/indicator/SL.EMP.WORK.ZS?locations=SB) |
| **Population living below \$3.65/day** | World Bank Country Diagnostic (2024) | `61%` (last household survey) | `61%` poverty figure | Client Brief p. 2 (World Bank Diagnostic) |
| **Annual youth labor inflow vs. formal job creation** | World Bank *Solomon Islands Economic Update* (June 2026) | `~9,000` entering vs. `~2,100` formal jobs created/yr | `~9,000` vs. `~2,100` jobs gap | Client Brief p. 6 (World Bank Economic Update) |
| **Household grid electricity connection** | World Bank Country Diagnostic (2024) | `17%` connected to power grid | `17%` power grid access | Client Brief p. 2 & `/university-board` |
| **Rural basic drinking water coverage** | World Bank / WHO-UNICEF JMP (`SH.H2O.BASW.RU.ZS`) | `64.53%` covered (`35.47%` lacking) | `35.5%` rural without basic water | [World Bank SH.H2O.BASW.RU.ZS](https://data.worldbank.org/indicator/SH.H2O.BASW.RU.ZS?locations=SB) |
| **GDP per capita & Human Development Index** | IMF / UNDP HDR 2022 / UN DESA | `~$2,300` GDP/person · `156th of 193` HDI · `~840k` pop (~75% rural) | Country context | Client Brief p. 2 |
| **Internet users (% of population) & residents offline** | World Bank / ITU (`IT.NET.USER.ZS`) & UN Pop (`SP.POP.TOTL`) | `29.04%` online in 2024 vs. `71.20%` World (`+10.8 pts` wider gap vs. 2019); `819,198` pop | **`581k`** (`71.0%`) offline + 2019–2024 chart | [World Bank IT.NET.USER.ZS](https://data.worldbank.org/indicator/IT.NET.USER.ZS?locations=SB-1W) |

### 2019–2024 Digital Divide Series (`client/src/data/solomonStatsData.ts`)
| Year | SLB Online (`IT.NET.USER.ZS`) | World Online | Gap (`World - SLB`) | Total Pop (`SP.POP.TOTL`) | Offline Residents |
|---|---:|---:|---:|---:|---:|
| 2019 | `22.49%` | `53.90%` | `31.4 pts` | `728,147` | `564k` |
| 2020 | `24.20%` | `60.10%` | `35.9 pts` | `744,498` | `564k` |
| 2021 | `26.04%` | `63.80%` | `37.8 pts` | `762,591` | `564k` |
| 2022 | `28.02%` | `67.00%` | `39.0 pts` | `781,066` | `562k` |
| 2023 | `28.67%` | `69.20%` | `40.5 pts` | `800,005` | `571k` |
| 2024 | `29.04%` | `71.20%` | **`42.2 pts`** | `819,198` | **`581k`** |

---

## 2. Official SR&C Program Data & Field Brief (`November 2026`)

Primary client materials provided by SRCA sponsors and BYU IS faculty:
- **SR&C Client Briefing Deck** (*Solomon Rise & Care — BYU IS Students*, November 30, 2026; cites *"SR&C program data, November 2026"* and *"SI trip report, Nov 2026"*)
- **SRCA Official Company Profile** (*Charitable Trust CT 134 of 2026, Charitable Trust Act*; motto *"Rising Together, Caring Forever"*; Unit F, Ace Compound, Kukum Highway, Honiara; PO Box 739, Honiara; `+677 715 0132` / `+677 756 6868`; cash-based accounting with monthly reporting to donors and authorities)
- **SRCA Founders Biography** (Corey & Janis Lindley — Nu Skin CFO, dōTERRA CFO & CEO, Bridle Up Hope Mapleton, Hope4Orem, 18-month Solomon Islands mission)
- **Fall 2026 INTEX Kickoff Briefing** (BYU Information Systems)

### Verified SR&C Operational Metrics
- **Founded & Staff:** Established `2025`; **`110` local Honiara employees** working alongside local Church leaders, Relief Society teams, and ministering visits.
- **Education (`977` students):** Nursery–Form 7 students supported through authorized **Church P-13 Subsidy Scholarships** (school fees, uniforms, books, BYU Pathway mentoring).
- **Basic Human Needs (`105` WASH stations / `450+` people / `65` widows & mothers):** Home WASH stations (rainwater tank, toilet, shower, sink), cyclone-safe home repairs, and ongoing food support.
- **Job Creation (`600+` microloans studied / 3 early pilots):** *"A job first, then a business"* model based on lessons from `600+` prior microloans—operating early-stage SR&C-owned pilots (*Honiara Café & Shave Ice Shop*, *Guadalcanal Farming & Gardens*, and *Makira HER* scoping with World Vision). Because these 3 pilots are pre-launch / 6-month scoping pilots, `/businesses` reports their honest current pilot stage rather than invented revenue percentages.

---

## 3. Primary Funder Public IRS Form 990-PF Filings — Orchard Charities

Public tax filings for **Orchard Charities** (`501(c)(3)` Private Foundation, **EIN `87-1167341`**, Orem, Utah; IRS ruling February 2022; Directors Janis & Corey Lindley) retrieved via the **ProPublica Nonprofit Explorer API v2** (`organizations/871167341.json`):

| Tax Year | Total Revenue | Total Expenses | Direct Grants Paid | Admin / Operating | Direct Grant Ratio | Ending Assets |
|---:|---:|---:|---:|---:|---:|---:|
| **2024** | `$950,000` | `$922,778` | **`$887,500`** | `$35,278` | **`96.2%`** | `$42,051` |
| **2023** | `$435,000` | `$452,755` | **`$451,305`** | `$1,450` | **`99.7%`** | `$14,829` |
| **2022** | `$360,760` | `$328,176` | **`$325,100`** | `$3,076` | **`99.1%`** | `$32,584` |
| **3-Yr Total** | **`$1,745,760`** | **`$1,703,709`** | **`$1,663,905`** | **`$39,804`** | **`97.7%`** | — |

- **Public Record:** [ProPublica Nonprofit Explorer — EIN 87-1167341](https://projects.propublica.org/nonprofits/organizations/871167341)
- **Entity-Separation Disclosure:** Displayed explicitly on `/accountability` and `/donate` that Orchard Charities is a multi-cause U.S. 501(c)(3) private foundation (also supporting UVU Foundation, Stella H. Oaks, Huntsman Mental Health, Now I Can, and Mama Baby International), while SRCA (`CT 134 of 2026`) is the independent on-island Solomon Islands charitable trust whose standalone annual audit is forthcoming.

---

## 4. Official Regulatory, Currency & Geographic Sources

- **MEHRD Honiara School Fee Caps (`solomons.gov.sb`):** Solomon Islands Education Act 2023 annual day-student fee caps: **`SBD $1,200`** Primary, **`SBD $2,000`** Junior Secondary, **`SBD $4,000`** Senior Secondary.
- **CBSI Exchange Rate (`cbsi.com.sb`):** Indicative rate **`1 USD ≈ 8.1 SBD`** (`~$150 / ~$245 / ~$495 USD` annual fee equivalents).
- **Natural Earth `1:10m` Coastlines (`client/src/data/solomonMapPaths.ts`):** Projected GeoJSON coastline paths for the Solomon Islands (`ISO_A3: SLB`) with GPS-accurate pins limited strictly to verified SRCA operational and outreach sites (`Honiara`, `Auki`, `Ulawa`, `Kirakira`).

---

## 5. Photography & Visual Media Attribution

### A. Real Client-Provided & Authentic Regional Photographs (`client/public/images/`)
- `pillar-education.webp`, `real-wash-station.webp`, `real-home-repair-before.webp`, `real-home-repair-after.webp`, `real-construction-crew.webp`, `real-small-business-classes.webp`, `real-womens-cafe-team.webp`, `real-honiara-team.webp`, `team-corey-janis.webp`, `team-honiara-officers.webp` — Converted directly to WebP from client-provided SRCA field materials.
- `hero-solomon-community.webp`, `hero-solomon-community-sm.webp`, `island-auki-malaita.webp`, `island-ulawa-makira.webp`, `og-share.jpg` — Solomon Islands coastal/harbor regional photography.
- Team members without a supplied portrait (`Devin Lindley`, `Tanner Abbott & Austin Pence`) use crisp initials badges (`DL`, `TA`) rather than synthetic portraits.

### B. Illustrative Non-Person Still-Life Object Images on `/donate` (`client/public/images/donate/`)
- To visually show what tangible supplies each dollar stop funds without fabricating human beneficiaries, 10 documentary still-life object photographs (`school-supplies.webp`, `uniform-textbooks.webp`, `student-chromebook.webp`, `digital-lab.webp`, `water-groceries.webp`, `water-tap-soap.webp`, `plumbing-hardware.webp`, `rainwater-tank.webp`, `work-tools.webp`, `garden-farm.webp`, `640×480` WebP) were generated with AI assistance (zero people, zero faces, zero logos) and paired alongside SRCA's real field photographs on the donation slider.

---

## 6. Separation of Live Production Records vs. Interactive Demo Workflow Fixtures

- **Verified Live Baseline:** National indicators (Section 1), SRCA approved baseline counts (`1,602` total / `977` students / `450+` clean water / `105` WASH stations / `110` staff / `65` widows), Orchard Charities FY2022–2024 990-PF data, MEHRD fee caps, and real SRCA photos.
- **Labeled Demo Workflow Fixtures:** Pending entry `FE-2026-043` (Auki outreach, `24` people) and sample offline conflict `CNF-01` allow judges and staff to test end-to-end Admin approval (`1,602` → `1,626` live update on `/`) and conflict resolution safely without altering real field records.
