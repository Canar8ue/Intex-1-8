import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it } from "vitest";
import { PrototypeProvider, type StaffSession } from "./context/PrototypeContext";
import { computePublicMetrics, INITIAL_FIELD_ENTRIES } from "./data/mockSrcaData";
import { AppRoutes } from "./App";
import { FieldHomePage } from "./pages/field/FieldHomePage";

const MOCK_ADMIN_SESSION: StaffSession = {
  userId: "USR-ADMIN",
  email: "admin@solomonriseandcare.com",
  name: "Tanner Abbott",
  role: "admin",
  originalRole: "admin",
  mfaVerified: true
};

function renderRoute(initialEntry: string, initialStaffSession: StaffSession | null = null) {
  return render(
    <PrototypeProvider initialStaffSession={initialStaffSession}>
      <MemoryRouter initialEntries={[initialEntry]}>
        <AppRoutes />
      </MemoryRouter>
    </PrototypeProvider>
  );
}

describe("SRCA Prototype Routes", () => {
  it("renders Hero CTA, real SRCA metrics, Orchard Charities 990-PF proof, and Solomon data on Home", async () => {
    renderRoute("/");
    expect(await screen.findByText(/Help Communities Rise/i)).toBeInTheDocument();
    expect(screen.getByText("1,602")).toBeInTheDocument();
    expect(screen.getByText("Total People Helped")).toBeInTheDocument();
    expect(screen.getByText("977")).toBeInTheDocument();
    expect(screen.getByText("450+")).toBeInTheDocument();
    expect(screen.getByText("People with Clean Water")).toBeInTheDocument();
    expect(screen.getByText("105")).toBeInTheDocument();
    expect(screen.getByText("Why It Matters")).toBeInTheDocument();
    expect(screen.getByText(/Seven in ten/i)).toBeInTheDocument();
    expect(screen.getByText("581k")).toBeInTheDocument();
    expect(screen.getByText("Where Your Support Goes")).toBeInTheDocument();
    expect(screen.getAllByText(/96\.2%/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/SR&C Women's Enterprise Team/i).length).toBeGreaterThan(0);
  });

  it("renders interactive Verified Field Reports grid on Impact Map", async () => {
    renderRoute("/impact-map");
    expect(await screen.findByText("Verified Field Reports")).toBeInTheDocument();
    expect(screen.getByText(/SR&C Education Program/i)).toBeInTheDocument();
    expect(screen.getByText(/Verified report FE-2026-041/i)).toBeInTheDocument();

    // Clicking a verified field report card opens its detail dialog and Escape closes it
    fireEvent.click(screen.getByRole("button", { name: /View details for .*FE-2026-041/i }));
    expect(await screen.findByRole("dialog")).toBeInTheDocument();
    fireEvent.keyDown(window, { key: "Escape" });
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("renders conditional university field on the Contact page", async () => {
    renderRoute("/contact?type=university");
    expect(await screen.findByLabelText(/University and program/i)).toBeInTheDocument();
  });

  it("renders simplified /donate page with 4 sliders (default mix), share option, and non-liquid asset tax guidance", async () => {
    renderRoute("/donate");
    expect(await screen.findByRole("heading", { name: /Give to Solomon Rise & Care/i })).toBeInTheDocument();

    // Default Mix track is active without clicking any category button
    const mixBtn = screen.getByRole("button", { name: "Where Needed Most" });
    expect(mixBtn).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("button", { name: "$5" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "$50" })).toBeInTheDocument();

    // Moving slider updates amount, impact preview, and step-specific image
    const slider = screen.getByLabelText(/Selected gift amount/i);
    const initialImg = screen.getByAltText(/Rice, fresh tropical greens/i) as HTMLImageElement;
    expect(initialImg.getAttribute("src")).toContain("/images/donate/water-groceries.webp");

    fireEvent.change(slider, { target: { value: "2" } });
    expect(screen.getByRole("button", { name: /^Pledge \$100$/i })).toBeInTheDocument();
    expect(screen.getByText(/1 student Chromebook or digital literacy seat/i)).toBeInTheDocument();
    const chromebookImg = screen.getByAltText(/Student Chromebook laptop/i) as HTMLImageElement;
    expect(chromebookImg.getAttribute("src")).toContain("/images/donate/student-chromebook.webp");

    // Switching across the 3 category sliders updates focus-specific impacts
    fireEvent.click(screen.getByRole("button", { name: "Education" }));
    expect(screen.getByText(/School uniform & textbooks for 1 child/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Clean Water & Homes" }));
    expect(screen.getByText(/Clean water & staple food pack for a family for 1 month/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Local Jobs & Businesses" }));
    expect(screen.getByText(/1 week of paid apprenticeship wages for 1 local worker/i)).toBeInTheDocument();

    // Zero-cost share option & non-liquid assets / tax documents / leadership contacts
    expect(screen.getByRole("heading", { name: /No money to donate\? Share instead\./i })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: /Large Donations & Non-Liquid Assets/i })).toBeInTheDocument();
    expect(screen.getByText(/fine art and paintings, gold, silver/i)).toBeInTheDocument();
    expect(screen.getAllByText(/87-1167341/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/IRS Form 8283/i).length).toBeGreaterThan(0);
    expect(screen.getByText(/Corey & Janis Lindley/i)).toBeInTheDocument();
    expect(screen.getByText(/Devin Lindley/i)).toBeInTheDocument();

    // Quick pledge submission works cleanly
    fireEvent.click(screen.getByRole("button", { name: /^Pledge \$50$/i }));
    fireEvent.change(screen.getByLabelText(/Full name/i), { target: { value: "Alex Donor" } });
    fireEvent.change(screen.getByLabelText(/Email for tax receipt/i), {
      target: { value: "alex@example.com" }
    });
    fireEvent.click(screen.getByLabelText(/I consent to SRCA storing this request/i));
    fireEvent.click(screen.getByRole("button", { name: /Confirm pledge & get receipt details/i }));
    expect(await screen.findByText(/Thank you — gift reference/i)).toBeInTheDocument();

    // Simple 1-field Major / Non-Liquid Asset callback works with a phone number
    fireEvent.change(screen.getByLabelText(/Email or phone number/i), {
      target: { value: "(801) 555-0192" }
    });
    fireEvent.click(screen.getByLabelText(/I consent to SRCA & Orchard Charities contacting me/i));
    fireEvent.click(screen.getByRole("button", { name: /Have Our Team Contact Me/i }));
    expect(await screen.findByText(/Our stewardship team will reach out to/i)).toBeInTheDocument();
  });

  it("renders real SR&C business pilots, Our Work WASH data, and Accountability 990-PF cleanly", async () => {
    renderRoute("/businesses");
    expect(await screen.findByText(/Honiara Café & Shave Ice Shop/i)).toBeInTheDocument();

    renderRoute("/work/basic-human-needs");
    expect((await screen.findAllByText(/Home WASH Stations/i)).length).toBeGreaterThan(0);

    renderRoute("/accountability");
    expect((await screen.findAllByText(/87-1167341/i)).length).toBeGreaterThan(0);
  });

  it("renders all three AI UI design options cleanly", async () => {
    renderRoute("/prototypes/design-1/screen-1");
    expect(await screen.findByText(/Field-Verified Summary/i)).toBeInTheDocument();

    renderRoute("/prototypes/design-2/screen-2");
    expect(await screen.findByText(/Field Verification & Conflicts/i)).toBeInTheDocument();

    renderRoute("/prototypes/design-3/screen-3");
    expect(await screen.findByText(/SRCA Sync Table/i)).toBeInTheDocument();
  });

  it("gates unauthenticated /admin behind Staff Sign-In & MFA and renders authenticated Admin surfaces when signed in", async () => {
    renderRoute("/admin");
    expect(await screen.findByRole("heading", { name: /Staff Sign-In & MFA/i })).toBeInTheDocument();
    const emailInput = screen.getByLabelText(/Staff email/i) as HTMLInputElement;
    const passwordInput = screen.getByLabelText(/^Password$/i) as HTMLInputElement;
    const codeInput = screen.getByLabelText(/6-digit authenticator code/i) as HTMLInputElement;
    expect(emailInput.value).toBe("");
    expect(passwordInput.value).toBe("");
    expect(passwordInput.type).toBe("password");
    fireEvent.click(screen.getByRole("button", { name: /Show password/i }));
    expect(passwordInput.type).toBe("text");
    expect(codeInput.value).toBe("");
    expect(screen.queryByText(/Quick Demo Accounts/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/DemoAdmin!2026/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/123456/)).not.toBeInTheDocument();

    cleanup();
    renderRoute("/admin", MOCK_ADMIN_SESSION);
    expect(await screen.findByRole("heading", { name: /^Overview$/i })).toBeInTheDocument();
    expect(screen.getByRole("navigation", { name: "Breadcrumb" })).toHaveTextContent("Admin");
    expect(screen.getByRole("navigation", { name: "Admin navigation" })).toBeInTheDocument();
    const mobileTabs = screen.getByRole("navigation", { name: "Mobile admin tabs" });
    expect(mobileTabs).toHaveTextContent(/Overview/i);
    expect(mobileTabs).toHaveTextContent(/Workers/i);
    expect(mobileTabs).toHaveTextContent(/Donors/i);
    expect(mobileTabs).toHaveTextContent(/Email/i);
    expect(mobileTabs).toHaveTextContent(/Site/i);
    expect(screen.getByText("People Helped")).toBeInTheDocument();
    expect(screen.getAllByText("Cash In").length).toBeGreaterThan(0);
    expect(screen.getAllByText("Cash Out").length).toBeGreaterThan(0);
    expect(screen.getByText("Hours Logged")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "30 Days" })).toBeInTheDocument();
    expect(screen.getByRole("img", { name: /Monthly Cash In versus Cash Out bar chart/i })).toBeInTheDocument();
    expect(screen.getByRole("img", { name: /Donut chart of people helped by program area/i })).toBeInTheDocument();
    expect(screen.getByText(/Needs Attention/i)).toBeInTheDocument();

    // Workers hub: Approvals (with approval dates), Messages, and Map & Team
    cleanup();
    renderRoute("/admin/workers", MOCK_ADMIN_SESSION);
    expect(await screen.findByRole("heading", { name: /^Workers$/i })).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: /Approvals/i })).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: /Messages/i })).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: /Map & Team/i })).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /Approved \(6\)/i }));
    expect((await screen.findAllByText(/Approved Nov 30, 2026/i)).length).toBeGreaterThan(0);

    fireEvent.click(screen.getByRole("tab", { name: /Map & Team/i }));
    expect(await screen.findByRole("img", { name: /Map of Solomon Islands showing field worker entry locations/i })).toBeInTheDocument();

    // Donors & Contacts CRM + Delete confirmation dialog
    cleanup();
    renderRoute("/admin/crm", MOCK_ADMIN_SESSION);
    expect(
      await screen.findByRole("heading", { name: /Donors & Contacts/i })
    ).toBeInTheDocument();
    expect(screen.getByLabelText(/Search CRM inquiries/i)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Back to inquiries/i })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /Delete INQ-104/i }));
    expect(await screen.findByText(/Are you sure you want to delete/i)).toBeInTheDocument();
    fireEvent.click(screen.getByText(/^Cancel$/i));

    // Site & Programs hub + University delete confirmation dialog
    cleanup();
    renderRoute("/admin/university", MOCK_ADMIN_SESSION);
    expect(
      await screen.findByRole("heading", { name: /Site & Programs/i })
    ).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /Open Challenges/i }));
    const deleteChallengeBtns = await screen.findAllByRole("button", { name: /Delete challenge/i });
    fireEvent.click(deleteChallengeBtns[0]);
    expect(await screen.findByText(/Are you sure you want to delete/i)).toBeInTheDocument();
    fireEvent.click(screen.getByText(/^Cancel$/i));

    cleanup();
    renderRoute("/admin/cms", MOCK_ADMIN_SESSION);
    expect(await screen.findByRole("button", { name: /Save Draft/i })).toBeInTheDocument();

    cleanup();
    renderRoute("/admin/consent", MOCK_ADMIN_SESSION);
    expect(await screen.findByLabelText(/Search consent records/i)).toBeInTheDocument();

    cleanup();
    renderRoute("/admin/audit", MOCK_ADMIN_SESSION);
    expect(await screen.findByLabelText(/Search audit log/i)).toBeInTheDocument();
  });

  it("renders approval dates on FieldHomePage recent entries", async () => {
    render(
      <PrototypeProvider>
        <MemoryRouter>
          <FieldHomePage />
        </MemoryRouter>
      </PrototypeProvider>
    );
    expect((await screen.findAllByText(/Approved Nov 30, 2026/i)).length).toBeGreaterThan(0);
  });

  it("renders Get Involved guided pathways and University Project Board with Education UNI-04 and student team application modal", async () => {
    renderRoute("/get-involved");
    expect(await screen.findByRole("heading", { name: /Get Involved/i })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: /Individual Donors/i })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: /Foundations & Grantmakers/i })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: /Universities & Student Teams/i })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: /Businesses, Mentors & Volunteers/i })).toBeInTheDocument();

    renderRoute("/university-board");
    expect(await screen.findByRole("heading", { name: /University Project Board/i })).toBeInTheDocument();
    expect(screen.getByText(/School Fees & Supplies Tracker/i)).toBeInTheDocument();
    expect(screen.getByText("30%")).toBeInTheDocument();
    const applyButtons = screen.getAllByRole("button", { name: /Apply as a student team/i });
    fireEvent.click(applyButtons[0]);
    expect(await screen.findByRole("dialog")).toBeInTheDocument();
  });

  it("renders the Wantok presentation slideshow at /demo starting with Team 1-08, 18 frontloaded slides, separate Public Website and Staff Admin slides, Justification proof slide, animated data-flow demo, and sticky phone view", async () => {
    renderRoute("/demo");
    expect(await screen.findByRole("heading", { name: /^Team 1-08$/i })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: /Tanner Abbott/i })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: /Austin Pence/i })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: /Jarin Canar/i })).toBeInTheDocument();
    expect(screen.getByAltText("Tanner Abbott")).toHaveAttribute("src", "/images/demo/team-tanner.webp");
    expect(screen.getByAltText("Austin Pence")).toHaveAttribute("src", "/images/demo/team-austin.webp");
    expect(screen.getByAltText("Jarin Canar")).toHaveAttribute("src", "/images/demo/team-jarin.webp");
    expect(screen.getByText("1 of 18")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /Script/i })).not.toBeInTheDocument();

    // Click 1 advances from Slide 1 (Team 1-08) to Slide 2 (Wantok cover)
    const nextBtn = screen.getByRole("button", { name: /Next step or slide/i });
    fireEvent.click(nextBtn);
    expect(await screen.findByRole("heading", { name: /^Wantok$/i })).toBeInTheDocument();
    expect(screen.getByText(/One talk\. One people\. One shared responsibility\./i)).toBeInTheDocument();
    expect(screen.getByText("2 of 18")).toBeInTheDocument();

    // On Slide 2 (Wantok), first click triggers audio cue; second click advances to Slide 3 ("One community")
    fireEvent.click(nextBtn);
    expect(screen.getByText("2 of 18")).toBeInTheDocument();
    fireEvent.click(nextBtn);
    expect(await screen.findByRole("heading", { name: /^One community$/i })).toBeInTheDocument();
    expect(screen.getByText("3 of 18")).toBeInTheDocument();

    // Jump via Slide Overview modal to verify Slide 5 period removal & deleted Jobs First slide
    fireEvent.click(screen.getByRole("button", { name: /Open slide overview/i }));
    expect(screen.queryByRole("button", { name: /Jobs first, then business/i })).not.toBeInTheDocument();
    fireEvent.click(await screen.findByRole("button", { name: /900 islands with almost no web presence/i }));
    const islandsHeading = await screen.findByRole("heading", {
      name: /900 islands with almost no web presence/i
    });
    expect(islandsHeading.textContent).not.toContain(".");

    // Verify Slide 8 ("One shared system") orders Field App -> Public Site -> Staff Portal
    fireEvent.click(screen.getByRole("button", { name: /Open slide overview/i }));
    fireEvent.click(await screen.findByRole("button", { name: /One shared system/i }));
    expect(await screen.findByRole("heading", { name: /One shared system\./i })).toBeInTheDocument();
    expect(screen.getByText("8 of 18")).toBeInTheDocument();
    const publicSiteHeading = screen.getByRole("heading", { name: /^Public Site$/i });
    const staffPortalHeading = screen.getByRole("heading", { name: /^Staff Portal$/i });
    expect(
      Boolean(publicSiteHeading.compareDocumentPosition(staffPortalHeading) & Node.DOCUMENT_POSITION_FOLLOWING)
    ).toBe(true);

    // Verify Slide 10 ("Built for the islands") has 4 distinct website/app feature buttons
    fireEvent.click(screen.getByRole("button", { name: /Open slide overview/i }));
    fireEvent.click(await screen.findByRole("button", { name: /Built for the islands/i }));
    expect(await screen.findByRole("heading", { name: /Built for the islands\./i })).toBeInTheDocument();
    expect(screen.getByText("10 of 18")).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: /Tap-to-Report Home/i })).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: /Guided Visit & Photo Form/i })).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: /Pijin & English Voice/i })).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: /Offline & Pijin Controls/i })).toBeInTheDocument();

    // Verify Slide 11 ("Public website") showcases 4 public website views
    fireEvent.click(screen.getByRole("button", { name: /Open slide overview/i }));
    fireEvent.click(await screen.findByRole("button", { name: /Public website/i }));
    expect(await screen.findByRole("heading", { name: /Public website\./i })).toBeInTheDocument();
    expect(screen.getByText("11 of 18")).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: /Mission & Live Metrics/i })).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: /Interactive Impact Map/i })).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: /990-PF Accountability/i })).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: /University Project Board/i })).toBeInTheDocument();

    // Verify Slide 12 ("Staff admin & CRM") showcases 4 admin portal views
    fireEvent.click(screen.getByRole("button", { name: /Open slide overview/i }));
    fireEvent.click(await screen.findByRole("button", { name: /Staff admin & CRM/i }));
    expect(await screen.findByRole("heading", { name: /Staff admin & CRM\./i })).toBeInTheDocument();
    expect(screen.getByText("12 of 18")).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: /Lite CRM & Inquiry Pipeline/i })).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: /Field Review & Conflicts/i })).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: /Operations & Business KPIs/i })).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: /Site CMS & Photo Consent/i })).toBeInTheDocument();

    // Verify Slide 13 ("Live in production") runs purely manually with 4 steps: Public Site -> Field App -> Admin (/admin/field-review) -> Live Home
    fireEvent.click(screen.getByRole("button", { name: /Open slide overview/i }));
    fireEvent.click(await screen.findByRole("button", { name: /Live in production/i }));
    expect(screen.getByText("13 of 18")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /^Public Site$/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /^Field App$/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /^Admin$/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /^Live Home$/i })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /^Field Review$/i })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /AI Mail/i })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /Replay step animation/i })).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /^Admin$/i }));
    expect(screen.getByText(/solomonriseandcare\.com\/admin\/field-review/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /^Public Site$/i }));
    const phoneBtn = await screen.findByRole("button", { name: /Phone preview/i });
    fireEvent.click(phoneBtn);
    expect(phoneBtn).toHaveAttribute("aria-pressed", "true");
    fireEvent.keyDown(window, { key: "ArrowRight" });
    fireEvent.keyDown(window, { key: "ArrowRight" });
    fireEvent.keyDown(window, { key: "ArrowRight" });
    expect(screen.getByRole("button", { name: /Phone preview/i })).toHaveAttribute(
      "aria-pressed",
      "true"
    );

    // Verify Slide 15 ("What it costs to run") and Slide 16 ("Handing the product over", without repeated "No-Code Ops" tab)
    fireEvent.click(screen.getByRole("button", { name: /Open slide overview/i }));
    fireEvent.click(await screen.findByRole("button", { name: /What it costs to run/i }));
    expect(await screen.findByRole("heading", { name: /What it costs to run/i })).toBeInTheDocument();
    expect(screen.getByText("15 of 18")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /Open slide overview/i }));
    fireEvent.click(await screen.findByRole("button", { name: /Handing the product over/i }));
    expect(await screen.findByRole("heading", { name: /Handing the product over/i })).toBeInTheDocument();
    expect(screen.getByText("16 of 18")).toBeInTheDocument();
    expect(screen.queryByRole("tab", { name: /No-Code Ops/i })).not.toBeInTheDocument();

    // Verify Slide 17 ("Why these choices work") second-to-last justification & proof slide
    fireEvent.click(screen.getByRole("button", { name: /Open slide overview/i }));
    fireEvent.click(await screen.findByRole("button", { name: /Why these choices work/i }));
    expect(await screen.findByRole("heading", { name: /Why these choices work/i })).toBeInTheDocument();
    expect(screen.getByText("17 of 18")).toBeInTheDocument();
    expect(screen.getByText(/Elder Teibi/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("tab", { name: /UX & Donor Proof/i }));
    expect(await screen.findByText(/96\.2% 990-PF Proof Card/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("tab", { name: /Measured Results/i }));
    expect(await screen.findByText(/42 of 42/i)).toBeInTheDocument();

    // Verify Slide 18 finale
    fireEvent.click(screen.getByRole("button", { name: /Open slide overview/i }));
    fireEvent.click(await screen.findByRole("button", { name: /Wantok · Rising Together/i }));
    expect(screen.getByText("18 of 18")).toBeInTheDocument();
    const finaleHeading = await screen.findByRole("heading", { name: /^Wantok$/i });
    expect(finaleHeading).toHaveTextContent("Wantok");
    expect(finaleHeading.textContent).not.toContain(".");
  });

  it("increments Total People Helped and Clean Water live when a new WASH entry helping 2 people is approved", () => {
    const baseline = computePublicMetrics(INITIAL_FIELD_ENTRIES);
    expect(baseline.peopleServed).toBe(1602);
    expect(baseline.washPeopleServed).toBe(450);
    expect(baseline.washStationsBuilt).toBe(105);

    const withNewApproved = [
      ...INITIAL_FIELD_ENTRIES,
      {
        id: "FE-TEST-2",
        templateType: "wash_build" as const,
        projectOrBusiness: "Outer-Island Outreach (Malaita / Ulawa)",
        province: "Malaita" as const,
        siteName: "Auki",
        pillar: "basic-human-needs" as const,
        entryType: "people served" as const,
        date: "2026-12-04",
        gps: "-8.7676, 160.7033",
        peopleServed: 2,
        waterSystemsBuilt: 1,
        note: "Test 2-person WASH station",
        recordedBy: "Samuel K.",
        reviewStatus: "approved" as const
      }
    ];
    const updated = computePublicMetrics(withNewApproved);
    expect(updated.peopleServed).toBe(1604);
    expect(updated.washPeopleServed).toBe(452);
    expect(updated.washStationsBuilt).toBe(106);
  });

  it("preserves aggregate KPI metrics when FE-2026-037 has templateType home_repair or consentWithdrawn is true", () => {
    const serverShapedEntries = INITIAL_FIELD_ENTRIES.map((e) =>
      e.id === "FE-2026-037"
        ? { ...e, templateType: "home_repair" as const, consentWithdrawn: true }
        : { ...e, consentWithdrawn: true }
    );
    const metrics = computePublicMetrics(serverShapedEntries);
    expect(metrics.childrenInSchool).toBe(977);
    expect(metrics.washStationsBuilt).toBe(105);
    expect(metrics.localEmployees).toBe(110);
    expect(metrics.widowsAndMothersFed).toBe(65);
  });

  it("renders dedicated /work hub, unique /work/education images, Accountability PDFs, Escape-closable dialog, and 404 route", async () => {
    renderRoute("/work");
    expect(
      await screen.findByRole("heading", { name: /Three Pillars of Local Self-Reliance/i })
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Explore education/i })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Explore basic human needs/i })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Explore job creation/i })).toBeInTheDocument();

    cleanup();
    const { container } = renderRoute("/work/education");
    expect(await screen.findByRole("heading", { name: /Program Goal & Field Approach/i })).toBeInTheDocument();
    const eduImages = Array.from(container.querySelectorAll("img")).filter((img) =>
      img.getAttribute("src")?.includes("pillar-education.webp")
    );
    expect(eduImages).toHaveLength(1);

    cleanup();
    renderRoute("/accountability");
    expect((await screen.findAllByText(/U\.S\. Tax-Exempt Funding Partner/i)).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/On-Island Operating Trust/i).length).toBeGreaterThan(0);
    const pdfLinks = screen.getAllByRole("link", { name: /Download PDF/i });
    expect(pdfLinks).toHaveLength(3);
    expect(pdfLinks[0]).toHaveAttribute("href", "/docs/SRCA-2026-Donor-Stewardship-Brief.pdf");

    cleanup();
    renderRoute("/university-board");
    const applyButtons = await screen.findAllByRole("button", { name: /Apply as a student team/i });
    fireEvent.click(applyButtons[0]);
    expect(await screen.findByRole("dialog")).toBeInTheDocument();
    fireEvent.keyDown(window, { key: "Escape" });
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();

    cleanup();
    renderRoute("/this-page-does-not-exist");
    expect(await screen.findByRole("heading", { name: /We couldn't find that page/i })).toBeInTheDocument();
  });

  it("updates Home front-page KPIs live when an admin approves a pending field entry", async () => {
    renderRoute("/admin/workers", MOCK_ADMIN_SESSION);
    expect(await screen.findByRole("heading", { name: /^Workers$/i })).toBeInTheDocument();

    // Approve pending seeded entry FE-2026-043 (24 people served in Auki) via Admin Workers hub
    const approveBtn = await screen.findByRole("button", { name: /Approve & Publish/i });
    fireEvent.click(approveBtn);

    // Navigate to Public Home inside the same session -> Total People Helped increases from 1,602 to 1,626
    const publicSiteLinks = screen.getAllByRole("link", { name: /Public Site/i });
    fireEvent.click(publicSiteLinks[0]);
    expect(await screen.findByText("1,626")).toBeInTheDocument();
  });

  it("renders ADA /accessibility statement, U.S. /terms disclaimers, and COPPA/UCPA/GPC /privacy disclosures", async () => {
    renderRoute("/accessibility");
    expect(await screen.findByRole("heading", { name: /Accessibility Statement/i })).toBeInTheDocument();
    expect(screen.getByText(/WCAG 2\.2 Level AA & ADA Title III Alignment/i)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /\(801\) 361-1064/i })).toHaveAttribute("href", "tel:+18013611064");

    cleanup();
    renderRoute("/terms");
    expect(await screen.findByRole("heading", { name: /Terms of Use & Legal Disclaimers/i })).toBeInTheDocument();
    expect(screen.getAllByText(/IRC § 170\(f\)\(8\)/i).length).toBeGreaterThan(0);
    expect(screen.getByText(/No Tax, Legal, or Investment Advice/i)).toBeInTheDocument();

    cleanup();
    renderRoute("/privacy");
    expect(await screen.findByRole("heading", { name: /Privacy & Consent Policy/i })).toBeInTheDocument();
    expect(screen.getByText(/Children's Privacy \(COPPA\)/i)).toBeInTheDocument();
    expect(screen.getAllByText(/Global Privacy Control/i).length).toBeGreaterThan(0);
    expect(screen.getByText(/Utah UCPA, California CCPA\/CPRA/i)).toBeInTheDocument();
  });
});
