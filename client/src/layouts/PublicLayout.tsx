import { useState } from "react";
import { Link, NavLink, Outlet } from "react-router-dom";
import { Menu, X } from "lucide-react";
import { SrcaLogo } from "../components/brand/SrcaLogo";
import { CookieConsentBanner } from "../components/public/CookieConsentBanner";

const PUBLIC_NAV = [
  { to: "/work", label: "Our Work" },
  { to: "/impact-map", label: "Impact Map" },
  { to: "/businesses", label: "Businesses" },
  { to: "/accountability", label: "Accountability" },
  { to: "/university-board", label: "University Board" },
  { to: "/about", label: "About" }
];

export function PublicLayout() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#141615]">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-md focus:bg-[#0E5A58] focus:px-4 focus:py-2 focus:text-white"
      >
        Skip to main content
      </a>

      {/* Compact prototype surface bar */}
      <div className="border-b border-[#DCDFD9] bg-[#F7F7F5] text-xs text-[#4B5552]">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-1.5 sm:px-6">
          <span>SRCA Platform Prototype · Low-bandwidth build (&lt;1 MB)</span>
          <div className="flex items-center gap-4">
            <Link to="/prototypes" className="font-medium text-[#0E5A58] hover:underline">
              UI Options (3 Designs)
            </Link>
            <Link to="/field" className="hover:text-[#141615] hover:underline">
              Field PWA
            </Link>
            <Link to="/admin" className="hover:text-[#141615] hover:underline">
              Staff Admin
            </Link>
          </div>
        </div>
      </div>

      <header className="sticky top-0 z-30 border-b border-[#DCDFD9] bg-white/95 backdrop-blur-xs">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
          <Link to="/" aria-label="SRCA Home">
            <SrcaLogo variant="full" tone="color" className="h-9 w-auto" />
          </Link>

          <nav className="hidden lg:flex items-center gap-6" aria-label="Primary navigation">
            {PUBLIC_NAV.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `text-sm font-medium transition-colors ${
                    isActive ? "text-[#0E5A58]" : "text-[#4B5552] hover:text-[#141615]"
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
            <Link
              to="/get-involved"
              className="rounded-md bg-[#0E5A58] px-4 py-2 text-sm font-medium text-white hover:bg-[#0A4341] transition-colors"
            >
              Get Involved
            </Link>
          </nav>

          <button
            type="button"
            onClick={() => setMenuOpen((v) => !v)}
            className="lg:hidden rounded-md border border-[#DCDFD9] p-2 text-[#141615]"
            aria-expanded={menuOpen}
            aria-label={menuOpen ? "Close menu" : "Open menu"}
          >
            {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {menuOpen && (
          <nav
            className="lg:hidden border-t border-[#DCDFD9] bg-white px-4 py-4 space-y-2"
            aria-label="Mobile navigation"
          >
            {PUBLIC_NAV.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => setMenuOpen(false)}
                className="block rounded-md px-3 py-2 text-sm font-medium text-[#141615] hover:bg-[#F7F7F5]"
              >
                {item.label}
              </NavLink>
            ))}
            <Link
              to="/get-involved"
              onClick={() => setMenuOpen(false)}
              className="block rounded-md bg-[#0E5A58] px-3 py-2 text-center text-sm font-medium text-white"
            >
              Get Involved
            </Link>
          </nav>
        )}
      </header>

      <main id="main-content" className="flex-1">
        <Outlet />
      </main>

      <footer className="border-t border-[#DCDFD9] bg-[#F7F7F5] py-10 text-sm text-[#4B5552]">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 sm:grid-cols-4 sm:px-6">
          <div className="sm:col-span-2">
            <SrcaLogo variant="full" tone="black" className="h-8 w-auto" />
            <p className="mt-3 max-w-md">
              Charitable association founded in 2025 serving communities across the Solomon Islands
              through education, basic human needs, and local enterprise.
            </p>
            <p className="mt-2 text-xs">Primary contact: Samuel Kere · Honiara &amp; U.S. Board</p>
          </div>
          <div>
            <p className="font-semibold text-[#141615]">Explore</p>
            <ul className="mt-2 space-y-1.5">
              <li><Link to="/work" className="hover:underline">Our Work</Link></li>
              <li><Link to="/impact-map" className="hover:underline">Impact Map</Link></li>
              <li><Link to="/businesses" className="hover:underline">Our Businesses</Link></li>
              <li><Link to="/accountability" className="hover:underline">Accountability</Link></li>
            </ul>
          </div>
          <div>
            <p className="font-semibold text-[#141615]">Connect</p>
            <ul className="mt-2 space-y-1.5">
              <li><Link to="/get-involved" className="hover:underline">Get Involved</Link></li>
              <li><Link to="/university-board" className="hover:underline">University Board</Link></li>
              <li><Link to="/contact" className="hover:underline">Contact Us</Link></li>
              <li><Link to="/privacy" className="hover:underline">Privacy Policy</Link></li>
            </ul>
          </div>
        </div>
      </footer>

      <CookieConsentBanner />
    </div>
  );
}
