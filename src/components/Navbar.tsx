import React, { useState } from 'react';

interface NavbarProps {
  onNavigate: (targetId: string) => void;
  depthRef: React.RefObject<HTMLSpanElement | null>;
  zoneRef: React.RefObject<HTMLSpanElement | null>;
}

const NAV_ITEMS = [
  { label: 'Explore', target: '#explore' },
  { label: 'Marine Life', target: '#marine-life' },
  { label: 'Deep Sea', target: '#deep-sea' },
  { label: 'Conservation', target: '#conservation' },
];

export const Navbar: React.FC<NavbarProps> = ({ onNavigate, depthRef, zoneRef }) => {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLink = (target: string) => {
    setMobileOpen(false);
    onNavigate(target);
  };

  return (
    <header className="fixed inset-x-0 top-0 z-40 transition-colors duration-300">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 sm:px-8 sm:py-5">
        {/* Brand */}
        <button
          type="button"
          onClick={() => handleLink('#explore')}
          className="group flex items-baseline gap-3 text-left focus:outline-none"
        >
          <span className="font-display text-2xl tracking-[0.22em] text-white transition-colors group-hover:text-[#75D9E8]">
            NAÏADE
          </span>
          <span className="hidden font-mono text-[10px] tracking-[0.26em] text-[#75D9E8]/70 sm:inline">
            THE DEEP END
          </span>
        </button>

        {/* Live Depth Telemetry (updated directly via refs in RAF) */}
        <div className="hidden items-center gap-2.5 rounded-full border border-white/10 bg-[#031B2B]/40 px-3.5 py-1.5 backdrop-blur-md lg:flex">
          <span className="h-1.5 w-1.5 rounded-full bg-[#75D9E8]" />
          <span
            ref={depthRef}
            className="font-mono text-[11px] tracking-[0.18em] text-[#B4E5DC]"
          >
            0m
          </span>
          <span className="text-white/25">·</span>
          <span
            ref={zoneRef}
            className="font-mono text-[10px] tracking-[0.2em] text-white/70"
          >
            EPIPELAGIC SURFACE
          </span>
        </div>

        {/* Desktop Links */}
        <nav className="hidden items-center gap-7 md:flex" aria-label="Primary navigation">
          {NAV_ITEMS.map((item) => (
            <button
              key={item.label}
              type="button"
              onClick={() => handleLink(item.target)}
              className="text-xs font-medium tracking-[0.16em] text-white/75 uppercase transition-colors hover:text-[#75D9E8]"
            >
              {item.label}
            </button>
          ))}
        </nav>

        {/* Right CTA + Mobile Menu Toggle */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => handleLink('#marine-life')}
            className="hidden rounded-full border border-[#75D9E8]/40 bg-[#062C43]/55 px-5 py-2 text-[11px] font-medium tracking-[0.2em] text-white uppercase backdrop-blur-md transition-all hover:border-[#75D9E8] hover:bg-[#087E8B]/50 sm:inline-flex"
          >
            EXPLORE NOW
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-[#031B2B]/50 text-white backdrop-blur-md md:hidden"
            aria-label="Toggle navigation menu"
            aria-expanded={mobileOpen}
          >
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
              {mobileOpen ? (
                <path d="M3 3L13 13M13 3L3 13" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
              ) : (
                <path d="M2 5H14M2 11H14" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
              )}
            </svg>
          </button>
        </div>
      </div>

      {/* Mobile Dropdown */}
      {mobileOpen && (
        <div className="border-t border-white/10 bg-[#031B2B]/92 px-6 py-6 backdrop-blur-xl md:hidden">
          <div className="flex flex-col gap-4">
            {NAV_ITEMS.map((item) => (
              <button
                key={item.label}
                type="button"
                onClick={() => handleLink(item.target)}
                className="text-left text-sm tracking-[0.18em] text-white/85 uppercase hover:text-[#75D9E8]"
              >
                {item.label}
              </button>
            ))}
            <button
              type="button"
              onClick={() => handleLink('#marine-life')}
              className="mt-2 w-full rounded-full border border-[#75D9E8]/45 bg-[#087E8B]/40 py-2.5 text-xs tracking-[0.2em] text-white uppercase"
            >
              EXPLORE NOW
            </button>
          </div>
        </div>
      )}
    </header>
  );
};
