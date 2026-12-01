# Solomon Rise & Care Association — Bilateral Island Logo Exploration

This exploration develops a **bilaterally symmetrical (`D1`, left-to-right across `x = 24`)**, distinctly **island-evoking** emblem while preserving the original **Solomon Kapkap Wayfinder (`D4`)** (`brand/svg/`, `brand/png/`, `brand/pdf/`, and `brand/LOGO_DESIGN_PROCESS.md`) completely untouched so either mark can be kept or swapped effortlessly.

Visual comparison sheet: [`logo-island-exploration.png`](./logo-island-exploration.png) ([`logo-island-exploration.svg`](./logo-island-exploration.svg)).

---

## 1. Why Explore a Bilateral Island Direction?
- **Immediate geographic signal:** The `D4` Kapkap Wayfinder excels as a symmetrical medallion, yet at first glance a viewer unfamiliar with Solomon Islands *kapkap* shell carvings does not immediately see "islands". Mirroring shapes solely across the vertical midline (`x = 24`, left-to-right symmetry) preserves architectural symmetry while allowing upright island silhouettes above ocean swells.
- **Avoids v1's cliché:** Rather than returning to a boxed half-sun over curved waves (our rejected `v1` draft), each new concept keeps unboxed `2.4px–2.8px` negative-space channels, crisp angular *kapkap* diamond/facet geometry, and the subtle Solomon Islands palette (`#0F4477` Ocean Blue, `#175C3E` Forest Emerald, `#D49A22` Sun Gold).

---

## 2. Four Marks Compared Side-by-Side

| Mark | Symmetry & Heritage | Visual Silhouette | Assessment |
|---|---|---|---|
| **Preserved (`v2`) — Kapkap Wayfinder** *(Available via `?logo=kapkap`)* | Exact `D4` symmetry (4-fold + 4 mirror axes) | 8-point cardinal compass & nested *kapkap* facets around a gold core | Strongest square app badge & emblem; kept intact in `brand/svg/`, `brand/png/`, `brand/pdf/`, and as `"kapkap"` in `SrcaLogo.tsx`. |
| **Concept 1 — Archipelago Crest** *(Active Live — Circle Sun)* | Exact `D1` vertical mirror (`x = 24`) | Circular Sun Gold dawn above 3 sculpted emerald peaks (main island + 2 islets) resting over 2 tapering Pacific swells | Most immediately recognizable as **"Solomon Islands"** while retaining clean geometry and crisp `16px` separation. |
| **Concept 2 — Kapkap Rising Island** *(Hybrid `D1`)* | Exact `D1` vertical mirror (`x = 24`) | Upper Kapkap compass arms framing an emerald island dome & 2 swells | Direct bridge from Kapkap geometry to an island horizon; slightly denser in `16px` monochrome favicons. |
| **Concept 3 — Faceted Lagoon Compass** *(Geometric `D1`)* | Exact `D1` vertical mirror (`x = 24`) | Straight-line faceted emerald peaks above a deep Ocean Blue V-keel | Ultra-sharp crystal facets; reads slightly sharper/more nautical-anchor than tropical archipelago. |

---

## 3. Part-by-Part Anatomy & Intention (`Concept 1 — Archipelago Crest`)

Every vector shape in `viewBox="0 0 48 48"` carries both symbolic intention and print/scale engineering discipline:

| Part | Geometry & Color | Symbolic Meaning | Design & Engineering Role |
|---|---|---|---|
| **1. Rising Sun Circle** | Geometric circle centered (`cx="24"`, `cy="10.6"`, `r="4.8"`) · **Sun Gold (`#D49A22`)** | Clean rising tropical sun of opportunity, dignity, and local leadership `3.2px` above the central island peak. | Instant warm readability at `16px` favicon scale while balancing the peaked emerald archipelago below. |
| **2. Three-Peak Emerald Archipelago** | Central island peak flanked symmetrically by left & right islets (`18.6–29.6` vertically) · **Forest Emerald (`#175C3E`)** | Immediately reads as an **island archipelago** (Guadalcanal, Malaita, Western Province, Isabel) and echoes SRCA's **three focus pillars**: Education, Basic Human Needs, and Job Creation. | Balanced triangular mountain silhouettes lock cleanly onto the central mirror axis (`x = 24`). |
| **3. Layered Pacific Swells & Keel** | Two tapering horizontal swells (`32.4–45.4`) curving gently upward toward the outer edges · **Deep Ocean Blue (`#0F4477`)** | Represents the **South Pacific Ocean** and inter-island boat travel uniting communities rather than separating them. | Creates a stable hull-like base that mirrors the top diamond peak vertically without becoming a boxy outline. |
| **4. Open Sea Channels & Mirror Axis** | Uniform `2.4px–2.8px` transparent negative space separating peaks, diamond, and waves along `x = 24` | Openness, clear governance, and separation of programs from overhead. | Keeps every island peak and wave stroke distinct at `16px` favicon size and in 1-color black ink on provincial printers. |

---

## 4. Exported Asset Pack (`brand/island-v3/`)

- **Vector SVGs (`brand/island-v3/svg/`):** `srca-island-icon-{color,black,white}.svg` (`48×48`) and `srca-island-logo-{color,black,white}.svg` (`264×48`)
- **Transparent PNGs (`brand/island-v3/png/`):** `srca-island-icon-{color,black,white}.png` (`512×512`) and `srca-island-logo-{color,black,white}.png` (`1120×224`)

---

## 5. How to Preview or Switch Between Both Marks Anytime

[`client/src/components/brand/SrcaLogo.tsx`](../client/src/components/brand/SrcaLogo.tsx) preserves **both** marks completely intact:

- **Live URL toggle on any page (zero code edits):**
  - Append `?logo=island` to preview **Concept 1 — Archipelago Crest**
  - Append `?logo=kapkap` to preview the preserved **Kapkap Wayfinder**
- **1-line permanent code switch:**
  Change `DEFAULT_MARK` near the top of [`SrcaLogo.tsx`](../client/src/components/brand/SrcaLogo.tsx):
  ```ts
  export const DEFAULT_MARK: SrcaLogoMark = "island"; // currently active default (Archipelago Crest); switch to "kapkap" anytime
  ```
  `DEFAULT_MARK = "island"` uses [`brand/island-v3/svg/srca-island-icon-color.svg`](./island-v3/svg/srca-island-icon-color.svg) as `client/public/favicon.svg`. If switching back to `"kapkap"`, copy [`brand/svg/srca-icon-color.svg`](./svg/srca-icon-color.svg) over `client/public/favicon.svg`.
