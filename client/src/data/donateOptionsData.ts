import { PillarId } from "./mockSrcaData";

export type DonateFocusId = "mix" | "education" | "basic-human-needs" | "job-creation";

export interface DonateStep {
  amountUsd: number;
  shortLabel: string;
  impactTitle: string;
  impactDetail: string;
  image: string;
  imageAlt: string;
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
        impactDetail: "Notebooks, pens, and classroom supplies for one child.",
        image: "/images/donate/school-supplies.webp",
        imageAlt: "Stack of ruled classroom notebooks, wooden pencils, and pens on a school desk"
      },
      {
        amountUsd: 50,
        shortLabel: "$50",
        impactTitle: "Clean drinking water & staple groceries for a family for 1 month",
        impactDetail: "Safe water treatment and staple food for a vulnerable household.",
        image: "/images/donate/water-groceries.webp",
        imageAlt: "Rice, fresh tropical greens, root vegetables, and clean drinking water on a wooden table"
      },
      {
        amountUsd: 100,
        shortLabel: "$100",
        impactTitle: "1 student Chromebook or digital literacy seat",
        impactDetail: "Classroom laptop and basic computer training in Honiara.",
        image: "/images/donate/student-chromebook.webp",
        imageAlt: "Student Chromebook laptop open beside a notebook on a wooden classroom desk"
      },
      {
        amountUsd: 250,
        shortLabel: "$250",
        impactTitle: "1 full year of Junior Secondary school tuition",
        impactDetail: "Covers the MEHRD Junior Secondary fee cap (~SBD $2,000/yr).",
        image: "/images/donate/uniform-textbooks.webp",
        imageAlt: "Folded school uniform shirt and stack of secondary school textbooks"
      },
      {
        amountUsd: 500,
        shortLabel: "$500",
        impactTitle: "1 full year of Senior Secondary fees plus uniforms",
        impactDetail: "Covers the MEHRD Senior Secondary cap (~SBD $4,000/yr) and books.",
        image: "/images/pillar-education.webp",
        imageAlt: "Solomon Islands students in school uniform with teachers and SRCA coordinators"
      },
      {
        amountUsd: 1000,
        shortLabel: "$1k",
        impactTitle: "1 complete Home WASH Station for a family cluster",
        impactDetail: "Rainwater tank, filtration, and wash basin built by local crews.",
        image: "/images/real-wash-station.webp",
        imageAlt: "Solomon Islander women beside a newly installed Home WASH Station rainwater tank"
      },
      {
        amountUsd: 2500,
        shortLabel: "$2.5k",
        impactTitle: "Cyclone-safe home repair & local crew wages",
        impactDetail: "Storm-safe roofing, framing, and local tradesperson wages.",
        image: "/images/real-home-repair-after.webp",
        imageAlt: "Completed elevated cyclone-safe blue home with covered porch and rainwater tank"
      },
      {
        amountUsd: 5000,
        shortLabel: "$5k",
        impactTitle: "Full classroom scholarship cohort & business seed support",
        impactDetail: "P-13 scholarships paired with local job-creation capital.",
        image: "/images/real-honiara-team.webp",
        imageAlt: "Solomon Rise and Care Association local Honiara operations team"
      }
    ]
  },
  {
    id: "education",
    label: "Education",
    tagline: "Fees, uniforms, books, and digital skills.",
    pillars: ["education"],
    image: "/images/pillar-education.webp",
    imageAlt: "Solomon Islands students in school uniform with teachers and SRCA coordinators",
    steps: [
      {
        amountUsd: 5,
        shortLabel: "$5",
        impactTitle: "Notebooks & stationery for 1 student",
        impactDetail: "Exercise books, pencils, and exam supplies for the term.",
        image: "/images/donate/school-supplies.webp",
        imageAlt: "Ruled exercise books, sharpened pencils, and pens on a wooden school desk"
      },
      {
        amountUsd: 50,
        shortLabel: "$50",
        impactTitle: "School uniform & textbooks for 1 child",
        impactDetail: "Required uniform set and core books for a P-13 scholar.",
        image: "/images/donate/uniform-textbooks.webp",
        imageAlt: "Neatly folded school uniform and stacked textbooks on a wooden bench"
      },
      {
        amountUsd: 100,
        shortLabel: "$100",
        impactTitle: "1 student Chromebook for hands-on computer classes",
        impactDetail: "Durable device for typing, coding, and BYU Pathway prep.",
        image: "/images/donate/student-chromebook.webp",
        imageAlt: "Student Chromebook laptop open on a classroom table beside a notebook"
      },
      {
        amountUsd: 250,
        shortLabel: "$250",
        impactTitle: "1 year of Junior Secondary tuition (Forms 1–3)",
        impactDetail: "Covers the MEHRD urban fee cap (~SBD $2,000/yr).",
        image: "/images/pillar-education.webp",
        imageAlt: "Solomon Islands uniformed students standing with local educators"
      },
      {
        amountUsd: 500,
        shortLabel: "$500",
        impactTitle: "1 year of Senior Secondary tuition (Forms 4–7)",
        impactDetail: "Covers the MEHRD Senior cap (~SBD $4,000/yr) and exams.",
        image: "/images/real-small-business-classes.webp",
        imageAlt: "Students and learners seated inside an SRCA classroom session in Honiara"
      },
      {
        amountUsd: 1000,
        shortLabel: "$1k",
        impactTitle: "Full primary scholarships for 6 children for 1 year",
        impactDetail: "Annual primary tuition (~SBD $1,200/student) and books.",
        image: "/images/hero-solomon-community-sm.webp",
        imageAlt: "Coastal Solomon Islands community supported by SRCA programs"
      },
      {
        amountUsd: 2500,
        shortLabel: "$2.5k",
        impactTitle: "25 student Chromebooks or a complete digital lab set",
        impactDetail: "Computing access for Honiara youth and BYU Pathway students.",
        image: "/images/donate/digital-lab.webp",
        imageAlt: "Row of student Chromebooks set up along a classroom table"
      },
      {
        amountUsd: 5000,
        shortLabel: "$5k",
        impactTitle: "10 Senior Secondary scholarships for a full academic year",
        impactDetail: "Tuition, uniforms, and mentoring for ten high school students.",
        image: "/images/real-honiara-team.webp",
        imageAlt: "SRCA Honiara education and field operations staff"
      }
    ]
  },
  {
    id: "basic-human-needs",
    label: "Clean Water & Homes",
    tagline: "Home WASH stations, storm repairs, and widow food support.",
    pillars: ["basic-human-needs"],
    image: "/images/real-wash-station.webp",
    imageAlt: "Solomon Islander women next to a newly installed Home WASH Station rainwater tank",
    steps: [
      {
        amountUsd: 5,
        shortLabel: "$5",
        impactTitle: "Safe water purification & soap kit for 1 household",
        impactDetail: "Hygiene soap and water treatment tablets for daily use.",
        image: "/images/donate/water-tap-soap.webp",
        imageAlt: "Clear water running from a brass tap over a concrete basin with soap bars"
      },
      {
        amountUsd: 50,
        shortLabel: "$50",
        impactTitle: "Clean water & staple food pack for a family for 1 month",
        impactDetail: "Safe drinking water and groceries for a widow-led family.",
        image: "/images/donate/water-groceries.webp",
        imageAlt: "Family food pack of rice, fresh vegetables, fruit, and clean drinking water"
      },
      {
        amountUsd: 100,
        shortLabel: "$100",
        impactTitle: "Clean water piping & tap hardware for 1 WASH stand",
        impactDetail: "PVC fittings, brass taps, and concrete basin supplies.",
        image: "/images/donate/plumbing-hardware.webp",
        imageAlt: "New PVC water pipes, elbow joints, and brass faucets for a WASH stand"
      },
      {
        amountUsd: 250,
        shortLabel: "$250",
        impactTitle: "Emergency storm relief & food for 5 widow households",
        impactDetail: "Tarps, bedding, and pantry staples for mothers and elders.",
        image: "/images/hero-solomon-community-sm.webp",
        imageAlt: "Coastal Solomon Islands village supported with storm relief and groceries"
      },
      {
        amountUsd: 500,
        shortLabel: "$500",
        impactTitle: "Rainwater storage tank & guttering for a family home",
        impactDetail: "Rooftop gutters and tank storage for year-round clean water.",
        image: "/images/donate/rainwater-tank.webp",
        imageAlt: "Large green polyethylene rainwater tank connected to roof guttering beside a timber home"
      },
      {
        amountUsd: 1000,
        shortLabel: "$1k",
        impactTitle: "1 complete Home WASH Station serving 4–6 neighbors",
        impactDetail: "Tank, concrete pad, drainage, and local construction labor.",
        image: "/images/real-wash-station.webp",
        imageAlt: "Completed SRCA Home WASH Station rainwater tank and concrete wash basin"
      },
      {
        amountUsd: 2500,
        shortLabel: "$2.5k",
        impactTitle: "Cyclone-safe roof & wall rebuild for 1 vulnerable home",
        impactDetail: "Timber framing, iron roofing, and lockable doors.",
        image: "/images/real-home-repair-after.webp",
        imageAlt: "Elevated cyclone-resilient home rebuilt by the SRCA Guadalcanal crew"
      },
      {
        amountUsd: 5000,
        shortLabel: "$5k",
        impactTitle: "5 neighborhood Home WASH Stations across Honiara or outer islands",
        impactDetail: "Clean running water and sanitation for 20+ residents.",
        image: "/images/island-auki-malaita.webp",
        imageAlt: "Auki harbor and coastal settlements in Malaita Province, Solomon Islands"
      }
    ]
  },
  {
    id: "job-creation",
    label: "Local Jobs & Businesses",
    tagline: "Steady local jobs first, then locally run pilots.",
    pillars: ["job-creation"],
    image: "/images/real-womens-cafe-team.webp",
    imageAlt: "SR&C women's enterprise team planning the Honiara Café & Shave Ice pilot",
    steps: [
      {
        amountUsd: 5,
        shortLabel: "$5",
        impactTitle: "Hands-on job-readiness workbook for 1 youth trainee",
        impactDetail: "Budgeting, customer service, and bookkeeping guides.",
        image: "/images/donate/school-supplies.webp",
        imageAlt: "Notebooks and pens used for local youth job-readiness training"
      },
      {
        amountUsd: 50,
        shortLabel: "$50",
        impactTitle: "1 week of paid apprenticeship wages for 1 local worker",
        impactDetail: "Steady local paycheck during hands-on craft training.",
        image: "/images/real-small-business-classes.webp",
        imageAlt: "Local trainees learning practical business and job skills in Honiara"
      },
      {
        amountUsd: 100,
        shortLabel: "$100",
        impactTitle: "Work boots, tools & safety gear for 1 construction crew member",
        impactDetail: "Protective gear and hand tools for a Honiara tradesperson.",
        image: "/images/donate/work-tools.webp",
        imageAlt: "Leather work boots, hammer, measuring tape, hand saw, and gloves on a timber bench"
      },
      {
        amountUsd: 250,
        shortLabel: "$250",
        impactTitle: "Seedlings, compost & drip irrigation for 1 farming plot",
        impactDetail: "Crops and supplies for the Guadalcanal Farming pilot.",
        image: "/images/donate/garden-farm.webp",
        imageAlt: "Tropical vegetable seedlings growing in raised garden beds with drip irrigation"
      },
      {
        amountUsd: 500,
        shortLabel: "$500",
        impactTitle: "1 month of full-time local crew wages & supervision",
        impactDetail: "Salaried employment for a local builder on community projects.",
        image: "/images/real-construction-crew.webp",
        imageAlt: "SRCA Honiara local construction crew standing beside a completed WASH facility"
      },
      {
        amountUsd: 1000,
        shortLabel: "$1k",
        impactTitle: "Kitchen & point-of-sale equipment for the Honiara Café pilot",
        impactDetail: "Expands shifts at SRCA's women-led Café & Shave Ice Shop.",
        image: "/images/real-womens-cafe-team.webp",
        imageAlt: "SRCA women's enterprise team preparing the Honiara Café pilot"
      },
      {
        amountUsd: 2500,
        shortLabel: "$2.5k",
        impactTitle: "Working capital for Makira HER women's enterprise group",
        impactDetail: "Inventory, transport, and bookkeeping training in Makira.",
        image: "/images/island-ulawa-makira.webp",
        imageAlt: "Ulawa Island coastal community in Makira Province, Solomon Islands"
      },
      {
        amountUsd: 5000,
        shortLabel: "$5k",
        impactTitle: "Launch capital for a new locally staffed micro-enterprise",
        impactDetail: "Startup equipment, payroll runway, and local mentorship.",
        image: "/images/real-honiara-team.webp",
        imageAlt: "SRCA Honiara staff leading locally operated business pilots"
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
