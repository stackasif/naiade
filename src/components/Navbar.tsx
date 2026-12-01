import React, { useEffect, useState } from 'react';

interface NavbarProps {
  onNavigate: (targetId: string) => void;
}

const NAV_ITEMS = [
  { label: 'About', target: '#about' },
  { label: 'Themes', target: '#key-themes' },
  { label: 'Programme', target: '#programme' },
  { label: 'Matchmaking', target: '#b2b-matchmaking' },
  { label: 'Sponsors', target: '#sponsors-exhibition' },
  { label: 'Venue', target: '#venue' },
  { label: 'Contact', target: '#contact' },
];

export const Navbar: React.FC<NavbarProps> = ({ onNavigate }) => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      const next = window.scrollY > 40;
      setScrolled((prev) => (prev !== next ? next : prev));
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleLink = (target: string) => {
    setMobileOpen(false);
    onNavigate(target);
  };

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 h-18 transition-all duration-300 ${
        scrolled || mobileOpen
          ? 'border-b border-white/10 bg-[#061827]/88 backdrop-blur-md'
          : 'bg-transparent'
      }`}
    >
      <div className="mx-auto flex h-full max-w-7xl items-center justify-between gap-4 px-5 sm:px-8">
        {/* LEFT — Short Unique Logo */}
        <button
          type="button"
          onClick={() => handleLink('#hero')}
          className="group flex shrink-0 items-center gap-2.5 text-left focus:outline-none"
        >
          <svg
            width="28"
            height="28"
            viewBox="0 0 36 36"
            fill="none"
            className="shrink-0 text-white transition-colors group-hover:text-[#02D8E9]"
            aria-hidden="true"
          >
            <circle cx="18" cy="18" r="16" stroke="currentColor" strokeOpacity="0.35" strokeWidth="1.2" />
            <path
              d="M7 16C10.5 13 14 13 18 16C22 19 25.5 19 29 16"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
            />
            <path
              d="M7 21C10.5 18 14 18 18 21C22 24 25.5 24 29 21"
              stroke="#02D8E9"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
          </svg>
          <div className="leading-none">
            <span className="font-display block text-xs font-semibold tracking-[0.18em] text-white uppercase whitespace-nowrap">
              AQUA &apos;27
            </span>
            <span className="mt-0.5 block font-mono text-[8px] tracking-[0.2em] text-[#75D9E8] uppercase whitespace-nowrap">
              GLOBAL CONF.
            </span>
          </div>
        </button>

        {/* CENTER — Short, Balanced Navigation Links */}
        <nav
          className="hidden items-center justify-center gap-4 lg:flex xl:gap-6"
          aria-label="Conference sections"
        >
          {NAV_ITEMS.map((item) => (
            <button
              key={item.target}
              type="button"
              onClick={() => handleLink(item.target)}
              className="text-[11px] font-medium tracking-[0.12em] text-white/80 uppercase whitespace-nowrap transition-colors hover:text-[#02D8E9]"
            >
              {item.label}
            </button>
          ))}
        </nav>

        {/* RIGHT — Compact CTA + Mobile Toggle */}
        <div className="flex shrink-0 items-center gap-2.5">
          <button
            type="button"
            onClick={() => handleLink('#register-interest')}
            className="hidden border border-white/35 bg-transparent px-3 py-1.5 text-[10px] font-medium tracking-[0.14em] text-white uppercase whitespace-nowrap transition-all hover:border-[#02D8E9] hover:bg-[#02D8E9] hover:text-[#061827] sm:inline-flex"
          >
            REGISTER INTEREST
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex h-8 w-8 items-center justify-center border border-white/25 text-white lg:hidden"
            aria-label="Toggle navigation menu"
            aria-expanded={mobileOpen}
          >
            <svg width="15" height="15" viewBox="0 0 18 18" fill="none">
              {mobileOpen ? (
                <path
                  d="M4 4L14 14M14 4L4 14"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                />
              ) : (
                <path
                  d="M2.5 5.5H15.5M2.5 9H15.5M2.5 12.5H15.5"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                />
              )}
            </svg>
          </button>
        </div>
      </div>

      {/* Mobile & Tablet Drawer */}
      {mobileOpen && (
        <div className="border-b border-white/10 bg-[#061827]/96 px-6 py-6 backdrop-blur-xl lg:hidden">
          <div className="mx-auto flex max-w-xl flex-col gap-3">
            {NAV_ITEMS.map((item) => (
              <button
                key={item.target}
                type="button"
                onClick={() => handleLink(item.target)}
                className="border-b border-white/8 pb-2 text-left text-xs font-medium tracking-[0.14em] text-white/85 uppercase transition-colors hover:text-[#02D8E9]"
              >
                {item.label}
              </button>
            ))}
            <button
              type="button"
              onClick={() => handleLink('#register-interest')}
              className="mt-2 w-full bg-[#02D8E9] py-2.5 text-[11px] font-semibold tracking-[0.14em] text-[#061827] uppercase transition-colors hover:bg-[#75D9E8]"
            >
              REGISTER INTEREST
            </button>
          </div>
        </div>
      )}
    </header>
  );
};
