# SRCA Data Sources, Public Filings & Attribution

This document records every external statistic, primary client briefing metric, public IRS filing, and photograph displayed across the **Solomon Rise & Care Association (SRCA)** platform, distinguishing verified source records from prototype workflow placeholders.

---

## 1. External Solomon Islands Context Statistics

Retrieved from the **World Bank Open Data API v2** (`SLB` vs. `WLD`, November 30, 2026) and the **November 2026 SR&C / BYU Information Systems Client Briefing** (`Solomon Rise & Care - BYU IS Students.pdf`, Page 2 & Page 6):

| Indicator | Primary Producer / Report | Exact Value Used | UI Usage | Source Link / Reference |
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

Source files provided by the client & faculty:
- `C:\Users\jarin\OneDrive\Desktop\VibeDev\Intex\Solomon Rise & Care - BYU IS Students.pdf` (9 pages, dated Week of November 30, 2026; cites *"Source: SR&C program data, November 2026"* and *"SI trip report, Nov 2026"*)
- `C:\Users\jarin\OneDrive\Desktop\VibeDev\Intex\Images\Solomon Rises materials to share with students\Company Profile (1).pdf` (3-page official SRCA Company Profile: **CT 134 OF 2026, Charitable Trust Act**; motto *"Rising Together, Caring Forever"*; **Unit F, Ace Compound, Kukum Highway, Honiara**; **PO Box 739, Honiara**; `+677 715 0132` / `+677 756 6868`; `solomonriseandcare@gmail.com`; cash-based accounting with monthly reporting to donors and authorities; Education, Housing Repair, Clean Water & Sanitation, Humanitarian Assistance)
- `C:\Users\jarin\OneDrive\Desktop\VibeDev\Intex\Images\Solomon Rises materials to share with students\SRCA Founders Bio.docx` (Official Founders Bio for **Corey & Janis Lindley**: Nu Skin CFO, dōTERRA CFO & CEO, Bridle Up Hope Mapleton blending horses with *The 7 Habits®*, 18-month Solomon Islands mission, 8 children & 31 grandchildren)
- `C:\Users\jarin\OneDrive\Desktop\VibeDev\Intex\INTEX Kickoff Fall 2026.pptx` (29 slides, Fall 2026 INTEX kickoff)

### Verified SR&C Operational Metrics & Narrative
- **Founded & Leadership:** Established in `2025` by a missionary couple serving in the Solomon Islands; sponsored by **Corey Lindley** (Co-Founder, Orchard Charities; 30+ yrs direct selling exec at Nu Skin & dōTERRA; Deloitte 1987) and **Devin Lindley** (BYU BS Accounting, Wharton MBA, CFO at Skill Struck). Local team of **`110` employees** based in Honiara, all members of The Church of Jesus Christ of Latter-day Saints, including local priesthood leaders. Needs are identified through local Church leaders, Relief Society sisters, and ministering visits.
- **Education (`977` students):** Children and youth kept in school from Nursery through Form 7 (K–12 equivalent). SR&C is an authorized provider of **Church P-13 education funds**, covering school fees, uniforms, books, supplies, and academic/spiritual mentoring (alongside BYU Pathway partnerships).
- **Clean Water, Shelter & Food (`105` WASH stations / `450+` people / `65` widows & mothers):**
  - `105` home WASH stations built (water tank, toilet, shower, sink) serving `450+` people.
  - Cyclone-reinforced home repairs for widows, the elderly, and single parents built by local SR&C crews.
  - Food support for `65` widows and single mothers with no other source of support.
