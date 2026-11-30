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
  it("renders dynamic field-verified metrics on the Home page", () => {
    renderRoute("/");
    expect(
      screen.getByText(/Education, clean water, and local jobs across the Solomon Islands\./i)
    ).toBeInTheDocument();
    expect(screen.getByText("637")).toBeInTheDocument();
  });

  it("renders conditional university field on the Contact page", () => {
    renderRoute("/contact?type=university");
    expect(screen.getByLabelText(/University and program/i)).toBeInTheDocument();
  });

  it("renders all three AI UI design options cleanly", () => {
    renderRoute("/prototypes/design-1/screen-1");
    expect(screen.getByText(/Field-Verified Summary/i)).toBeInTheDocument();

    renderRoute("/prototypes/design-2/screen-2");
    expect(screen.getByText(/Field Verification & Conflicts/i)).toBeInTheDocument();

    renderRoute("/prototypes/design-3/screen-3");
    expect(screen.getByText(/SRCA Sync Table/i)).toBeInTheDocument();
  });
});
