import { render, screen } from "@testing-library/react";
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
  it("renders dynamic field-verified metrics on the Home page", async () => {
    renderRoute("/");
    expect(
      await screen.findByText(/Education, clean water, and local jobs across the Solomon Islands\./i)
    ).toBeInTheDocument();
    expect(screen.getByText("637")).toBeInTheDocument();
  });

  it("renders conditional university field on the Contact page", async () => {
    renderRoute("/contact?type=university");
    expect(await screen.findByLabelText(/University and program/i)).toBeInTheDocument();
  });

  it("renders Businesses and Our Work pillar routes cleanly", async () => {
    renderRoute("/businesses");
    expect(await screen.findByText(/Honiara Community Joinery/i)).toBeInTheDocument();

    renderRoute("/work/basic-human-needs");
    expect(await screen.findByText(/Gizo Clean Water Catchments/i)).toBeInTheDocument();
  });

  it("renders all three AI UI design options cleanly", async () => {
    renderRoute("/prototypes/design-1/screen-1");
    expect(await screen.findByText(/Field-Verified Summary/i)).toBeInTheDocument();

    renderRoute("/prototypes/design-2/screen-2");
    expect(await screen.findByText(/Field Verification & Conflicts/i)).toBeInTheDocument();

    renderRoute("/prototypes/design-3/screen-3");
    expect(await screen.findByText(/SRCA Sync Table/i)).toBeInTheDocument();
  });
});
