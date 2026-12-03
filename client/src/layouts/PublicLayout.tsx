import { useEffect, useRef, useState } from "react";
import { Link, NavLink, Outlet, useLocation } from "react-router-dom";
import { Heart, Lock, Menu, X } from "lucide-react";
import { SrcaLogo } from "../components/brand/SrcaLogo";
import { CookieConsentBanner } from "../components/public/CookieConsentBanner";
import { FooterDualWave } from "../components/ui/MotionPrimitives";

const PUBLIC_NAV = [
  { to: "/", label: "Home", end: true, activeBorder: "border-[#0D4F8B]", hoverBorder: "hover:border-[#0D4F8B]/60" },
  { to: "/work", label: "Our Work", end: false, activeBorder: "border-[#136F4A]", hoverBorder: "hover:border-[#136F4A]/60" },
  { to: "/impact-map", label: "Impact", end: false, activeBorder: "border-[#D49A00]", hoverBorder: "hover:border-[#F5C423]" },
  { to: "/accountability", label: "Accountability", end: false, activeBorder: "border-[#B83B28]", hoverBorder: "hover:border-[#B83B28]/60" },
  { to: "/about", label: "About", end: false, activeBorder: "border-[#B83B28]", hoverBorder: "hover:border-[#B83B28]/60" },
  { to: "/get-involved", label: "Get Involved", end: false, activeBorder: "border-[#136F4A]", hoverBorder: "hover:border-[#136F4A]/60" }
];

