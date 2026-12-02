import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it } from "vitest";
import { PrototypeProvider } from "./context/PrototypeContext";
import { AppRoutes } from "./App";

function renderRoute(initialEntry: string) {
  return render(
    <PrototypeProvider>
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

  it("renders sticky Admin header, grouped navigation, Operations Overview, and CRM triage", async () => {
    renderRoute("/admin");
    expect(await screen.findByRole("heading", { name: /Operations Overview/i })).toBeInTheDocument();
    expect(screen.getByRole("navigation", { name: "Breadcrumb" })).toHaveTextContent("Admin");
    expect(screen.getByRole("navigation", { name: "Admin navigation" })).toBeInTheDocument();
    expect(screen.getByText("People Helped")).toBeInTheDocument();
    expect(screen.getByText("Clocked Hours")).toBeInTheDocument();
    expect(screen.getByText(/Cash In \(\$ In\)/i)).toBeInTheDocument();
    expect(screen.getByText(/Cash Out \(\$ Out\)/i)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "This Month (30d)" })).toBeInTheDocument();
    expect(screen.getByText(/Priority Action Queue/i)).toBeInTheDocument();

    renderRoute("/admin/crm");
    expect(
      await screen.findByRole("heading", { name: /Lite CRM & AI Inquiry Triage/i })
    ).toBeInTheDocument();
    expect(screen.getByLabelText(/Search CRM inquiries/i)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Full Ops Ledger/i })).toBeInTheDocument();
  });

  it("renders the Wantok presentation slideshow at /demo with clicker stepping and no script UI", async () => {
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
  });
});
