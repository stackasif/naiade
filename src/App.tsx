import { useCallback, useEffect, useRef, useState } from 'react';
import Lenis from 'lenis';
import { Navbar } from './components/Navbar';
import { Preloader } from './components/Preloader';
import { Reveal } from './components/Reveal';
import {
  BUSINESS_OPPORTUNITIES,
  EVENT_IDENTITY,
  INDICATIVE_TARGETS,
  INTRO_PILLARS,
  KEY_THEMES,
  MATCHMAKING_CATEGORIES,
  MATCHMAKING_STEPS,
  MEDIA_PLACEHOLDERS,
  ORGANISERS,
  PROGRAMME_CONTENT_AREAS,
  RELATED_TOPICS,
  TECHNOLOGY_SHOWCASE,
  WHO_SHOULD_ATTEND,
  WHY_ATTEND_ITEMS,
} from './data/conferenceData';
import { OceanEngine } from './engine/oceanEngine';
import { ThreeFishLayer } from './engine/threeFishLayer';

export function App() {
  const [loaded, setLoaded] = useState(false);
  const [typedCount, setTypedCount] = useState(0);
  const [contactSubmitted, setContactSubmitted] = useState(false);
  const [interestSubmitted, setInterestSubmitted] = useState(false);
  const [interestType, setInterestType] = useState<
    'Delegate Interest' | 'Exhibitor Interest' | 'Sponsor Interest'
  >('Delegate Interest');

  const canvas2dRef = useRef<HTMLCanvasElement | null>(null);
  const canvas3dRef = useRef<HTMLCanvasElement | null>(null);
  const lenisRef = useRef<Lenis | null>(null);
  const progressBarRef = useRef<HTMLDivElement | null>(null);

  const handlePreloadComplete = useCallback(() => {
    setLoaded(true);
  }, []);

  // Typewriter reveal for hero heading once preloader finishes
  const heroLine1 = 'BLUE HORIZONS';
  const heroLine2 = 'FOR AQUACULTURE';
  const totalHeroChars = heroLine1.length + heroLine2.length;
  const prefersReducedMotion =
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const displayedHeroChars = prefersReducedMotion ? totalHeroChars : typedCount;

  useEffect(() => {
    if (!loaded || prefersReducedMotion) return;

    let current = 0;
    const timer = window.setInterval(() => {
      current += 1;
      setTypedCount(current);
      if (current >= totalHeroChars) {
        window.clearInterval(timer);
      }
    }, 105);

    return () => window.clearInterval(timer);
  }, [loaded, prefersReducedMotion, totalHeroChars]);

  const scrollToTarget = useCallback((targetSelector: string) => {
    const el = document.querySelector(targetSelector);
    if (!el) return;
    if (lenisRef.current) {
      lenisRef.current.scrollTo(el as HTMLElement, { offset: -80, duration: 1.5 });
    } else {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  }, []);

  useEffect(() => {
    const c2d = canvas2dRef.current;
    const c3d = canvas3dRef.current;
    if (!c2d || !c3d) return;

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const oceanEngine = new OceanEngine(c2d, motionQuery.matches);
    const fish3dLayer = new ThreeFishLayer(c3d, motionQuery.matches);

    const lenis = new Lenis({
      duration: 1.3,
      easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      touchMultiplier: 1.4,
    });
    lenisRef.current = lenis;

    const handleResize = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      oceanEngine.resize(w, h);
      fish3dLayer.resize(w, h);
    };

    const handleMotionChange = (e: MediaQueryListEvent) => {
      oceanEngine.setReducedMotion(e.matches);
      fish3dLayer.setReducedMotion(e.matches);
    };

    window.addEventListener('resize', handleResize);
    motionQuery.addEventListener('change', handleMotionChange);

    let rafId = 0;
    let lastTime = performance.now();

    const tick = (now: number) => {
      rafId = requestAnimationFrame(tick);

      if (document.hidden) {
        lastTime = now;
        return;
      }

      const dt = (now - lastTime) / 1000;
      lastTime = now;

      // Single coordinated requestAnimationFrame loop: Lenis + 2D Ocean + 3D Fish
      lenis.raf(now);

      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const progress = Math.max(0, Math.min(1, window.scrollY / maxScroll));

      oceanEngine.render(dt, progress);
      fish3dLayer.render(dt, progress);

      if (progressBarRef.current) {
        progressBarRef.current.style.transform = `scaleY(${Math.max(0.02, progress)})`;
      }
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', handleResize);
      motionQuery.removeEventListener('change', handleMotionChange);
      fish3dLayer.dispose();
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  return (
    <div className="relative min-h-screen w-full overflow-x-hidden bg-[#061827] text-white">
      {!loaded && <Preloader onComplete={handlePreloadComplete} />}

      {/* Layer 1: 2D Canvas Underwater Atmosphere, Caustics, Corals, Kelp & Distant Schools */}
      <canvas
        ref={canvas2dRef}
        className="pointer-events-none fixed inset-0 z-0 h-full w-full"
        aria-hidden="true"
      />

      {/* Layer 2: Three.js Realistic 3D Tropical Fish */}
      <canvas
        ref={canvas3dRef}
        className="pointer-events-none fixed inset-0 z-[1] h-full w-full"
        aria-hidden="true"
      />

      {/* Subtle Readability Scrim */}
      <div
        className="ocean-readability-scrim pointer-events-none fixed inset-0 z-[2]"
        aria-hidden="true"
      />

      {/* Aligned 3-Part Sticky Navbar */}
      <Navbar onNavigate={scrollToTarget} />

      {/* Minimal Scroll Progress Indicator */}
      <div
        className="pointer-events-none fixed right-4 top-1/2 z-30 hidden h-36 w-[2px] -translate-y-1/2 overflow-hidden rounded-full bg-white/15 lg:block"
        aria-hidden="true"
      >
        <div
          ref={progressBarRef}
          className="h-full w-full origin-top bg-[#02D8E9]"
          style={{ transform: 'scaleY(0.02)' }}
        />
      </div>

      {/* SINGLE CONTINUOUS LONG-SCROLLING CONFERENCE PAGE */}
      <main className="relative z-10">
        {/* 1. HERO SECTION — Clean Editorial Floating UI */}
        <section
          id="hero"
          className="relative flex min-h-screen flex-col justify-between px-6 pt-28 pb-8 sm:px-10 sm:pt-32 sm:pb-10"
        >
          {/* Center Hero Block */}
          <div className="mx-auto my-auto flex w-full max-w-5xl flex-col items-center text-center">
            {/* Top Circular Wave Emblem */}
            <Reveal variant="fade-in" delayMs={0}>
              <div className="mb-5 flex flex-col items-center gap-2">
                <svg
                  width="46"
                  height="46"
                  viewBox="0 0 48 48"
                  fill="none"
                  className="text-white/90"
                  aria-hidden="true"
                >
                  <circle cx="24" cy="24" r="21" stroke="white" strokeOpacity="0.28" strokeWidth="1.2" />
                  <path
                    d="M10 21C14.5 17 19 17 24 21C29 25 33.5 25 38 21"
                    stroke="white"
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                  <path
                    d="M10 28C14.5 24 19 24 24 28C29 32 33.5 32 38 28"
                    stroke="#75D9E8"
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                </svg>
                <span className="font-mono text-[10px] tracking-[0.28em] text-[#75D9E8] uppercase">
                  {EVENT_IDENTITY.name}
                </span>
              </div>
            </Reveal>

            {/* Two-Tone Reference Headline — Upright Smaller Line 1 + Sansita Italic Line 2 */}
            <h1 className="min-h-[2.1em] uppercase">
              <span className="font-display hero-outline-text block text-xl font-normal tracking-[0.14em] not-italic sm:text-3xl md:text-4xl">
                {heroLine1.slice(0, Math.min(displayedHeroChars, heroLine1.length))}
                {displayedHeroChars < heroLine1.length && loaded && <span className="hero-cursor" />}
              </span>
              <span className="font-editorial mt-1.5 block text-4xl leading-[1.04] font-bold tracking-[0.04em] text-white italic sm:text-6xl md:text-7xl">
                {displayedHeroChars > heroLine1.length
                  ? heroLine2.slice(0, displayedHeroChars - heroLine1.length)
                  : '\u00A0'}
                {displayedHeroChars >= heroLine1.length && displayedHeroChars < totalHeroChars && (
                  <span className="hero-cursor" />
                )}
              </span>
            </h1>

            {/* Compact Supporting Copy */}
            <Reveal variant="fade-up" delayMs={180}>
              <p className="mx-auto mt-5 max-w-xl text-xs leading-relaxed text-white/80 sm:text-sm">
                {EVENT_IDENTITY.supportingTagline} {EVENT_IDENTITY.intro}
              </p>
            </Reveal>

            {/* Signature Triad Floating Nodes */}
            <div className="mt-10 grid w-full max-w-4xl grid-cols-1 items-start gap-8 sm:mt-12 sm:grid-cols-3 sm:gap-6">
              <Reveal variant="slide-left" delayMs={250} className="flex flex-col items-center">
                <span className="mb-3 h-2.5 w-2.5 rounded-full bg-[#75D9E8]/80 ring-4 ring-[#75D9E8]/20" />
                <h2 className="font-display text-sm font-medium tracking-[0.14em] text-white uppercase sm:text-base">
                  CONNECTING
                  <span className="block">THE INDUSTRY</span>
                </h2>
                <button
                  type="button"
                  onClick={() => scrollToTarget('#about')}
                  className="mt-3 border border-white/35 px-4 py-1.5 font-mono text-[10px] tracking-[0.2em] text-white/90 uppercase transition-colors hover:border-[#02D8E9] hover:text-[#02D8E9]"
                >
                  EXPLORE
                </button>
              </Reveal>

              <Reveal
                variant="fade-up"
                delayMs={330}
                className="flex flex-col items-center sm:mt-8"
              >
                <span className="mb-3 h-2.5 w-2.5 rounded-full bg-[#02D8E9]/90 ring-4 ring-[#02D8E9]/20" />
                <h2 className="font-display text-sm font-medium tracking-[0.14em] text-white uppercase sm:text-base">
                  SHAPING THE FUTURE
                  <span className="block">OF AQUACULTURE</span>
                </h2>
                <button
                  type="button"
                  onClick={() => scrollToTarget('#key-themes')}
                  className="mt-3 border border-white/35 px-4 py-1.5 font-mono text-[10px] tracking-[0.2em] text-white/90 uppercase transition-colors hover:border-[#02D8E9] hover:text-[#02D8E9]"
                >
                  EXPLORE
                </button>
              </Reveal>

              <Reveal variant="slide-right" delayMs={410} className="flex flex-col items-center">
                <span className="mb-3 h-2.5 w-2.5 rounded-full bg-[#75D9E8]/80 ring-4 ring-[#75D9E8]/20" />
                <h2 className="font-display text-sm font-medium tracking-[0.14em] text-white uppercase sm:text-base">
                  GLOBAL B2B
                  <span className="block">PARTNERSHIPS</span>
                </h2>
                <button
                  type="button"
                  onClick={() => scrollToTarget('#b2b-matchmaking')}
                  className="mt-3 border border-white/35 px-4 py-1.5 font-mono text-[10px] tracking-[0.2em] text-white/90 uppercase transition-colors hover:border-[#02D8E9] hover:text-[#02D8E9]"
                >
                  EXPLORE
                </button>
              </Reveal>
            </div>
          </div>

          {/* Bottom Reference Telemetry Bar */}
          <div className="mx-auto flex w-full max-w-[1440px] flex-wrap items-end justify-between gap-6 pt-8">
            {/* Bottom-Left: Globe + Proposed Location/Date */}
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-white/25 bg-[#061827]/35">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <circle cx="12" cy="12" r="9" stroke="#75D9E8" strokeWidth="1.2" />
                  <path
                    d="M3.5 12H20.5M12 3C14.5 6 14.5 18 12 21M12 3C9.5 6 9.5 18 12 21"
                    stroke="#75D9E8"
                    strokeOpacity="0.65"
                    strokeWidth="1.1"
                  />
                </svg>
              </div>
              <div className="text-left">
                <p className="font-mono text-[11px] font-medium tracking-[0.18em] text-white uppercase">
                  CAIRNS, AUSTRALIA
                </p>
                <p className="mt-0.5 font-mono text-[10px] tracking-[0.16em] text-[#75D9E8]/90 uppercase">
                  PROPOSED · JULY 2027 · B2B EVENT
                </p>
              </div>
            </div>

            {/* Bottom-Center: Scroll Prompt */}
            <button
              type="button"
              onClick={() => scrollToTarget('#about')}
              className="hidden flex-col items-center gap-1.5 text-center transition-opacity hover:opacity-100 sm:flex"
            >
              <svg
                width="14"
                height="14"
                viewBox="0 0 16 16"
                fill="none"
                className="text-white/80"
                aria-hidden="true"
              >
                <path
                  d="M3 6L8 11L13 6"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              <span className="font-mono text-[10px] tracking-[0.2em] text-white/75 uppercase">
                EXPLORE THE CONFERENCE
              </span>
            </button>

            {/* Bottom-Right: Outlined Register Interest CTA */}
            <button
              type="button"
              onClick={() => scrollToTarget('#register-interest')}
              className="border border-white/35 bg-[#061827]/30 px-5 py-2.5 font-mono text-[10px] font-medium tracking-[0.2em] text-white uppercase transition-colors hover:border-[#02D8E9] hover:bg-[#02D8E9] hover:text-[#061827]"
            >
              REGISTER INTEREST
            </button>
          </div>
        </section>

        {/* 2. INTRODUCTION — CONNECTING THE FUTURE OF AQUACULTURE */}
        <section id="about" className="scroll-mt-24 px-6 py-24 sm:px-10">
          <div className="mx-auto max-w-6xl">
            <Reveal variant="slide-left" delayMs={0} className="max-w-3xl">
              <p className="font-mono text-xs tracking-[0.24em] text-[#02D8E9] uppercase">
                {EVENT_IDENTITY.brandStatement}
              </p>
              <h2 className="font-display mt-3 text-3xl font-semibold tracking-tight text-white sm:text-5xl">
                CONNECTING THE FUTURE OF AQUACULTURE
              </h2>
            </Reveal>

            <Reveal variant="fade-up" delayMs={110} className="max-w-3xl">
              <p className="mt-4 text-base leading-relaxed text-[#A7BBC9]">
                {EVENT_IDENTITY.name} is designed as an international B2B industry platform
                connecting aquaculture producers, fish farmers, seafood companies, technology
                providers, equipment manufacturers, suppliers, buyers, investors, researchers, and
                industry organisations.
              </p>
            </Reveal>

            <div className="mt-12 grid gap-6 md:grid-cols-3">
              {INTRO_PILLARS.map((pillar, idx) => (
                <Reveal
                  key={pillar.title}
                  variant={idx === 0 ? 'slide-left' : idx === 1 ? 'fade-up' : 'slide-right'}
                  delayMs={idx * 110}
                >
                  <div className="h-full rounded-xl border border-white/12 bg-[#061827]/72 p-7 backdrop-blur-md">
                    <span className="font-mono text-xs font-semibold tracking-[0.2em] text-[#02D8E9]">
                      {pillar.title}
                    </span>
                    <p className="mt-3 text-sm leading-relaxed text-[#A7BBC9]">
                      {pillar.description}
                    </p>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* 3. EVENT AT A GLANCE */}
        <section className="px-6 py-20 sm:px-10">
          <div className="mx-auto max-w-6xl rounded-2xl border border-white/12 bg-[#061827]/78 p-8 backdrop-blur-md sm:p-10">
            <div className="grid gap-8 lg:grid-cols-12">
              <Reveal variant="slide-left" delayMs={0} className="lg:col-span-6">
                <p className="font-mono text-xs tracking-[0.24em] text-[#02D8E9] uppercase">
                  Event at a Glance
                </p>
                <h2 className="font-display mt-2 text-2xl font-semibold text-white sm:text-3xl">
                  {EVENT_IDENTITY.name}
                </h2>
                <dl className="mt-6 grid gap-4 sm:grid-cols-2">
                  {[
                    { label: 'Location', value: EVENT_IDENTITY.location },
                    { label: 'Date', value: EVENT_IDENTITY.date },
                    { label: 'Format', value: EVENT_IDENTITY.format },
                    { label: 'Venue', value: EVENT_IDENTITY.venue },
                  ].map((row) => (
                    <div key={row.label} className="border-l-2 border-[#02D8E9]/50 pl-3.5">
                      <dt className="font-mono text-[11px] tracking-[0.18em] text-[#75D9E8] uppercase">
                        {row.label}
                      </dt>
                      <dd className="mt-1 text-sm font-medium text-white">{row.value}</dd>
                    </div>
                  ))}
                </dl>
              </Reveal>

              <Reveal
                variant="slide-right"
                delayMs={120}
                className="border-t border-white/10 pt-6 lg:col-span-6 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-8"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs tracking-[0.22em] text-[#75D9E8] uppercase">
                    INDICATIVE TARGETS
                  </span>
                  <span className="font-mono text-[10px] tracking-[0.15em] text-[#A7BBC9]">
                    Targets only — not confirmed numbers
                  </span>
                </div>
                <div className="mt-5 grid grid-cols-2 gap-4">
                  {INDICATIVE_TARGETS.map((target, idx) => (
                    <Reveal key={target.label} variant="fade-up" delayMs={150 + idx * 80}>
                      <div className="rounded-lg border border-white/10 bg-[#0B2D4A]/60 p-4">
                        <div className="font-display text-2xl font-bold text-[#02D8E9] sm:text-3xl">
                          {target.value}
                        </div>
                        <div className="mt-1 text-xs text-[#A7BBC9]">{target.label}</div>
                      </div>
                    </Reveal>
                  ))}
                </div>
              </Reveal>
            </div>
          </div>
        </section>

        {/* 4. WHY ATTEND? */}
        <section className="px-6 py-24 sm:px-10">
          <div className="mx-auto max-w-6xl">
            <Reveal variant="slide-left" delayMs={0}>
              <p className="font-mono text-xs tracking-[0.24em] text-[#02D8E9] uppercase">
                Conference Value
              </p>
              <h2 className="font-display mt-3 text-3xl font-semibold text-white sm:text-4xl">
                WHY ATTEND?
              </h2>
            </Reveal>

            <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {WHY_ATTEND_ITEMS.map((item, idx) => (
                <Reveal
                  key={item.num}
                  variant={idx % 3 === 0 ? 'slide-left' : idx % 3 === 1 ? 'fade-up' : 'slide-right'}
                  delayMs={idx * 90}
                >
                  <div className="h-full rounded-xl border border-white/12 bg-[#061827]/72 p-6 backdrop-blur-md">
                    <span className="font-mono text-xs font-semibold tracking-[0.2em] text-[#02D8E9]">
                      {item.num}
                    </span>
                    <h3 className="font-display mt-2 text-xl font-semibold text-white">
                      {item.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#A7BBC9]">
                      {item.description}
                    </p>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* 5. KEY INDUSTRY THEMES */}
        <section id="key-themes" className="scroll-mt-24 px-6 py-24 sm:px-10">
          <div className="mx-auto max-w-6xl">
            <Reveal variant="fade-up" delayMs={0}>
              <p className="font-mono text-xs tracking-[0.24em] text-[#02D8E9] uppercase">
                Key Industry Themes
              </p>
              <h2 className="font-display mt-3 text-3xl font-semibold text-white sm:text-5xl">
                SHAPING THE FUTURE OF AQUACULTURE
              </h2>
            </Reveal>

            <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {KEY_THEMES.map((theme, idx) => (
                <Reveal
                  key={theme.title}
                  variant={idx % 2 === 0 ? 'fade-up' : 'fade-in'}
                  delayMs={idx * 90}
                >
                  <div className="h-full rounded-xl border border-white/12 bg-[#0B2D4A]/72 p-6 backdrop-blur-md">
                    <span className="font-mono text-[11px] tracking-[0.2em] text-[#75D9E8]">
                      THEME 0{idx + 1}
                    </span>
                    <h3 className="font-display mt-2 text-xl font-semibold text-white">
                      {theme.title}
                    </h3>
                    <p className="mt-2.5 text-sm leading-relaxed text-[#A7BBC9]">
                      {theme.description}
                    </p>
                  </div>
                </Reveal>
              ))}
            </div>

            <Reveal variant="fade-up" delayMs={180}>
              <div className="mt-8 flex flex-wrap items-center gap-3 rounded-xl border border-white/10 bg-[#061827]/72 px-6 py-4 backdrop-blur-md">
                <span className="font-mono text-xs tracking-[0.18em] text-[#75D9E8] uppercase">
                  Related Topics:
                </span>
                {RELATED_TOPICS.map((topic) => (
                  <span
                    key={topic}
                    className="rounded-md border border-white/15 bg-[#123B55]/65 px-3 py-1 text-xs text-white"
                  >
                    {topic}
                  </span>
                ))}
              </div>
            </Reveal>
          </div>
        </section>

        {/* 6. BUSINESS OPPORTUNITIES */}
        <section className="px-6 py-24 sm:px-10">
          <div className="mx-auto max-w-6xl">
            <Reveal variant="slide-left" delayMs={0}>
              <p className="font-mono text-xs tracking-[0.24em] text-[#02D8E9] uppercase">
                Commercial Value
              </p>
              <h2 className="font-display mt-3 text-3xl font-semibold text-white sm:text-4xl">
                TURN CONNECTIONS INTO OPPORTUNITIES
              </h2>
            </Reveal>

            <div className="mt-10 grid gap-6 sm:grid-cols-2">
              {BUSINESS_OPPORTUNITIES.map((opp, idx) => (
                <Reveal
                  key={opp.title}
                  variant={idx % 2 === 0 ? 'slide-left' : 'slide-right'}
                  delayMs={idx * 100}
                >
                  <div className="h-full rounded-xl border border-white/12 bg-[#061827]/74 p-7 backdrop-blur-md">
                    <h3 className="font-display text-xl font-semibold text-[#75D9E8]">
                      {opp.title}
                    </h3>
                    <p className="mt-2.5 text-sm leading-relaxed text-[#A7BBC9]">
                      {opp.description}
                    </p>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* 7. TECHNOLOGY SHOWCASE */}
        <section className="px-6 py-24 sm:px-10">
          <div className="mx-auto max-w-6xl">
            <Reveal variant="slide-right" delayMs={0}>
              <p className="font-mono text-xs tracking-[0.24em] text-[#02D8E9] uppercase">
                Technology Showcase
              </p>
              <h2 className="font-display mt-3 text-3xl font-semibold text-white sm:text-5xl">
                INNOVATION UNDER THE SURFACE
              </h2>
            </Reveal>

            <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {TECHNOLOGY_SHOWCASE.map((tech, idx) => (
                <Reveal key={tech.title} variant="fade-up" delayMs={idx * 90}>
                  <div className="h-full rounded-xl border border-white/12 bg-[#061827]/76 p-6 backdrop-blur-md">
                    <span className="font-mono text-[10px] tracking-[0.2em] text-[#02D8E9] uppercase">
                      {tech.category}
                    </span>
                    <h3 className="font-display mt-2 text-xl font-semibold text-white">
                      {tech.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#A7BBC9]">
                      {tech.description}
                    </p>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* 8. B2B MATCHMAKING */}
        <section id="b2b-matchmaking" className="scroll-mt-24 px-6 py-24 sm:px-10">
          <div className="mx-auto max-w-6xl rounded-2xl border border-white/12 bg-[#061827]/80 p-8 backdrop-blur-md sm:p-10">
            <Reveal variant="slide-left" delayMs={0}>
              <p className="font-mono text-xs tracking-[0.24em] text-[#02D8E9] uppercase">
                B2B Matchmaking
              </p>
              <h2 className="font-display mt-3 text-3xl font-semibold text-white sm:text-4xl">
                CONNECT WITH THE RIGHT INDUSTRY PARTNERS
              </h2>
              <p className="mt-3 max-w-3xl text-sm leading-relaxed text-[#A7BBC9] sm:text-base">
                Planned B2B matchmaking opportunities will help participants identify potential
                business partners and develop commercial relationships across the aquaculture value
                chain.
              </p>
            </Reveal>

            <Reveal variant="fade-in" delayMs={120}>
              <div className="mt-8">
                <h3 className="font-mono text-xs tracking-[0.2em] text-[#75D9E8] uppercase">
                  Connection Categories
                </h3>
                <div className="mt-3 flex flex-wrap gap-2.5">
                  {MATCHMAKING_CATEGORIES.map((cat) => (
                    <span
                      key={cat}
                      className="rounded-md border border-white/15 bg-[#0B2D4A]/80 px-3.5 py-2 text-xs font-medium text-white"
                    >
                      {cat}
                    </span>
                  ))}
                </div>
              </div>
            </Reveal>

            <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
              {MATCHMAKING_STEPS.map((item, idx) => (
                <Reveal key={item.step} variant="fade-up" delayMs={idx * 90}>
                  <div className="h-full rounded-lg border border-white/10 bg-[#0B2D4A]/55 p-4">
                    <span className="font-mono text-xs font-semibold text-[#02D8E9]">
                      {item.step}
                    </span>
                    <p className="mt-2 text-xs font-medium leading-relaxed text-white">
                      {item.label}
                    </p>
                  </div>
                </Reveal>
              ))}
            </div>

            <Reveal variant="fade-up" delayMs={180}>
              <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-6">
                <p className="font-mono text-[11px] text-[#A7BBC9]">
                  Matchmaking format details are in planning and will be announced ahead of the event.
                </p>
                <button
                  type="button"
                  onClick={() => scrollToTarget('#contact')}
                  className="rounded-md bg-[#02D8E9] px-6 py-3 text-xs font-semibold tracking-[0.14em] text-[#061827] uppercase transition-colors hover:bg-[#75D9E8]"
                >
                  EXPRESS BUSINESS INTEREST
                </button>
              </div>
            </Reveal>
          </div>
        </section>

        {/* 9. SPONSORSHIP AND EXHIBITION */}
        <section id="sponsors-exhibition" className="scroll-mt-24 px-6 py-24 sm:px-10">
          <div className="mx-auto max-w-6xl rounded-2xl border border-white/12 bg-[#0B2D4A]/78 p-8 backdrop-blur-md sm:p-12">
            <Reveal variant="slide-left" delayMs={0}>
              <p className="font-mono text-xs tracking-[0.24em] text-[#02D8E9] uppercase">
                Sponsorship & Exhibition
              </p>
              <h2 className="font-display mt-3 max-w-3xl text-3xl font-semibold text-white sm:text-5xl">
                PUT YOUR BRAND AT THE CENTRE OF AQUACULTURE INNOVATION
              </h2>
              <p className="mt-4 max-w-2xl text-sm leading-relaxed text-[#A7BBC9] sm:text-base">
                Position your organisation directly in front of international aquaculture decision-makers,
                producers, investors, and technology buyers.
              </p>
            </Reveal>

            <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {[
                'Present products, technologies and services',
                'Demonstrate solutions to industry buyers',
                'Build international industry visibility',
                'Meet an international audience of professionals',
                'Explore sponsorship participation',
                'Explore exhibition opportunities',
              ].map((point, idx) => (
                <Reveal key={point} variant="fade-up" delayMs={idx * 80}>
                  <div className="flex h-full items-start gap-2.5 rounded-lg border border-white/10 bg-[#061827]/60 p-4 text-sm text-white">
                    <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-[#02D8E9]" />
                    <span>{point}</span>
                  </div>
                </Reveal>
              ))}
            </div>

            <Reveal variant="fade-up" delayMs={200}>
              <div className="mt-9 flex flex-wrap gap-4">
                <button
                  type="button"
                  onClick={() => scrollToTarget('#contact')}
                  className="rounded-md bg-[#02D8E9] px-6 py-3.5 text-xs font-semibold tracking-[0.14em] text-[#061827] uppercase transition-colors hover:bg-[#75D9E8]"
                >
                  BECOME A SPONSOR
                </button>
                <button
                  type="button"
                  onClick={() => scrollToTarget('#contact')}
                  className="rounded-md border border-white/25 bg-[#061827]/70 px-6 py-3.5 text-xs font-semibold tracking-[0.14em] text-white uppercase transition-colors hover:border-[#02D8E9] hover:text-[#02D8E9]"
                >
                  ENQUIRE ABOUT EXHIBITION
                </button>
              </div>
            </Reveal>
          </div>
        </section>

        {/* 10. PROGRAMME / CONFERENCE CONTENT */}
        <section id="programme" className="scroll-mt-24 px-6 py-24 sm:px-10">
          <div className="mx-auto max-w-6xl">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <Reveal variant="slide-left" delayMs={0}>
                <p className="font-mono text-xs tracking-[0.24em] text-[#02D8E9] uppercase">
                  Conference Programme
                </p>
                <h2 className="font-display mt-3 text-3xl font-semibold text-white sm:text-4xl">
                  A PROGRAMME BUILT AROUND THE FUTURE
                </h2>
              </Reveal>
              <Reveal variant="slide-right" delayMs={100}>
                <span className="inline-block rounded-md border border-[#02D8E9]/40 bg-[#0B2D4A]/80 px-4 py-2 font-mono text-xs text-[#75D9E8]">
                  Programme Details To Be Announced
                </span>
              </Reveal>
            </div>

            <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {PROGRAMME_CONTENT_AREAS.map((area, idx) => (
                <Reveal key={area} variant="fade-up" delayMs={idx * 90}>
                  <div className="h-full rounded-xl border border-white/12 bg-[#061827]/74 p-6 backdrop-blur-md">
                    <span className="font-mono text-[10px] tracking-[0.2em] text-[#75D9E8] uppercase">
                      Planned Content Area 0{idx + 1}
                    </span>
                    <h3 className="font-display mt-2 text-lg font-semibold text-white">{area}</h3>
                    <p className="mt-2 font-mono text-xs text-[#A7BBC9]">
                      Session topics, speakers, and timings to be announced.
                    </p>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* 11. WHO SHOULD ATTEND? */}
        <section className="px-6 py-24 sm:px-10">
          <div className="mx-auto max-w-6xl">
            <Reveal variant="fade-up" delayMs={0}>
              <p className="font-mono text-xs tracking-[0.24em] text-[#02D8E9] uppercase">
                Target Audience
              </p>
              <h2 className="font-display mt-3 text-3xl font-semibold text-white sm:text-4xl">
                BUILT FOR THE GLOBAL AQUACULTURE COMMUNITY
              </h2>
            </Reveal>

            <div className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {WHO_SHOULD_ATTEND.map((group, idx) => (
                <Reveal
                  key={group}
                  variant={idx % 2 === 0 ? 'slide-left' : 'slide-right'}
                  delayMs={(idx % 6) * 75}
                >
                  <div className="flex items-center gap-3 rounded-lg border border-white/12 bg-[#061827]/72 px-5 py-4 backdrop-blur-md">
                    <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#02D8E9]" />
                    <span className="text-sm font-medium text-white">{group}</span>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* 12. VENUE AND DESTINATION */}
        <section id="venue" className="scroll-mt-24 px-6 py-24 sm:px-10">
          <div className="mx-auto max-w-6xl rounded-2xl border border-white/12 bg-[#061827]/78 p-8 backdrop-blur-md sm:p-10">
            <div className="grid gap-8 lg:grid-cols-12">
              <Reveal variant="slide-left" delayMs={0} className="lg:col-span-7">
                <p className="font-mono text-xs tracking-[0.24em] text-[#02D8E9] uppercase">
                  Venue & Destination
                </p>
                <h2 className="font-display mt-3 text-3xl font-semibold text-white sm:text-4xl">
                  MEET US IN CAIRNS, AUSTRALIA
                </h2>
                <p className="mt-4 text-sm leading-relaxed text-[#A7BBC9] sm:text-base">
                  Cairns, in Tropical North Queensland, Australia, is proposed as the host
                  destination for {EVENT_IDENTITY.name}—a gateway to the Coral Sea and a region
                  closely connected to tropical marine science and aquaculture innovation.
                </p>

                <div className="mt-6 grid gap-4 sm:grid-cols-3">
                  {[
                    { label: 'Location', value: EVENT_IDENTITY.location },
                    { label: 'Date', value: EVENT_IDENTITY.date },
                    { label: 'Conference Venue', value: EVENT_IDENTITY.venue },
                  ].map((item) => (
                    <div
                      key={item.label}
                      className="rounded-lg border border-white/10 bg-[#0B2D4A]/65 p-4"
                    >
                      <span className="font-mono text-[10px] tracking-[0.18em] text-[#75D9E8] uppercase">
                        {item.label}
                      </span>
                      <p className="mt-1 text-sm font-medium text-white">{item.value}</p>
                    </div>
                  ))}
                </div>
              </Reveal>

              <Reveal
                variant="slide-right"
                delayMs={120}
                className="flex flex-col justify-between gap-4 rounded-xl border border-white/10 bg-[#0B2D4A]/60 p-6 lg:col-span-5"
              >
                <div>
                  <h3 className="font-display text-lg font-semibold text-white">
                    Travel & Accommodation
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-[#A7BBC9]">
                    Verified airport transfer, local transport, and accommodation partner
                    information will be published here once the venue and host schedule are
                    confirmed.
                  </p>
                </div>
                <div className="rounded-lg border border-dashed border-white/20 bg-[#061827]/60 p-4 font-mono text-[11px] text-[#75D9E8]">
                  Destination Coordinates: 16.9186° S, 145.7781° E · Cairns, QLD (Proposed)
                </div>
              </Reveal>
            </div>
          </div>
        </section>

        {/* 13. ORGANISERS */}
        <section className="px-6 py-24 sm:px-10">
          <div className="mx-auto max-w-6xl">
            <Reveal variant="fade-up" delayMs={0}>
              <p className="font-mono text-xs tracking-[0.24em] text-[#02D8E9] uppercase">
                Organisers
              </p>
              <h2 className="font-display mt-3 text-3xl font-semibold text-white sm:text-4xl">
                BROUGHT TOGETHER BY INDUSTRY AND EVENT EXPERTISE
              </h2>
            </Reveal>

            <div className="mt-10 grid gap-6 md:grid-cols-2">
              {ORGANISERS.map((org, idx) => (
                <Reveal
                  key={org.name}
                  variant={idx === 0 ? 'slide-left' : 'slide-right'}
                  delayMs={idx * 120}
                >
                  <div className="h-full rounded-xl border border-white/12 bg-[#061827]/76 p-8 backdrop-blur-md">
                    <span className="font-mono text-xs tracking-[0.2em] text-[#02D8E9] uppercase">
                      {org.role}
                    </span>
                    <h3 className="font-display mt-2 text-2xl font-semibold text-white">
                      {org.name}
                    </h3>
                    <ul className="mt-5 grid gap-2 sm:grid-cols-2">
                      {org.focus.map((f) => (
                        <li key={f} className="flex items-center gap-2 text-sm text-[#A7BBC9]">
                          <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#75D9E8]" />
                          {f}
                        </li>
                      ))}
                    </ul>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* 14. MEDIA AND UPDATES */}
        <section className="px-6 py-24 sm:px-10">
          <div className="mx-auto max-w-6xl">
            <Reveal variant="slide-left" delayMs={0}>
              <p className="font-mono text-xs tracking-[0.24em] text-[#02D8E9] uppercase">
                Media & Updates
              </p>
              <h2 className="font-display mt-3 text-3xl font-semibold text-white sm:text-4xl">
                LATEST NEWS AND CONFERENCE UPDATES
              </h2>
            </Reveal>

            <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {MEDIA_PLACEHOLDERS.map((item, idx) => (
                <Reveal key={item.category} variant="fade-up" delayMs={idx * 90}>
                  <div className="h-full rounded-xl border border-white/12 bg-[#061827]/72 p-6 backdrop-blur-md">
                    <span className="font-mono text-[10px] tracking-[0.2em] text-[#02D8E9] uppercase">
                      {item.category}
                    </span>
                    <p className="mt-2 font-mono text-xs text-[#75D9E8]">{item.status}</p>
                    <p className="mt-2.5 text-sm leading-relaxed text-[#A7BBC9]">{item.summary}</p>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* 15. CONTACT AND ENQUIRIES */}
        <section id="contact" className="scroll-mt-24 px-6 py-24 sm:px-10">
          <Reveal variant="fade-up" delayMs={0}>
            <div className="mx-auto max-w-4xl rounded-2xl border border-white/12 bg-[#061827]/82 p-8 backdrop-blur-md sm:p-10">
              <p className="font-mono text-xs tracking-[0.24em] text-[#02D8E9] uppercase">
                Contact & Enquiries
              </p>
              <h2 className="font-display mt-3 text-3xl font-semibold text-white sm:text-4xl">
                LET&apos;S START A CONVERSATION
              </h2>
              <p className="mt-3 text-sm text-[#A7BBC9]">
                Enquiries cover General Enquiries, Delegate Registration, Sponsorship Opportunities,
                Exhibition Enquiries, Speaker Applications, Business Partnerships, and B2B Matchmaking.
              </p>
              <p className="mt-2 font-mono text-[11px] text-[#75D9E8]">
                Frontend preview form — backend submission endpoint is not yet connected.
              </p>

              {contactSubmitted ? (
                <div className="mt-8 rounded-xl border border-[#02D8E9]/40 bg-[#0B2D4A]/80 p-6">
                  <p className="font-display text-lg font-semibold text-white">
                    Enquiry Preview Recorded
                  </p>
                  <p className="mt-1 text-sm text-[#A7BBC9]">
                    This is a frontend placeholder. Once backend delivery is connected, enquiries
                    will be routed directly to the conference team.
                  </p>
                  <button
                    type="button"
                    onClick={() => setContactSubmitted(false)}
                    className="mt-4 rounded-md border border-white/20 px-4 py-2 text-xs text-white hover:border-[#02D8E9]"
                  >
                    Reset Form
                  </button>
                </div>
              ) : (
                <form
                  className="mt-8 grid gap-4 sm:grid-cols-2"
                  onSubmit={(e) => {
                    e.preventDefault();
                    setContactSubmitted(true);
                  }}
                >
                  <input
                    required
                    type="text"
                    placeholder="Full Name *"
                    className="rounded-md border border-white/15 bg-[#0B2D4A]/70 px-4 py-3 text-sm text-white placeholder:text-[#A7BBC9]/60 focus:border-[#02D8E9] focus:outline-none"
                  />
                  <input
                    required
                    type="text"
                    placeholder="Company Name *"
                    className="rounded-md border border-white/15 bg-[#0B2D4A]/70 px-4 py-3 text-sm text-white placeholder:text-[#A7BBC9]/60 focus:border-[#02D8E9] focus:outline-none"
                  />
                  <input
                    required
                    type="text"
                    placeholder="Job Title *"
                    className="rounded-md border border-white/15 bg-[#0B2D4A]/70 px-4 py-3 text-sm text-white placeholder:text-[#A7BBC9]/60 focus:border-[#02D8E9] focus:outline-none"
                  />
                  <input
                    required
                    type="email"
                    placeholder="Business Email *"
                    className="rounded-md border border-white/15 bg-[#0B2D4A]/70 px-4 py-3 text-sm text-white placeholder:text-[#A7BBC9]/60 focus:border-[#02D8E9] focus:outline-none"
                  />
                  <input
                    required
                    type="text"
                    placeholder="Country *"
                    className="rounded-md border border-white/15 bg-[#0B2D4A]/70 px-4 py-3 text-sm text-white placeholder:text-[#A7BBC9]/60 focus:border-[#02D8E9] focus:outline-none"
                  />
                  <input
                    type="tel"
                    placeholder="Phone Number (Optional)"
                    className="rounded-md border border-white/15 bg-[#0B2D4A]/70 px-4 py-3 text-sm text-white placeholder:text-[#A7BBC9]/60 focus:border-[#02D8E9] focus:outline-none"
                  />
                  <select
                    defaultValue="General Enquiries"
                    className="rounded-md border border-white/15 bg-[#0B2D4A]/90 px-4 py-3 text-sm text-white focus:border-[#02D8E9] focus:outline-none sm:col-span-2"
                  >
                    <option>General Enquiries</option>
                    <option>Delegate Registration</option>
                    <option>Sponsorship Opportunities</option>
                    <option>Exhibition Enquiries</option>
                    <option>Speaker Applications</option>
                    <option>Business Partnerships</option>
                    <option>B2B Matchmaking</option>
                  </select>
                  <textarea
                    required
                    rows={4}
                    placeholder="Message *"
                    className="rounded-md border border-white/15 bg-[#0B2D4A]/70 px-4 py-3 text-sm text-white placeholder:text-[#A7BBC9]/60 focus:border-[#02D8E9] focus:outline-none sm:col-span-2"
                  />
                  <div className="sm:col-span-2">
                    <button
                      type="submit"
                      className="rounded-md bg-[#02D8E9] px-7 py-3.5 text-xs font-semibold tracking-[0.14em] text-[#061827] uppercase transition-colors hover:bg-[#75D9E8]"
                    >
                      SUBMIT ENQUIRY (PREVIEW)
                    </button>
                  </div>
                </form>
              )}
            </div>
          </Reveal>
        </section>

        {/* 16. REGISTER YOUR INTEREST */}
        <section id="register-interest" className="scroll-mt-24 px-6 py-24 sm:px-10">
          <Reveal variant="fade-in" delayMs={0}>
            <div className="mx-auto max-w-4xl rounded-2xl border border-[#02D8E9]/30 bg-[#0B2D4A]/84 p-8 text-center backdrop-blur-md sm:p-12">
              <p className="font-mono text-xs tracking-[0.24em] text-[#02D8E9] uppercase">
                Expression of Interest
              </p>
              <h2 className="font-display mt-3 text-3xl font-semibold text-white sm:text-5xl">
                BE PART OF THE NEXT FRONTIER
              </h2>
              <p className="mx-auto mt-4 max-w-xl text-sm text-[#A7BBC9] sm:text-base">
                Register your interest to receive future conference updates.
              </p>

              <div className="mt-7 flex flex-wrap justify-center gap-2.5">
                {(['Delegate Interest', 'Exhibitor Interest', 'Sponsor Interest'] as const).map(
                  (type) => (
                    <button
                      key={type}
                      type="button"
                      onClick={() => setInterestType(type)}
                      className={`rounded-md px-4 py-2 text-xs font-medium transition-colors ${
                        interestType === type
                          ? 'bg-[#02D8E9] text-[#061827]'
                          : 'border border-white/20 bg-[#061827]/60 text-[#A7BBC9] hover:text-white'
                      }`}
                    >
                      {type}
                    </button>
                  )
                )}
              </div>

              {interestSubmitted ? (
                <div className="mx-auto mt-8 max-w-lg rounded-xl border border-[#02D8E9]/40 bg-[#061827]/75 p-5 text-sm text-[#A7BBC9]">
                  Thank you. Your <span className="text-white">{interestType}</span> preview has
                  been noted. Formal registration is not yet open.
                </div>
              ) : (
                <form
                  className="mx-auto mt-8 flex max-w-xl flex-col gap-3 sm:flex-row"
                  onSubmit={(e) => {
                    e.preventDefault();
                    setInterestSubmitted(true);
                  }}
                >
                  <input
                    required
                    type="email"
                    placeholder="Enter your business email"
                    className="flex-1 rounded-md border border-white/20 bg-[#061827]/75 px-4 py-3.5 text-sm text-white placeholder:text-[#A7BBC9]/60 focus:border-[#02D8E9] focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="rounded-md bg-[#02D8E9] px-6 py-3.5 text-xs font-semibold tracking-[0.14em] text-[#061827] uppercase whitespace-nowrap transition-colors hover:bg-[#75D9E8]"
                  >
                    REGISTER YOUR INTEREST
                  </button>
                </form>
              )}
            </div>
          </Reveal>
        </section>

        {/* 17. FOOTER */}
        <footer className="border-t border-white/10 bg-[#061827]/90 px-6 py-14 backdrop-blur-md sm:px-10">
          <Reveal variant="fade-up" delayMs={0}>
            <div className="mx-auto grid max-w-6xl gap-10 md:grid-cols-12">
              <div className="md:col-span-5">
                <h3 className="font-display text-xl font-semibold text-white">
                  {EVENT_IDENTITY.name}
                </h3>
                <p className="mt-2 text-sm font-medium text-[#02D8E9]">
                  {EVENT_IDENTITY.mainTagline}
                </p>
                <p className="mt-1 text-xs text-[#A7BBC9]">{EVENT_IDENTITY.supportingTagline}</p>
                <p className="mt-4 font-mono text-[11px] text-[#75D9E8]">
                  {EVENT_IDENTITY.location} · {EVENT_IDENTITY.date}
                </p>
              </div>

              <div className="md:col-span-4">
                <h4 className="font-mono text-xs tracking-[0.2em] text-[#75D9E8] uppercase">
                  Navigation
                </h4>
                <ul className="mt-3 grid grid-cols-2 gap-2 text-xs text-[#A7BBC9]">
                  {[
                    { label: 'About', href: '#about' },
                    { label: 'Key Themes', href: '#key-themes' },
                    { label: 'Programme', href: '#programme' },
                    { label: 'B2B Matchmaking', href: '#b2b-matchmaking' },
                    { label: 'Sponsors & Exhibition', href: '#sponsors-exhibition' },
                    { label: 'Venue', href: '#venue' },
                    { label: 'Contact', href: '#contact' },
                    { label: 'Register Interest', href: '#register-interest' },
                  ].map((link) => (
                    <li key={link.href}>
                      <button
                        type="button"
                        onClick={() => scrollToTarget(link.href)}
                        className="text-left transition-colors hover:text-[#02D8E9]"
                      >
                        {link.label}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="md:col-span-3">
                <h4 className="font-mono text-xs tracking-[0.2em] text-[#75D9E8] uppercase">
                  Organisers
                </h4>
                <p className="mt-3 text-xs leading-relaxed text-[#A7BBC9]">
                  OCNARK (Industry &amp; Commercial Development) &amp; Prism Scientific Services
                  (Event Management &amp; Delivery).
                </p>
              </div>
            </div>

            <div className="mx-auto mt-10 flex max-w-6xl flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-6 text-xs text-[#A7BBC9]">
              <span>© 2027 {EVENT_IDENTITY.name}. All rights reserved.</span>
              <span className="font-mono text-[11px] text-[#75D9E8]">
                {EVENT_IDENTITY.brandStatement}
              </span>
            </div>
          </Reveal>
        </footer>
      </main>
    </div>
  );
}

export default App;
