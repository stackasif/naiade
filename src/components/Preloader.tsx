import React, { useEffect, useState } from 'react';

interface PreloaderProps {
  onComplete: () => void;
}

export const Preloader: React.FC<PreloaderProps> = ({ onComplete }) => {
  const [progress, setProgress] = useState(0);
  const [fading, setFading] = useState(false);

  useEffect(() => {
    let rafId = 0;
    const start = performance.now();
    const duration = 1150;

    const tick = (now: number) => {
      const elapsed = now - start;
      const pct = Math.min(100, Math.round((elapsed / duration) * 100));
      setProgress(pct);

      if (pct < 100) {
        rafId = requestAnimationFrame(tick);
      } else {
        setFading(true);
        window.setTimeout(onComplete, 450);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [onComplete]);

  return (
    <div
      className={`fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#061827] px-6 text-center transition-opacity duration-500 ${
        fading ? 'pointer-events-none opacity-0' : 'opacity-100'
      }`}
      aria-label="Loading Global Aquaculture 2027 Conference"
    >
      <div
        className="pointer-events-none absolute inset-0 opacity-45"
        style={{
          background:
            'radial-gradient(circle at 50% 44%, rgba(2, 216, 233, 0.16), rgba(6, 24, 39, 0) 62%)',
        }}
      />

      {/* Subtle swimming fish */}
      <div className="relative mb-6 flex items-center justify-center">
        <svg
          width="84"
          height="34"
          viewBox="0 0 88 36"
          fill="none"
          className="animate-gentle-float"
          aria-hidden="true"
        >
          <path
            d="M72 18C61 10 47 7 34 10C24 12.5 16 17 12 18L4 11L7 18L4 25L12 18C16 19 24 23.5 34 26C47 29 61 26 72 18Z"
            fill="url(#gaPreloaderFish)"
          />
          <circle cx="60" cy="16" r="1.6" fill="#061827" />
          <defs>
            <linearGradient id="gaPreloaderFish" x1="4" y1="18" x2="72" y2="18" gradientUnits="userSpaceOnUse">
              <stop stopColor="#159BB5" stopOpacity="0.45" />
              <stop offset="0.65" stopColor="#75D9E8" stopOpacity="0.88" />
              <stop offset="1" stopColor="#02D8E9" />
            </linearGradient>
          </defs>
        </svg>
      </div>

      <p className="font-mono text-[11px] tracking-[0.3em] text-[#02D8E9] uppercase">
        A New Frontier for Aquaculture
      </p>
      <h1 className="font-display mt-3 max-w-xl text-2xl font-semibold tracking-[0.06em] text-white sm:text-4xl">
        GLOBAL AQUACULTURE 2027 CONFERENCE
      </h1>

      <div className="mt-9 w-60 sm:w-72">
        <div className="h-[2px] w-full overflow-hidden rounded-full bg-white/15">
          <div
            className="h-full bg-[#02D8E9] transition-[width] duration-75"
            style={{ width: `${progress}%` }}
          />
        </div>
        <div className="mt-3 flex items-center justify-between font-mono text-[10px] tracking-[0.24em] text-[#A7BBC9]">
          <span>PREPARING YOUR DIVE...</span>
          <span>{progress}%</span>
        </div>
      </div>
    </div>
  );
};
