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
    const duration = 1250; // Fast, crisp initialization

    const tick = (now: number) => {
      const elapsed = now - start;
      const pct = Math.min(100, Math.round((elapsed / duration) * 100));
      setProgress(pct);

      if (pct < 100) {
        rafId = requestAnimationFrame(tick);
      } else {
        setFading(true);
        window.setTimeout(onComplete, 480);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [onComplete]);

  return (
    <div
      className={`fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#031B2B] transition-opacity duration-500 ${
        fading ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
      aria-label="Loading NAÏADE underwater experience"
    >
      {/* Subtle ambient radial glow */}
      <div
        className="pointer-events-none absolute inset-0 opacity-40"
        style={{
          background:
            'radial-gradient(circle at 50% 45%, rgba(21, 155, 181, 0.22), rgba(3, 27, 43, 0) 65%)',
        }}
      />

      {/* Minimal animated fish silhouette */}
      <div className="relative mb-7 flex items-center justify-center">
        <svg
          width="88"
          height="36"
          viewBox="0 0 88 36"
          fill="none"
          className="animate-gentle-float opacity-85"
          aria-hidden="true"
        >
          <path
            d="M72 18C61 10 47 7 34 10C24 12.5 16 17 12 18L4 11L7 18L4 25L12 18C16 19 24 23.5 34 26C47 29 61 26 72 18Z"
            fill="url(#preloaderFish)"
          />
          <circle cx="60" cy="16" r="1.6" fill="#031B2B" />
          <defs>
            <linearGradient id="preloaderFish" x1="4" y1="18" x2="72" y2="18" gradientUnits="userSpaceOnUse">
              <stop stopColor="#087E8B" stopOpacity="0.4" />
              <stop offset="0.6" stopColor="#75D9E8" stopOpacity="0.85" />
              <stop offset="1" stopColor="#B4E5DC" />
            </linearGradient>
          </defs>
        </svg>
      </div>

      {/* NAÏADE Wordmark */}
      <h1 className="font-display text-4xl tracking-[0.28em] text-white sm:text-5xl">
        NAÏADE
      </h1>
      <p className="mt-2 font-mono text-[11px] tracking-[0.34em] text-[#75D9E8]/80">
        THE DEEP END
      </p>

      {/* Progress indicator */}
      <div className="mt-10 w-56 sm:w-64">
        <div className="h-[1px] w-full overflow-hidden bg-white/15">
          <div
            className="h-full bg-gradient-to-r from-[#087E8B] via-[#75D9E8] to-[#B4E5DC] transition-[width] duration-75"
            style={{ width: `${progress}%` }}
          />
        </div>
        <div className="mt-3 flex items-center justify-between font-mono text-[10px] tracking-[0.26em] text-[#B4E5DC]/75">
          <span>PREPARING YOUR DIVE...</span>
          <span>{progress}%</span>
        </div>
      </div>
    </div>
  );
};