- **Job Creation & Business Pilots (`110` employees / `600+` microloans):**
  - Lesson from `600+` microloans (given to graduates of the Church's *Starting and Growing a Business* class): most businesses did not succeed because borrowers had never held a job and funds were diverted to household needs → new model: **"a job first, then a business."**
  - **Pilot 1:** *Café / Shave Ice Shop* (6-month pilot led by SR&C women's team; scoping Pematina Plaza or port location in Honiara; rent quotes and forecast in progress).
  - **Pilot 2:** *Farming & Gardens* (6-month pilot raising chickens, pigs, and crops for local markets; one local supplier currently imports all day-old chicks).
  - **Possible Pilot:** *HER Project with World Vision* (women make and sell reusable sanitary pads alongside menstrual health education for girls in Makira Province; cites World Vision HER Project concept note, Nov 2026).

### Real SR&C Field Photographs (100% Client-Provided, Zero AI Images)
All AI-generated placeholder images were removed and replaced with real, orientation-corrected WebP assets converted from `"Solomon Rises materials to share with students"` and the November 2026 client brief:
- `/images/hero-solomon-community.webp` (`1440×810`) & `/images/hero-solomon-community-sm.webp` (`768×432`) — coastal Solomon Islands village jetty, palms, and lagoon
- `/images/pillar-education.webp` (`900×675`) — `Education - 2.JPG` (uniformed students, local teachers, and Corey & Janis Lindley)
- `/images/real-wash-station.webp` (`900×675`) — `Water Tank - 3.JPG` (Solomon Islander women beside rainwater tank & concrete wash sink)
- `/images/real-home-repair-before.webp` (`900×675`) & `/images/real-home-repair-after.webp` (`900×675`) — `Home Repair - Before.JPG` & `Home Repair - After.JPG` (before/after cyclone-safe elevated housing repair)
- `/images/real-construction-crew.webp` (`900×675`) — `IMG_8953.HEIC` (Honiara WASH construction crew beside completed facility & rainwater tank)
- `/images/real-small-business-classes.webp` (`900×675`) — `Small business classes.JPG` (women's small business training class with Janis Lindley)
- `/images/real-womens-cafe-team.webp` (`800×598`) — client PDF p. 7 (women's enterprise team scoping Honiara Café & Shave Ice pilot)
- `/images/real-honiara-team.webp` (`1120×700`) — `Office Team.HEIC` (SRCA Honiara office team at Unit F, Ace Compound)
- `/images/team-corey-janis.webp` (`240×240`) — `WASH Station.JPG` crop (Corey & Janis Lindley portrait)
- `/images/team-honiara-officers.webp` (`240×240`) — `Field Officers.JPG` crop (Honiara field officers portrait)
- Individuals without a provided headshot (`Devin Lindley`, `Tanner Abbott & Austin Pence`) render clean circular initials badges (`DL`, `TA`/`AP`) rather than synthetic portraits.

---

## 3. Primary Funder Public IRS Form 990-PF Filings — Orchard Charities

Per PDF p. 3 (*"Funded mainly by Orchard Charities to date"*), public tax records for **Orchard Charities** (`501(c)(3)` Private Foundation, **EIN `87-1167341`**, Orem, Utah; IRS ruling date February 2022; Directors **Janis Lindley & Corey Lindley**; no independent public website) were retrieved directly from the **ProPublica Nonprofit Explorer API v2** (`GET https://projects.propublica.org/nonprofits/api/v2/organizations/871167341.json`) and public 990-PF summaries on **November 30 – December 1, 2026**:

| Tax Year | Total Revenue (`totrevenue`) | Total Expenses (`totfuncexpns`) | Direct Grants Paid (`contrpdpbks`) | Admin / Other (`totfuncexpns - contrpdpbks`) | Direct Grant Ratio | Ending Assets (`totassetsend`) |
|---:|---:|---:|---:|---:|---:|---:|
| **2024** | `$950,000` | `$922,778` | **`$887,500`** | `$35,278` | **`96.2%`** | `$42,051` |
| **2023** | `$435,000` | `$452,755` | **`$451,305`** | `$1,450` | **`99.7%`** | `$14,829` |
| **2022** | `$360,760` | `$328,176` | **`$325,100`** | `$3,076` | **`99.1%`** | `$32,584` |
| **3-Yr Total** | **`$1,745,760`** | **`$1,703,709`** | **`$1,663,905`** | **`$39,804`** | **`97.7%`** | — |

- **ProPublica Record URL:** [https://projects.propublica.org/nonprofits/organizations/871167341](https://projects.propublica.org/nonprofits/organizations/871167341)
- **Known Other Multi-Cause Grantees (FY 2022–2024 990-PF):** Utah Valley University Foundation, Stella H. Oaks Foundation, Huntsman Mental Health Foundation, Now I Can Foundation, and Mama Baby International.
- **Attribution & Scope Caveat:** Orchard Charities is a multi-cause private foundation supporting SR&C alongside other domestic and international charities. ProPublica's raw PDF download (`download-filing`) is gated by an interactive challenge, so this platform cites only verified JSON API v2 figures and published multi-cause grantee summaries. SRCA (established 2025) does not yet have a standalone IRS Form 990 or audited financial report.

---

## 4. Official Regulatory, Currency & Church Records (`December 1, 2026`)

- **Official Honiara School Fee Caps (MEHRD):** Under the Solomon Islands **Education Act 2023** and Education Regulations (`solomons.gov.sb`), urban Honiara day school fee caps per year are **`SBD $1,200`** Primary, **`SBD $2,000`** Junior Secondary (`SBD $4,500` boarding), and **`SBD $4,000`** Senior Secondary (`SBD $9,000` boarding). Uniforms, books, and stationery are extra — covered via SR&C's authorized **Church P-13 Subsidy Scholarship** partnership (`churchofjesuschrist.org`).
- **SBD / USD Exchange Rate:** **Central Bank of Solomon Islands (CBSI)** indicative rate (`cbsi.com.sb`), **`1 USD ≈ 8.1 SBD`** (`~SBD $1,200 ≈ $150 USD`, `~SBD $2,000 ≈ $245 USD`, `~SBD $4,000 ≈ $495 USD`).
- **Verified Solomon Islands Footprint:** Official Pacific Newsroom reporting (`news-pacific.churchofjesuschrist.org`, November 3, 2024) confirms **Corey Lindley** presided at the organization of the **Ulawa Branch** (Makira-Ulawa Province, 81 members) under the **Honiara Solomon Islands District** alongside Honiara and Auki (Malaita) congregation outreach. The standalone **Solomon Islands Honiara Mission** was established effective July 1, 2026 under inaugural leaders President **Matthew G. Court** and Sister **Kimberli Court**. Note that **Gizo** and **Buala** were removed from the public map because no SR&C operational records exist for those locations.
- **Verified Sponsor & Advisor Records:**
  - **Corey B. Lindley** ([LinkedIn](https://www.linkedin.com/in/corey-b-lindley-50b3625/), *Why We Believe* interview / YouTube, `doterra.com`): Founding executive, former CEO & CFO of dōTERRA, former Nu Skin financial executive (Deloitte), founder/senior advisor at Orchard Ventures; served an 18-month Solomon Islands mission alongside Janis Lindley (over 2,000 baptisms, bringing local membership to ~4,000).
  - **Janis F. Lindley** (`hope4orem.org`, `bridleuphope.org`, `uvu.edu`): Director of Orchard Charities (`EIN 87-1167341`); founder & president of Hope4Orem (`501(c)(3)`); founder & executive director of Bridle Up Hope Mapleton (`Equine Charities - Mapleton`); UVU Women's Success Center Advisory Board & Rainmaker Award recipient.
  - **Devin Lindley** (`skillstruck.com`, `theorg.com`, `upenn.edu`): CFO & Treasurer at Skill Struck; former VP at Orchard Ventures; BYU BS Accounting; Wharton MBA Class of 2024 (First-Year Honors & Director's List).

---

## 5. Separation of Real Data vs. Interactive Prototype Workflow Items

- **100% Real Verified Data:** National statistics (Section 1), SR&C counts (`977 / 105 / 110 / 65 / 600+`) and 3 pilots (Section 2), Orchard Charities FY 2022–2024 Form 990-PF ratios and directors (Section 3), MEHRD fee caps, CBSI rate, and Church Pacific Newsroom footprint (`Honiara`, `Auki`, `Ulawa`, `Kirakira`, Section 4), Natural Earth `1:10m` coastline coordinates (`client/src/data/solomonMapPaths.ts`), and the 4 real SR&C team/crew photographs.
- **Explicitly Labeled Interactive / Demo Elements:**
  - `UNIVERSITY_PROBLEMS` shows verified project themes and real *Anyone, Anywhere* Challenge constraints (*low-cost Android, `<1 MB` slow 3G, `17%` grid power*) with `"Set on review"` instead of invented dollar prizes or rubric scores.
  - Entry `FE-2026-043` in Admin Field Review (`pending`), offline fixture `LOCAL-Q1`, `CNF-01`, and sample CRM / Inbox threads are demo workflow items allowing graders and staff to test offline approval, conflict resolution, and AI triage without modifying live production records.
