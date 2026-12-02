import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it } from "vitest";
import { PrototypeProvider, type StaffSession } from "./context/PrototypeContext";
import { computePublicMetrics, INITIAL_FIELD_ENTRIES } from "./data/mockSrcaData";
import { AppRoutes } from "./App";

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
    expect(screen.getByText("977")).toBeInTheDocument();
    expect(screen.getByText("105")).toBeInTheDocument();
    expect(screen.getByText("110")).toBeInTheDocument();
    expect(screen.getByText("65")).toBeInTheDocument();
    expect(screen.getByText("Why It Matters")).toBeInTheDocument();
    expect(screen.getByText(/Seven in ten/i)).toBeInTheDocument();
    expect(screen.getByText("581k")).toBeInTheDocument();
    expect(screen.getByText("Where Your Support Goes")).toBeInTheDocument();
    expect(screen.getAllByText(/96\.2%/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/SR&C Women's Enterprise Team/i).length).toBeGreaterThan(0);
  });

  it("renders static Verified Field Reports grid on Impact Map", async () => {
    renderRoute("/impact-map");
    expect(await screen.findByText("Verified Field Reports")).toBeInTheDocument();
    expect(screen.getByText(/SR&C Education Program/i)).toBeInTheDocument();
    expect(screen.getByText(/Verified report FE-2026-041/i)).toBeInTheDocument();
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

    // Moving slider updates amount & impact preview
    const slider = screen.getByLabelText(/Selected gift amount/i);
    fireEvent.change(slider, { target: { value: "2" } });
    expect(screen.getByRole("button", { name: "Donate $100" })).toBeInTheDocument();
    expect(screen.getByText(/1 student Chromebook or digital literacy seat/i)).toBeInTheDocument();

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
    expect(screen.getByText(/IRS Form 8283/i)).toBeInTheDocument();
    expect(screen.getByText(/Corey & Janis Lindley/i)).toBeInTheDocument();
    expect(screen.getByText(/Devin Lindley/i)).toBeInTheDocument();

    // Quick pledge submission works cleanly
    fireEvent.click(screen.getByRole("button", { name: /Donate \$50/i }));
    fireEvent.change(screen.getByLabelText(/Full name/i), { target: { value: "Alex Donor" } });
    fireEvent.change(screen.getByLabelText(/Email for tax receipt/i), {
      target: { value: "alex@example.com" }
    });
    fireEvent.click(screen.getByLabelText(/I consent to SRCA storing this request/i));
    fireEvent.click(screen.getByRole("button", { name: /Confirm & get receipt details/i }));
    expect(await screen.findByText(/Thank you — gift reference/i)).toBeInTheDocument();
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
    const passwordInput = screen.getByLabelText(/Password/i) as HTMLInputElement;
    const codeInput = screen.getByLabelText(/6-digit authenticator code/i) as HTMLInputElement;
    expect(emailInput.value).toBe("");
    expect(passwordInput.value).toBe("");
    expect(codeInput.value).toBe("");
    expect(screen.queryByText(/Quick Demo Accounts/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/DemoAdmin!2026/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/123456/)).not.toBeInTheDocument();

    renderRoute("/admin", MOCK_ADMIN_SESSION);
    expect(await screen.findByRole("heading", { name: /Operations Overview/i })).toBeInTheDocument();
    expect(screen.getByRole("navigation", { name: "Breadcrumb" })).toHaveTextContent("Admin");
    expect(screen.getByRole("navigation", { name: "Admin navigation" })).toBeInTheDocument();
    const mobileTabs = screen.getByRole("navigation", { name: "Mobile admin tabs" });
    expect(mobileTabs).toHaveTextContent(/Overview/i);
    expect(mobileTabs).toHaveTextContent(/Mail/i);
    expect(mobileTabs).toHaveTextContent(/CRM/i);
    expect(mobileTabs).toHaveTextContent(/Review/i);
    expect(mobileTabs).toHaveTextContent(/More/i);
    expect(screen.getByText("People Helped")).toBeInTheDocument();
    expect(screen.getByText("Clocked Hours")).toBeInTheDocument();
    expect(screen.getByText(/Cash In \(\$ In\)/i)).toBeInTheDocument();
    expect(screen.getByText(/Cash Out \(\$ Out\)/i)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "This Month (30d)" })).toBeInTheDocument();
    expect(screen.getByText(/Priority Action Queue/i)).toBeInTheDocument();

    // Opening mobile "More" slide-up sheet shows secondary admin destinations
    fireEvent.click(screen.getByRole("button", { name: /More/i }));
    const moreDialog = await screen.findByRole("dialog", { name: /More admin tools/i });
    expect(moreDialog).toHaveTextContent(/Consent Registry/i);
    expect(moreDialog).toHaveTextContent(/Site CMS/i);
    expect(moreDialog).toHaveTextContent(/University Board/i);
    expect(moreDialog).toHaveTextContent(/Audit Log/i);
    expect(moreDialog).toHaveTextContent(/MFA & Role Sign-In/i);

    renderRoute("/admin/crm", MOCK_ADMIN_SESSION);
    expect(
      await screen.findByRole("heading", { name: /Lite CRM & AI Inquiry Triage/i })
    ).toBeInTheDocument();
    expect(screen.getByLabelText(/Search CRM inquiries/i)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Full Ops Ledger/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Back to inquiries/i })).toBeInTheDocument();

    renderRoute("/admin/field-review", MOCK_ADMIN_SESSION);
    expect(await screen.findByRole("heading", { name: /Field Entry Review/i })).toBeInTheDocument();

    renderRoute("/admin/consent", MOCK_ADMIN_SESSION);
    expect(
      await screen.findByRole("heading", { name: /Story & Photo Consent Registry/i })
    ).toBeInTheDocument();

    renderRoute("/admin/cms", MOCK_ADMIN_SESSION);
    expect(
      await screen.findByRole("heading", { name: /Site Content Management/i })
    ).toBeInTheDocument();

    renderRoute("/admin/university", MOCK_ADMIN_SESSION);
    expect(
      await screen.findByRole("heading", { name: /University Project Rubric & Milestones/i })
    ).toBeInTheDocument();

    renderRoute("/admin/audit", MOCK_ADMIN_SESSION);
    expect(
      await screen.findByRole("heading", { name: /Security & Operations Audit Log/i })
    ).toBeInTheDocument();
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

  it("renders the Wantok presentation slideshow at /demo with 15 frontloaded slides, updated copy, and no script UI", async () => {
    renderRoute("/demo");
    expect(await screen.findByRole("heading", { name: /^Wantok$/i })).toBeInTheDocument();
    expect(screen.getByText(/One talk\. One people\. One shared responsibility\./i)).toBeInTheDocument();
    expect(screen.getByText("1 of 15")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /Script/i })).not.toBeInTheDocument();

    // First click triggers Slide 1 audio cue; second click advances to Slide 2
    const nextBtn = screen.getByRole("button", { name: /Next step or slide/i });
    fireEvent.click(nextBtn);
    expect(screen.getByText("1 of 15")).toBeInTheDocument();
    fireEvent.click(nextBtn);
    expect(await screen.findByRole("heading", { name: /Shared breath\./i })).toBeInTheDocument();
    expect(screen.getByText("2 of 15")).toBeInTheDocument();

    // Jump via Slide Overview modal to verify removed Impact Map slide & updated visual slides
    fireEvent.click(screen.getByRole("button", { name: /Open slide overview/i }));
    expect(screen.queryByRole("button", { name: /Every number traced to an island/i })).not.toBeInTheDocument();
    fireEvent.click(await screen.findByRole("button", { name: /The challenges of Wantok/i }));
    expect(await screen.findByRole("heading", { name: /The challenges of Wantok/i })).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /Open slide overview/i }));
    fireEvent.click(await screen.findByRole("button", { name: /900 islands with almost no web presence/i }));
    expect(
      await screen.findByRole("heading", { name: /900 islands with almost no web presence\./i })
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /Open slide overview/i }));
    fireEvent.click(await screen.findByRole("button", { name: /Human verification/i }));
    expect(await screen.findByRole("heading", { name: /Human verification/i })).toBeInTheDocument();
    expect(screen.queryByText(/87-1167341/i)).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /Open slide overview/i }));
    fireEvent.click(await screen.findByRole("button", { name: /Handing the product over/i }));
    expect(await screen.findByRole("heading", { name: /Handing the product over/i })).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /Open slide overview/i }));
    fireEvent.click(await screen.findByRole("button", { name: /What it costs to run/i }));
    expect(await screen.findByRole("heading", { name: /What it costs to run/i })).toBeInTheDocument();
    expect(screen.getByText(/\$43–\$68/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /Open slide overview/i }));
    fireEvent.click(await screen.findByRole("button", { name: /Wantok · Rising Together/i }));
    const finaleHeading = await screen.findByRole("heading", { name: /^Wantok$/i });
    expect(finaleHeading).toHaveTextContent("Wantok");
    expect(finaleHeading.textContent).not.toContain(".");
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
});
