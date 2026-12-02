import { PillarId } from "./mockSrcaData";

export type DonateFocusId = "mix" | "education" | "basic-human-needs" | "job-creation";

export interface DonateStep {
  amountUsd: number;
  shortLabel: string;
  impactTitle: string;
  impactDetail: string;
}

export interface DonateTrack {
  id: DonateFocusId;
  label: string;
  tagline: string;
  pillars: PillarId[];
  image: string;
  imageAlt: string;
  steps: DonateStep[];
}

export const DONATE_TRACKS: DonateTrack[] = [
  {
    id: "mix",
    label: "Where Needed Most",
    tagline: "A balanced mix across clean water, schools, family relief, and local jobs.",
    pillars: ["education", "basic-human-needs", "job-creation"],
    image: "/images/hero-solomon-community-sm.webp",
    imageAlt: "Solomon Islands families and local SRCA staff gathered outdoors in Honiara",
    steps: [
      {
        amountUsd: 5,
        shortLabel: "$5",
        impactTitle: "School exercise books & pencils for 1 student",
        impactDetail:
          "Covers classroom notebooks, pens, and basic learning stationery for one Solomon Islands child."
      },
      {
        amountUsd: 50,
        shortLabel: "$50",
        impactTitle: "Clean drinking water & staple groceries for a family for 1 month",
        impactDetail:
          "Helps supply safe water treatment and basic food support for a widow-led or rural household."
      },
      {
        amountUsd: 100,
        shortLabel: "$100",
        impactTitle: "1 student Chromebook or digital literacy seat",
        impactDetail:
          "Contributes toward a refurbished classroom laptop and basic computer training in Honiara."
      },
      {
        amountUsd: 250,
        shortLabel: "$250",
        impactTitle: "1 full year of Junior Secondary school tuition",
        impactDetail:
          "Covers the official Honiara MEHRD Junior Secondary day-student fee cap (~SBD $2,000/yr)."
      },
      {
        amountUsd: 500,
        shortLabel: "$500",
        impactTitle: "1 full year of Senior Secondary fees plus uniforms",
        impactDetail:
          "Covers the MEHRD Senior Secondary day fee cap (~SBD $4,000/yr) and required school books."
      },
      {
        amountUsd: 1000,
        shortLabel: "$1k",
        impactTitle: "1 complete Home WASH Station for a family cluster",
        impactDetail:
          "Funds rainwater collection, filtration, and concrete wash-basin materials built by local crews."
      },
      {
        amountUsd: 2500,
        shortLabel: "$2.5k",
        impactTitle: "Cyclone-safe home repair & local crew wages",
        impactDetail:
          "Rebuilds storm-damaged roofing, framing, and safe flooring while paying local tradespeople."
      },
      {
        amountUsd: 5000,
        shortLabel: "$5k",
        impactTitle: "Full classroom scholarship cohort & business seed support",
        impactDetail:
          "Supports multiple students through P-13 scholarships alongside local job-creation capital."
      }
    ]
  },
  {
    id: "education",
    label: "Education",
    tagline: "Keep 977 students in school with fees, uniforms, books, and digital skills.",
    pillars: ["education"],
    image: "/images/pillar-education.webp",
    imageAlt: "Solomon Islands students in school uniform with teachers and SRCA coordinators",
    steps: [
      {
        amountUsd: 5,
        shortLabel: "$5",
        impactTitle: "Notebooks & stationery for 1 student",
        impactDetail:
          "Equips one student with ruled exercise books, pencils, and exam supplies for the term."
      },
      {
        amountUsd: 50,
        shortLabel: "$50",
        impactTitle: "School uniform & textbooks for 1 child",
        impactDetail:
          "Provides a complete required uniform set and core reading materials for a P-13 scholar."
      },
      {
        amountUsd: 100,
        shortLabel: "$100",
        impactTitle: "1 student Chromebook for hands-on computer classes",
        impactDetail:
          "Equips a Honiara student with a durable learning device for typing, coding, and BYU Pathway prep."
      },
      {
        amountUsd: 250,
        shortLabel: "$250",
        impactTitle: "1 year of Junior Secondary tuition (Forms 1–3)",
        impactDetail:
          "Meets the MEHRD urban day-school cap (~SBD $2,000/yr) so a teen stays in class."
      },
      {
        amountUsd: 500,
        shortLabel: "$500",
        impactTitle: "1 year of Senior Secondary tuition (Forms 4–7)",
        impactDetail:
          "Covers the MEHRD Senior Secondary cap (~SBD $4,000/yr) plus required exam registration."
      },
      {
        amountUsd: 1000,
        shortLabel: "$1k",
        impactTitle: "Full primary scholarships for 6 children for 1 year",
        impactDetail:
          "Covers annual primary tuition (~SBD $1,200/student) and books for six elementary students."
      },
      {
        amountUsd: 2500,
        shortLabel: "$2.5k",
        impactTitle: "25 student Chromebooks or a complete digital lab set",
        impactDetail:
          "Expands practical computing access for youth and BYU Pathway learners in Honiara."
      },
      {
        amountUsd: 5000,
        shortLabel: "$5k",
        impactTitle: "10 Senior Secondary scholarships for a full academic year",
        impactDetail:
          "Funds tuition, uniforms, and mentoring for ten high school students preparing for college or trades."
      }
    ]
  },
  {
    id: "basic-human-needs",
    label: "Clean Water & Homes",
    tagline: "Home WASH stations, storm-resilient home repairs, and widow food support.",
    pillars: ["basic-human-needs"],
    image: "/images/real-wash-station.webp",
    imageAlt: "Solomon Islander women next to a newly installed Home WASH Station rainwater tank",
    steps: [
      {
        amountUsd: 5,
        shortLabel: "$5",
        impactTitle: "Safe water purification & soap kit for 1 household",
        impactDetail:
          "Supplies hygiene soap and household water treatment tablets for immediate daily protection."
      },
      {
        amountUsd: 50,
        shortLabel: "$50",
        impactTitle: "Clean water & staple food pack for a family for 1 month",
        impactDetail:
          "Supports safe drinking water maintenance and rice, greens, and protein for a widow-led family."
      },
      {
        amountUsd: 100,
        shortLabel: "$100",
        impactTitle: "Clean water piping & tap hardware for 1 WASH stand",
        impactDetail:
          "Purchases durable PVC fittings, brass taps, and concrete basin supplies for a family home."
      },
      {
        amountUsd: 250,
        shortLabel: "$250",
        impactTitle: "Emergency storm relief & food for 5 widow households",
        impactDetail:
          "Delivers tarps, bedding, and nutritious pantry staples to vulnerable mothers and elders."
      },
      {
        amountUsd: 500,
        shortLabel: "$500",
        impactTitle: "Rainwater storage tank & guttering for a family home",
        impactDetail:
          "Installs rooftop catchment gutters and storage capacity to keep drinking water safe year-round."
      },
      {
        amountUsd: 1000,
        shortLabel: "$1k",
        impactTitle: "1 complete Home WASH Station serving 4–6 neighbors",
        impactDetail:
          "Funds tank, concrete pad, greywater drainage, and local construction labor from start to finish."
      },
      {
        amountUsd: 2500,
        shortLabel: "$2.5k",
        impactTitle: "Cyclone-safe roof & wall rebuild for 1 vulnerable home",
        impactDetail:
          "Reinforces timber framing, corrugated iron roofing, and lockable doors before storm season."
      },
      {
        amountUsd: 5000,
        shortLabel: "$5k",
        impactTitle: "5 neighborhood Home WASH Stations across Honiara or outer islands",
        impactDetail:
          "Brings daily clean running water and sanitation access to 20+ residents in underserved settlements."
      }
    ]
  },
  {
    id: "job-creation",
    label: "Local Jobs & Businesses",
    tagline: "Real steady employment first, plus locally run SRCA pilot enterprises.",
    pillars: ["job-creation"],
    image: "/images/real-womens-cafe-team.webp",
    imageAlt: "SR&C women's enterprise team planning the Honiara Café & Shave Ice pilot",
    steps: [
      {
        amountUsd: 5,
        shortLabel: "$5",
        impactTitle: "Hands-on job-readiness workbook for 1 youth trainee",
        impactDetail:
          "Covers budgeting, customer service, and small-business bookkeeping sheets in local training."
      },
      {
        amountUsd: 50,
        shortLabel: "$50",
        impactTitle: "1 week of paid apprenticeship wages for 1 local worker",
        impactDetail:
          "Helps fund steady local paychecks while trainees learn reliable schedules and craft skills."
      },
      {
        amountUsd: 100,
        shortLabel: "$100",
        impactTitle: "Work boots, tools & safety gear for 1 construction crew member",
        impactDetail:
          "Equips a Honiara tradesperson with personal protective gear and basic hand tools."
      },
      {
        amountUsd: 250,
        shortLabel: "$250",
        impactTitle: "Seedlings, compost & drip irrigation for 1 farming plot",
        impactDetail:
          "Stocks the Guadalcanal Farming & Gardens pilot with productive crops and market packaging."
      },
      {
        amountUsd: 500,
        shortLabel: "$500",
        impactTitle: "1 month of full-time local crew wages & supervision",
        impactDetail:
          "Supports steady salaried employment for a skilled Solomon Islander building community projects."
      },
      {
        amountUsd: 1000,
        shortLabel: "$1k",
        impactTitle: "Kitchen & point-of-sale equipment for the Honiara Café pilot",
        impactDetail:
          "Helps expand daily revenue and women-led shift hours at SRCA's Café & Shave Ice Shop."
      },
      {
        amountUsd: 2500,
        shortLabel: "$2.5k",
        impactTitle: "Working capital for Makira HER women's enterprise group",
        impactDetail:
          "Funds inventory, transport, and cooperative bookkeeping training for rural women producers."
      },
      {
        amountUsd: 5000,
        shortLabel: "$5k",
        impactTitle: "Launch capital for a new locally staffed micro-enterprise",
        impactDetail:
          "Covers startup equipment, initial payroll runway, and mentorship toward self-sufficiency."
      }
    ]
  }
];

export const NON_LIQUID_ASSET_TYPES = [
  "Major Cash or Wire ($5,000+)",
  "Fine Art & Paintings",
  "Gold, Silver & Precious Metals",
  "Stocks, Bonds & Donor-Advised Funds",
  "Real Estate, Equipment & Other Assets"
] as const;

export function amountToGivingRange(amountUsd: number): string {
  if (amountUsd < 1000) return "Under $1,000";
  if (amountUsd <= 5000) return "$1,000 - $5,000";
  if (amountUsd <= 25000) return "$5,000 - $25,000";
  if (amountUsd <= 100000) return "$25,000 - $100,000";
  return "$100,000+";
}
