import { useEffect, useState } from "react";
import { Link, NavLink, Outlet, useLocation } from "react-router-dom";
import { Menu, X } from "lucide-react";
import { SrcaLogo } from "../components/brand/SrcaLogo";
import { CookieConsentBanner } from "../components/public/CookieConsentBanner";

const PUBLIC_NAV = [
  { to: "/", label: "Home", end: true },
  { to: "/work", label: "Our Work", end: false },
  { to: "/accountability", label: "Accountability", end: false },
  { to: "/about", label: "About", end: false },
  { to: "/donate", label: "Donate", end: false }
];

export function PublicLayout() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { pathname } = useLocation();
  const isHome = pathname === "/";

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (typeof window === "undefined") return undefined;
    const onScroll = () => {
      setScrolled(window.scrollY > 48);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const solidHeader = !isHome || scrolled || menuOpen;

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF7F0] text-[#111820]">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-full focus:bg-[#E5B93C] focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-[#0B2844]"
      >
        Skip to main content
      </a>

      <header
        className={`${
          isHome ? "fixed inset-x-0 top-0" : "sticky top-0"
        } z-30 transition-colors duration-300 ${
          solidHeader
            ? "border-b border-white/12 bg-[#0B2844]/96 backdrop-blur-md shadow-md"
            : "border-b border-transparent bg-gradient-to-b from-[#071B2E]/75 via-[#071B2E]/35 to-transparent"
        }`}
      >
        <div className="mx-auto flex h-20 max-w-7xl 2xl:max-w-[90rem] items-center justify-between px-4 sm:px-6 lg:px-8 xl:px-12">
          <div className="flex items-center gap-8 xl:gap-12">
            <Link to="/" aria-label="SRCA Home" className="shrink-0">
              <SrcaLogo variant="full" tone="white" className="h-10 w-auto" />
            </Link>

            <nav className="hidden lg:flex items-center gap-7 xl:gap-9" aria-label="Primary navigation">
              {PUBLIC_NAV.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  className={({ isActive }) =>
                    `inline-flex min-h-[44px] items-center text-sm font-medium transition-colors border-b-2 ${
                      isActive
                        ? "border-[#E5B93C] text-white"
                        : "border-transparent text-white/85 hover:text-white"
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              ))}
            </nav>
          </div>

          <div className="hidden lg:flex items-center gap-3">
            <Link
              to="/admin"
              className="inline-flex min-h-[40px] items-center rounded-full border border-white/25 bg-white/10 px-4 py-2 text-xs font-semibold text-white hover:bg-white/20 transition-colors"
            >
              Staff
            </Link>
            <Link
              to="/get-involved"
              className="inline-flex min-h-[44px] items-center rounded-full bg-[#E5B93C] px-6 py-2.5 text-sm font-semibold text-[#0B2844] hover:bg-[#F0C853] transition-colors shadow-xs"
            >
              Get Involved
            </Link>
          </div>

          <button
            type="button"
            onClick={() => setMenuOpen((v) => !v)}
            className="lg:hidden inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full border border-white/25 bg-white/10 p-2.5 text-white hover:bg-white/20 transition-colors"
            aria-expanded={menuOpen}
            aria-label={menuOpen ? "Close menu" : "Open menu"}
          >
            {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {menuOpen && (
          <nav
            className="lg:hidden border-t border-white/12 bg-[#0B2844] px-4 py-5 space-y-1.5"
            aria-label="Mobile navigation"
          >
            {PUBLIC_NAV.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={() => setMenuOpen(false)}
                className={({ isActive }) =>
                  `flex min-h-[44px] items-center rounded-lg px-3.5 py-2.5 text-sm font-medium ${
                    isActive
                      ? "bg-white/12 text-[#E5B93C]"
                      : "text-white/90 hover:bg-white/8 hover:text-white"
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
            <div className="pt-3 mt-3 border-t border-white/12 flex flex-col gap-2.5">
              <Link
                to="/get-involved"
                onClick={() => setMenuOpen(false)}
                className="flex min-h-[44px] items-center justify-center rounded-full bg-[#E5B93C] px-4 py-2.5 text-center text-sm font-semibold text-[#0B2844] hover:bg-[#F0C853]"
              >
                Get Involved
              </Link>
              <Link
                to="/admin"
                onClick={() => setMenuOpen(false)}
                className="flex min-h-[44px] items-center justify-center rounded-full border border-white/25 bg-white/10 px-4 py-2.5 text-center text-sm font-medium text-white hover:bg-white/18"
              >
                Staff Portal
              </Link>
            </div>
          </nav>
        )}
      </header>

      <main id="main-content" className="flex-1">
        <Outlet />
      </main>

      <footer className="bg-transparent text-sm text-white/80">
        {/* Organic Pacific Horizon Curve into Deep Lagoon Navy */}
        <div className="w-full overflow-hidden leading-none" aria-hidden="true">
          <svg
            viewBox="0 0 1440 36"
            preserveAspectRatio="none"
            className="block h-7 sm:h-9 w-full"
          >
            <path
              d="M0,18 C360,38 1080,-4 1440,18 L1440,36 L0,36 Z"
              fill="#0B2844"
            />
          </svg>
        </div>

        {/* Crisp 3-Color Pacific Accent Rule (Ocean Blue -> Forest Emerald -> Sun Gold) */}
        <div className="grid grid-cols-3 h-[3px] w-full" aria-hidden="true">
          <div className="bg-[#0F4477]" />
          <div className="bg-[#175C3E]" />
          <div className="bg-[#D49A22]" />
        </div>

        <div className="bg-[#0B2844]">
          <div className="mx-auto max-w-7xl 2xl:max-w-[90rem] px-4 sm:px-6 lg:px-8 xl:px-12">
            <div className="flex flex-col gap-6 py-11 md:flex-row md:items-center md:justify-between">
              <Link to="/" aria-label="SRCA Home" className="shrink-0">
                <SrcaLogo variant="full" tone="white" className="h-9 w-auto" />
              </Link>

              <div className="flex flex-wrap items-center gap-x-6 gap-y-2.5 text-white/80">
                <Link to="/work" className="hover:text-white transition-colors">Our Work</Link>
                <Link to="/impact-map" className="hover:text-white transition-colors">Impact</Link>
                <Link to="/businesses" className="hover:text-white transition-colors">Businesses</Link>
                <Link to="/university-board" className="hover:text-white transition-colors">Universities</Link>
                <Link to="/accountability" className="hover:text-white transition-colors">Accountability</Link>
                <Link to="/about" className="hover:text-white transition-colors">About</Link>
                <Link to="/donate" className="hover:text-white transition-colors">Donate</Link>
                <Link to="/contact" className="hover:text-white transition-colors">Contact</Link>
                <Link to="/privacy" className="hover:text-white transition-colors">Privacy</Link>
                <span className="hidden sm:inline-block h-4 w-px bg-white/20" aria-hidden="true" />
                <Link
                  to="/contact"
                  className="font-medium text-[#E5B93C] hover:text-[#F0C853] hover:underline"
                >
                  contact@solomonriseandcare.com
                </Link>
              </div>
            </div>

            <div className="flex flex-col gap-3 border-t border-white/15 py-6 text-xs text-white/70 sm:flex-row sm:items-center sm:justify-between">
              <p>© 2026 Solomon Rise &amp; Care Association. All rights reserved.</p>
              <div className="flex flex-wrap items-center gap-4">
                <span>Charitable Trust CT 134 of 2026 · Honiara, Solomon Islands</span>
                <span className="h-3.5 w-px bg-white/20" aria-hidden="true" />
                <Link to="/field" className="text-white/85 hover:text-white hover:underline">
                  Field App
                </Link>
                <Link to="/admin" className="text-white/85 hover:text-white hover:underline">
                  Staff Portal
                </Link>
              </div>
            </div>
          </div>
        </div>
      </footer>

      <CookieConsentBanner />
    </div>
  );
}