export function PublicLayout() {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement | null>(null);
  const { pathname } = useLocation();

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!menuOpen) return undefined;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        setMenuOpen(false);
        window.setTimeout(() => menuButtonRef.current?.focus(), 0);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [menuOpen]);

  return (
    <div className="min-h-screen flex flex-col bg-[#F8F4E8] text-[#162636]">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-full focus:bg-[#F5C423] focus:px-4 focus:py-2 focus:text-sm focus:font-bold focus:text-[#0E2A47]"
      >
        Skip to main content
      </a>

      <header className="sticky top-0 z-30 border-b border-[#E3E7EC] bg-white">
        <div className="mx-auto flex h-[74px] sm:h-[84px] max-w-7xl 2xl:max-w-[90rem] items-center justify-between gap-4 px-4 sm:px-6 lg:px-8 xl:px-12">
          <Link to="/" aria-label="SRCA Home" className="shrink-0">
            <SrcaLogo variant="full" tone="color" className="h-10 sm:h-11 w-auto" />
          </Link>

          <div className="hidden lg:flex items-center gap-6 xl:gap-8">
            <nav className="flex items-center gap-5 xl:gap-7" aria-label="Primary navigation">
              {PUBLIC_NAV.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  className={({ isActive }) =>
                    `inline-flex h-[84px] items-center border-b-[3px] text-[0.94rem] font-bold transition-colors ${
                      isActive
                        ? `${item.activeBorder} text-[#0E2A47]`
                        : `border-transparent text-[#526273] hover:text-[#0E2A47] ${item.hoverBorder}`
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              ))}
            </nav>

            <Link
              to="/donate"
              className="inline-flex min-h-[44px] shrink-0 items-center gap-2 rounded-full bg-[#F5C423] px-6 py-2.5 text-sm font-extrabold text-[#0E2A47] hover:bg-[#E5A910] transition-colors shadow-xs"
            >
              <Heart className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Donate</span>
            </Link>
          </div>

          <div className="lg:hidden flex items-center gap-2">
            <Link
              to="/donate"
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full bg-[#F5C423] px-4 py-2 text-xs font-extrabold text-[#0E2A47] hover:bg-[#E5A910] transition-colors shadow-2xs"
            >
              <Heart className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>Donate</span>
            </Link>
            <button
              ref={menuButtonRef}
              type="button"
              onClick={() => setMenuOpen((v) => !v)}
              className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full border border-[#E3E7EC] bg-white p-2.5 text-[#0E2A47] hover:bg-[#F8F4E8] transition-colors cursor-pointer"
              aria-expanded={menuOpen}
              aria-controls="mobile-primary-nav"
              aria-label={menuOpen ? "Close menu" : "Open menu"}
            >
              {menuOpen ? (
                <X className="h-5 w-5" aria-hidden="true" />
              ) : (
                <Menu className="h-5 w-5" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        {menuOpen && (
          <nav
            id="mobile-primary-nav"
            className="lg:hidden border-t border-[#E3E7EC] bg-white px-4 py-5 space-y-1.5 shadow-md"
            aria-label="Mobile navigation"
          >
            {PUBLIC_NAV.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={() => setMenuOpen(false)}
                className={({ isActive }) =>
                  `flex min-h-[44px] items-center rounded-lg px-3.5 py-2.5 text-sm font-bold ${
                    isActive
                      ? "bg-[#E8F2FC] text-[#0D4F8B]"
                      : "text-[#162636] hover:bg-[#F8F4E8]"
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
            <div className="pt-3 mt-3 border-t border-[#E3E7EC] flex flex-col gap-2.5">
              <Link
                to="/donate"
                onClick={() => setMenuOpen(false)}
                className="flex min-h-[46px] items-center justify-center gap-2 rounded-full bg-[#F5C423] px-4 py-2.5 text-center text-sm font-extrabold text-[#0E2A47] hover:bg-[#E5A910]"
              >
                <Heart className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Donate</span>
              </Link>
              <div className="grid grid-cols-2 gap-2">
                <Link
                  to="/field"
                  onClick={() => setMenuOpen(false)}
                  className="flex min-h-[44px] items-center justify-center rounded-full border border-[#E3E7EC] bg-[#F2F5F8] px-4 py-2.5 text-center text-sm font-semibold text-[#0E2A47] hover:bg-[#E8F2FC]"
                >
                  Field App
                </Link>
                <Link
                  to="/admin"
                  onClick={() => setMenuOpen(false)}
                  className="flex min-h-[44px] items-center justify-center rounded-full border border-[#E3E7EC] bg-[#F2F5F8] px-4 py-2.5 text-center text-sm font-semibold text-[#0E2A47] hover:bg-[#E8F2FC]"
                >
                  Staff Portal
                </Link>
              </div>
            </div>
          </nav>
        )}
      </header>

      <main id="main-content" tabIndex={-1} className="flex-1">
        <Outlet />
      </main>

      <footer className="relative z-10 -mt-9 bg-transparent text-sm text-[#D8E5F0]">
        <FooterDualWave />

        <div className="bg-[#0E2A47]">
          <div className="mx-auto max-w-7xl 2xl:max-w-[90rem] px-4 pt-12 pb-8 sm:px-6 lg:px-8 xl:px-12">
            <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-[1.4fr_0.85fr_0.95fr_1.2fr]">
              <div className="space-y-3">
                <Link to="/" aria-label="SRCA Home" className="inline-block">
                  <SrcaLogo variant="full" tone="white" className="h-10 w-auto" />
                </Link>
                <p className="max-w-xs text-xs leading-relaxed text-[#B9CBE0]">
                  Advancing education, clean water, safe homes, and local livelihoods across the
                  Solomon Islands with local Church and community leadership.
                </p>
                <p className="text-[11px] font-medium text-[#B9CBE0]">
                  Charitable Trust CT 134 of 2026 (Honiara) · U.S. 501(c)(3) Partner: Orchard
                  Charities (EIN 87-1167341)
                </p>
              </div>

              <div>
                <h2 className="text-xs font-extrabold uppercase tracking-[0.14em] text-white">
                  Explore
                </h2>
                <div className="mt-2 mb-2 h-[2px] w-6 rounded-full bg-[#F5C423]" aria-hidden="true" />
                <ul className="text-xs font-medium text-[#D8E5F0]">
                  <li><Link to="/work" className="inline-flex min-h-[44px] items-center hover:text-white transition-colors">Our Work</Link></li>
                  <li><Link to="/impact-map" className="inline-flex min-h-[44px] items-center hover:text-white transition-colors">Impact Map</Link></li>
                  <li><Link to="/businesses" className="inline-flex min-h-[44px] items-center hover:text-white transition-colors">Our Businesses</Link></li>
                  <li><Link to="/accountability" className="inline-flex min-h-[44px] items-center hover:text-white transition-colors">Accountability</Link></li>
                  <li><Link to="/about" className="inline-flex min-h-[44px] items-center hover:text-white transition-colors">About SRCA</Link></li>
                </ul>
              </div>

              <div>
                <h2 className="text-xs font-extrabold uppercase tracking-[0.14em] text-white">
                  Take Action
                </h2>
                <div className="mt-2 mb-2 h-[2px] w-6 rounded-full bg-[#F5C423]" aria-hidden="true" />
                <ul className="text-xs font-medium text-[#D8E5F0]">
                  <li><Link to="/get-involved" className="inline-flex min-h-[44px] items-center hover:text-white transition-colors">Ways to Partner</Link></li>
                  <li><Link to="/donate" className="inline-flex min-h-[44px] items-center hover:text-white transition-colors">Donate</Link></li>
                  <li><Link to="/university-board" className="inline-flex min-h-[44px] items-center hover:text-white transition-colors">University Board</Link></li>
                  <li><Link to="/contact" className="inline-flex min-h-[44px] items-center hover:text-white transition-colors">Contact Us</Link></li>
                  <li><Link to="/privacy" className="inline-flex min-h-[44px] items-center hover:text-white transition-colors">Privacy Policy</Link></li>
                </ul>
              </div>

              <div>
                <h2 className="text-xs font-extrabold uppercase tracking-[0.14em] text-white">
                  Contact
                </h2>
                <div className="mt-2 mb-4 h-[2px] w-6 rounded-full bg-[#F5C423]" aria-hidden="true" />
                <div className="space-y-2 text-xs text-[#D8E5F0]">
                  <p>Ace Compound, Honiara · Guadalcanal</p>
                  <p>
                    <Link
                      to="/contact"
                      className="inline-flex min-h-[44px] items-center font-semibold text-[#F5C423] hover:text-[#FFE071] hover:underline"
                    >
                      contact@solomonriseandcare.com
                    </Link>
                  </p>
                  <div className="pt-1 flex flex-wrap items-center gap-3">
                    <Link
                      to="/field"
                      className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-white/20 bg-white/8 px-4 py-2 text-xs font-semibold text-white hover:bg-white/16 transition-colors"
                    >
                      Field App
                    </Link>
                    <Link
                      to="/admin"
                      className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-white/20 bg-white/8 px-4 py-2 text-xs font-semibold text-white hover:bg-white/16 transition-colors"
                    >
                      <Lock className="h-3.5 w-3.5 text-[#F5C423]" aria-hidden="true" />
                      <span>Staff Portal</span>
                    </Link>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-10 flex flex-col gap-3 border-t border-white/15 pt-6 text-xs text-[#B9CBE0] sm:flex-row sm:items-center sm:justify-between">
              <p>© 2026 Solomon Rise &amp; Care Association. All rights reserved.</p>
              <nav aria-label="Legal and accessibility links" className="flex flex-wrap items-center gap-x-4 gap-y-1">
                <Link to="/accessibility" className="inline-flex min-h-[44px] items-center hover:text-white underline-offset-2 hover:underline">
                  Accessibility (WCAG 2.2 AA)
                </Link>
                <Link to="/privacy" className="inline-flex min-h-[44px] items-center hover:text-white underline-offset-2 hover:underline">
                  Privacy &amp; Consent
                </Link>
                <Link to="/terms" className="inline-flex min-h-[44px] items-center hover:text-white underline-offset-2 hover:underline">
                  Terms &amp; Disclaimers
                </Link>
              </nav>
            </div>
          </div>

          {/* Subtle repeating Solomon woven chevron & diamond-inlay trim along footer base */}
          <div className="h-4 w-full overflow-hidden text-[#4FB8F0]/25" aria-hidden="true">
            <svg className="h-full w-full" preserveAspectRatio="none">
              <defs>
                <pattern id="srcaFooterWeave" width="32" height="16" patternUnits="userSpaceOnUse">
                  <path
                    d="M0 12 L8 4 L16 12 L24 4 L32 12"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.2"
                  />
                  <path
                    d="M16 5 L18.5 8 L16 11 L13.5 8 Z"
                    fill="#F5C423"
                    fillOpacity="0.42"
                  />
                </pattern>
              </defs>
              <rect width="100%" height="100%" fill="url(#srcaFooterWeave)" />
            </svg>
          </div>
        </div>
      </footer>

      <CookieConsentBanner />
    </div>
  );
}
