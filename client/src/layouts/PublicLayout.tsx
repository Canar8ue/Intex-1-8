import { useState } from "react";
import { Link, NavLink, Outlet, useLocation } from "react-router-dom";
import { Menu, X } from "lucide-react";
import { SrcaLogo } from "../components/brand/SrcaLogo";
import { CookieConsentBanner } from "../components/public/CookieConsentBanner";

const PUBLIC_NAV = [
  { to: "/work", label: "Our Work" },
  { to: "/accountability", label: "Accountability" },
  { to: "/about", label: "About" },
  { to: "/contact?type=donor", label: "Donate" }
];

export function PublicLayout() {
  const [menuOpen, setMenuOpen] = useState(false);
  const { search } = useLocation();
  const contactType = new URLSearchParams(search).get("type");
  const isNavActive = (to: string, isActive: boolean) =>
    to === "/contact?type=donor"
      ? isActive && (!contactType || contactType === "donor")
      : isActive;

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#111820]">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-full focus:bg-[#0F4477] focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-white"
      >
        Skip to main content
      </a>

      <header className="sticky top-0 z-30 border-b border-[#E2E8EE] bg-white/95 backdrop-blur-sm">
        <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-8">
            <Link to="/" aria-label="SRCA Home" className="shrink-0">
              <SrcaLogo variant="full" tone="color" className="h-10 w-auto" />
            </Link>

            <nav className="hidden lg:flex items-center gap-7" aria-label="Primary navigation">
              {PUBLIC_NAV.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={({ isActive }) =>
                    `text-sm font-medium transition-colors pb-1 border-b-2 ${
                      isNavActive(item.to, isActive)
                        ? "border-[#0F4477] text-[#111820]"
                        : "border-transparent text-[#4E5D6C] hover:text-[#111820]"
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              ))}
            </nav>
          </div>

          <div className="hidden lg:flex items-center gap-5">
            <Link
              to="/admin"
              className="text-sm font-medium text-[#111820] hover:text-[#0F4477] transition-colors"
            >
              Staff Sign In
            </Link>
            <Link
              to="/get-involved"
              className="rounded-full bg-[#0F4477] px-6 py-2.5 text-sm font-medium text-white hover:bg-[#0B335A] transition-colors"
            >
              Get Involved
            </Link>
          </div>

          <button
            type="button"
            onClick={() => setMenuOpen((v) => !v)}
            className="lg:hidden rounded-full border border-[#E2E8EE] p-2.5 text-[#111820] hover:bg-[#F7F9FB]"
            aria-expanded={menuOpen}
            aria-label={menuOpen ? "Close menu" : "Open menu"}
          >
            {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {menuOpen && (
          <nav
            className="lg:hidden border-t border-[#E2E8EE] bg-white px-4 py-5 space-y-1.5"
            aria-label="Mobile navigation"
          >
            {PUBLIC_NAV.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => setMenuOpen(false)}
                className={({ isActive }) =>
                  `block rounded-lg px-3.5 py-2.5 text-sm font-medium ${
                    isNavActive(item.to, isActive)
                      ? "bg-[#EBF2F9] text-[#0F4477]"
                      : "text-[#111820] hover:bg-[#F7F9FB]"
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
            <div className="pt-3 mt-3 border-t border-[#E2E8EE] flex flex-col gap-2">
              <Link
                to="/get-involved"
                onClick={() => setMenuOpen(false)}
                className="block rounded-full bg-[#0F4477] px-4 py-2.5 text-center text-sm font-medium text-white hover:bg-[#0B335A]"
              >
                Get Involved
              </Link>
              <div className="grid grid-cols-2 gap-2">
                <Link
                  to="/admin"
                  onClick={() => setMenuOpen(false)}
                  className="block rounded-full border border-[#E2E8EE] px-3 py-2 text-center text-xs font-medium text-[#111820] hover:bg-[#F7F9FB]"
                >
                  Staff Sign In
                </Link>
                <Link
                  to="/field"
                  onClick={() => setMenuOpen(false)}
                  className="block rounded-full border border-[#E2E8EE] px-3 py-2 text-center text-xs font-medium text-[#111820] hover:bg-[#F7F9FB]"
                >
                  Field App
                </Link>
              </div>
            </div>
          </nav>
        )}
      </header>

      <main id="main-content" className="flex-1">
        <Outlet />
      </main>

      <footer className="border-t border-[#E2E8EE] bg-white text-sm text-[#4E5D6C]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-6 py-10 md:flex-row md:items-center md:justify-between">
            <Link to="/" aria-label="SRCA Home" className="shrink-0">
              <SrcaLogo variant="full" tone="color" className="h-8 w-auto" />
            </Link>

            <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
              <Link to="/work" className="hover:text-[#111820] transition-colors">Our Work</Link>
              <Link to="/impact-map" className="hover:text-[#111820] transition-colors">Impact</Link>
              <Link to="/businesses" className="hover:text-[#111820] transition-colors">Businesses</Link>
              <Link to="/university-board" className="hover:text-[#111820] transition-colors">Universities</Link>
              <Link to="/accountability" className="hover:text-[#111820] transition-colors">Accountability</Link>
              <Link to="/about" className="hover:text-[#111820] transition-colors">About</Link>
              <Link to="/contact" className="hover:text-[#111820] transition-colors">Contact</Link>
              <Link to="/privacy" className="hover:text-[#111820] transition-colors">Privacy</Link>
              <span className="hidden sm:inline-block h-4 w-px bg-[#E2E8EE]" aria-hidden="true" />
              <Link
                to="/contact"
                className="font-medium text-[#0F4477] hover:underline"
              >
                contact@solomonriseandcare.com
              </Link>
            </div>
          </div>

          <div className="flex flex-col gap-3 border-t border-[#E2E8EE] py-6 text-xs text-[#4E5D6C] sm:flex-row sm:items-center sm:justify-between">
            <p>© 2026 Solomon Rise &amp; Care Association. All rights reserved.</p>
            <div className="flex flex-wrap items-center gap-4">
              <span>Charitable Trust CT 134 of 2026 · Honiara, Solomon Islands</span>
              <span className="h-3.5 w-px bg-[#E2E8EE]" aria-hidden="true" />
              <Link to="/field" className="hover:text-[#111820] hover:underline">
                Field App
              </Link>
              <Link to="/admin" className="hover:text-[#111820] hover:underline">
                Staff Portal
              </Link>
            </div>
          </div>
        </div>
      </footer>

      <CookieConsentBanner />
    </div>
  );
}
