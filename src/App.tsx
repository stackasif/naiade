import { useCallback, useEffect, useRef, useState } from 'react';
import Lenis from 'lenis';
import { Navbar } from './components/Navbar';
import { Preloader } from './components/Preloader';
import { SpeciesIllustration } from './components/SpeciesIllustration';
import {
  CONSERVATION_PILLARS,
  MARINE_SPECIES,
  type MarineSpecies,
  SCENE_MILESTONES,
} from './data/oceanData';
import { OceanEngine } from './engine/oceanEngine';

function getZoneForProgress(progress: number): string {
  for (let i = SCENE_MILESTONES.length - 1; i >= 0; i--) {
    if (progress >= SCENE_MILESTONES[i].progressStart) {
      return SCENE_MILESTONES[i].zone;
    }
  }
  return SCENE_MILESTONES[0].zone;
}

export function App() {
  const [loaded, setLoaded] = useState(false);
  const [selectedSpecies, setSelectedSpecies] = useState<MarineSpecies>(MARINE_SPECIES[0]);
  const [pureDiveMode, setPureDiveMode] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const lenisRef = useRef<Lenis | null>(null);
  const depthTextRef = useRef<HTMLSpanElement | null>(null);
  const zoneTextRef = useRef<HTMLSpanElement | null>(null);
  const progressBarRef = useRef<HTMLDivElement | null>(null);

  const handlePreloadComplete = useCallback(() => {
    setLoaded(true);
  }, []);

  const scrollToTarget = useCallback((targetSelector: string) => {
    setPureDiveMode(false);
    const el = document.querySelector(targetSelector);
    if (!el) return;
    if (lenisRef.current) {
      lenisRef.current.scrollTo(el as HTMLElement, { duration: 1.8 });
    } else {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const engine = new OceanEngine(canvas, motionQuery.matches);

    const lenis = new Lenis({
      duration: 1.35,
      easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      touchMultiplier: 1.5,
    });
    lenisRef.current = lenis;

    const handleResize = () => {
      engine.resize(window.innerWidth, window.innerHeight);
    };

    const handleMotionChange = (e: MediaQueryListEvent) => {
      engine.setReducedMotion(e.matches);
    };

    window.addEventListener('resize', handleResize);
    motionQuery.addEventListener('change', handleMotionChange);

    let rafId = 0;
    let lastTime = performance.now();
    let lastZone = '';

    const tick = (now: number) => {
      rafId = requestAnimationFrame(tick);

      if (document.hidden) {
        lastTime = now;
        return;
      }

      const dt = (now - lastTime) / 1000;
      lastTime = now;

      // Single coordinated Lenis + Ocean Canvas animation loop
      lenis.raf(now);

      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const progress = Math.max(0, Math.min(1, window.scrollY / maxScroll));

      engine.render(dt, progress);

      // Direct DOM updates for depth telemetry (zero React re-renders per frame)
      const meters = Math.round(progress * 4000);
      if (depthTextRef.current) {
        depthTextRef.current.textContent = `${meters.toLocaleString()}m`;
      }
      if (progressBarRef.current) {
        progressBarRef.current.style.transform = `scaleY(${Math.max(0.03, progress)})`;
      }
      const zone = getZoneForProgress(progress);
      if (zone !== lastZone && zoneTextRef.current) {
        lastZone = zone;
        zoneTextRef.current.textContent = zone;
      }
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', handleResize);
      motionQuery.removeEventListener('change', handleMotionChange);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  return (
    <div className="relative min-h-screen w-full overflow-x-hidden bg-[#031B2B] text-white">
      {!loaded && <Preloader onComplete={handlePreloadComplete} />}

      {/* Fixed Full-Viewport Underwater Canvas */}
      <canvas
        ref={canvasRef}
        className="pointer-events-none fixed inset-0 z-0 h-full w-full"
        aria-hidden="true"
      />

      {/* Subtle cinematic vignette */}
      <div className="ocean-vignette pointer-events-none fixed inset-0 z-10" aria-hidden="true" />

      {/* Minimalist Navigation */}
      {!pureDiveMode && (
        <Navbar
          onNavigate={scrollToTarget}
          depthRef={depthTextRef}
          zoneRef={zoneTextRef}
        />
      )}

      {/* Right-edge Vertical Depth Progress Line */}
      {!pureDiveMode && (
        <div
          className="pointer-events-none fixed right-5 top-1/2 z-30 hidden h-44 w-[2px] -translate-y-1/2 overflow-hidden rounded-full bg-white/15 md:block"
          aria-hidden="true"
        >
          <div
            ref={progressBarRef}
            className="h-full w-full origin-top bg-gradient-to-b from-[#B4E5DC] via-[#75D9E8] to-[#087E8B]"
            style={{ transform: 'scaleY(0.03)' }}
          />
        </div>
      )}

      {/* Pure Dive Mode Exit Pill */}
      {pureDiveMode && (
        <button
          type="button"
          onClick={() => setPureDiveMode(false)}
          className="fixed bottom-8 left-1/2 z-50 -translate-x-1/2 rounded-full border border-[#75D9E8]/45 bg-[#031B2B]/65 px-6 py-2.5 font-mono text-[11px] tracking-[0.22em] text-[#B4E5DC] uppercase backdrop-blur-md transition hover:border-[#75D9E8] hover:text-white"
        >
          RETURN TO EXPEDITION
        </button>
      )}

      {/* Main Continuous Underwater Journey */}
      <main
        className={`relative z-20 transition-opacity duration-700 ${
          pureDiveMode ? 'pointer-events-none opacity-0' : 'opacity-100'
        }`}
      >
        {/* OPENING SCENE — OCEAN SURFACE */}
        <section
          id="explore"
          className="relative flex min-h-screen flex-col items-center justify-center px-6 text-center"
        >
          <p className="mb-4 font-mono text-[11px] tracking-[0.35em] text-[#B4E5DC]/85 uppercase">
            0m · Epipelagic Surface
          </p>
          <h1 className="font-display max-w-4xl text-5xl leading-[1.04] font-normal tracking-[0.06em] text-white sm:text-7xl md:text-8xl">
            ENTER THE DEEP BLUE
          </h1>
          <p className="mt-6 max-w-xl text-base font-light tracking-wide text-[#B4E5DC]/90 sm:text-lg">
            Discover the extraordinary world beneath the surface.
          </p>
          <button
            type="button"
            onClick={() => scrollToTarget('#scene-01')}
            className="mt-10 rounded-full border border-[#75D9E8]/50 bg-[#062C43]/45 px-8 py-3.5 text-xs font-medium tracking-[0.24em] text-white uppercase backdrop-blur-md transition-all hover:border-[#B4E5DC] hover:bg-[#087E8B]/55"
          >
            EXPLORE THE OCEAN
          </button>

          <div className="pointer-events-none absolute bottom-10 flex flex-col items-center gap-2 opacity-70">
            <span className="font-mono text-[10px] tracking-[0.28em] text-[#B4E5DC] uppercase">
              Scroll to descend
            </span>
            <span className="h-8 w-[1px] bg-gradient-to-b from-[#75D9E8] to-transparent" />
          </div>
        </section>

        {/* SCENE 01 — THE BLUE BEGINNING */}
        <section
          id="scene-01"
          className="relative flex min-h-[115vh] items-center px-6 py-24 sm:px-12"
        >
          <div className="mx-auto w-full max-w-6xl">
            <div className="max-w-2xl">
              <p className="font-mono text-[11px] tracking-[0.3em] text-[#75D9E8]">
                SCENE 01 · 18M · SUNLIT ZONE
              </p>
              <h2 className="font-display mt-4 text-4xl leading-[1.08] tracking-[0.04em] text-white sm:text-6xl">
                A WORLD BEYOND THE SURFACE
              </h2>
              <p className="mt-5 text-base font-light leading-relaxed text-[#B4E5DC]/85 sm:text-lg">
                An extraordinary world exists beneath every wave. Volumetric shafts of sunlight
                refract through currents alive with microscopic plankton and schooling reef fish.
              </p>
            </div>
          </div>
        </section>

        {/* SCENE 02 — TROPICAL CORAL REEFS */}
        <section
          id="scene-02"
          className="relative flex min-h-[125vh] items-center px-6 py-24 sm:px-12"
        >
          <div className="mx-auto grid w-full max-w-6xl gap-12 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-6">
              <p className="font-mono text-[11px] tracking-[0.3em] text-[#75D9E8]">
                SCENE 02 · 42M · TROPICAL CORAL REEFS
              </p>
              <h2 className="font-display mt-4 text-4xl leading-[1.08] tracking-[0.04em] text-white sm:text-6xl">
                LIFE IN EVERY DIRECTION
              </h2>
              <p className="mt-5 text-base font-light leading-relaxed text-[#B4E5DC]/85 sm:text-lg">
                Explore the vibrant ecosystems that make our oceans extraordinary. Living limestone
                gardens shelter clownfish, blue tangs, butterflyfish, angelfish, and swaying sea
                anemones.
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:col-span-6">
              {[
                {
                  label: 'Symbiosis',
                  title: 'Anemone Sanctuaries',
                  text: 'Clownfish and sea anemones form resilient mutualistic partnerships along shallow reef crests.',
                },
                {
                  label: 'Biodiversity',
                  title: 'Living Reef Architecture',
                  text: 'Covering less than 1% of the seafloor, coral reefs sustain a quarter of all marine species.',
                },
              ].map((item) => (
                <div
                  key={item.title}
                  className="rounded-2xl border border-white/10 bg-[#031B2B]/45 p-6 backdrop-blur-md"
                >
                  <span className="font-mono text-[10px] tracking-[0.25em] text-[#75D9E8] uppercase">
                    {item.label}
                  </span>
                  <h3 className="font-display mt-2 text-2xl text-white">{item.title}</h3>
                  <p className="mt-2 text-sm font-light leading-relaxed text-[#B4E5DC]/80">
                    {item.text}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* SCENE 03 — THE OPEN OCEAN + MARINE LIFE EXPLORER */}
        <section
          id="marine-life"
          className="relative flex min-h-[140vh] flex-col justify-center px-6 py-24 sm:px-12"
        >
          <div className="mx-auto w-full max-w-6xl">
            <div className="max-w-2xl">
              <p className="font-mono text-[11px] tracking-[0.3em] text-[#75D9E8]">
                SCENE 03 · 180M · THE OPEN OCEAN
              </p>
              <h2 className="font-display mt-4 text-4xl leading-[1.08] tracking-[0.04em] text-white sm:text-6xl">
                ENDLESS BLUE. ENDLESS LIFE.
              </h2>
              <p className="mt-5 text-base font-light leading-relaxed text-[#B4E5DC]/85 sm:text-lg">
                Discover the remarkable creatures that travel through the open ocean—from swift
                schools of tuna to soaring manta rays, sea turtles, and distant whale sharks.
              </p>
            </div>

            {/* Interactive Marine Species Showcase (all 13 species) */}
            <div className="mt-12 rounded-3xl border border-white/12 bg-[#031B2B]/55 p-6 backdrop-blur-xl sm:p-8">
              <div className="grid gap-8 lg:grid-cols-12 lg:items-center">
                {/* Active Species Spotlight */}
                <div className="lg:col-span-5">
                  <div className="flex items-center justify-center rounded-2xl border border-white/10 bg-[#062C43]/45 p-6">
                    <SpeciesIllustration id={selectedSpecies.id} className="h-40 w-full max-w-[260px]" />
                  </div>
                </div>

                <div className="lg:col-span-7">
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="font-mono text-[11px] tracking-[0.24em] text-[#75D9E8] uppercase">
                      {selectedSpecies.scientificName}
                    </span>
                    <span className="rounded-full border border-[#75D9E8]/30 bg-[#087E8B]/25 px-3 py-0.5 font-mono text-[10px] tracking-[0.18em] text-[#B4E5DC]">
                      {selectedSpecies.status}
                    </span>
                  </div>

                  <h3 className="font-display mt-2 text-3xl text-white sm:text-4xl">
                    {selectedSpecies.name}
                  </h3>
                  <p className="mt-3 text-sm font-light leading-relaxed text-[#B4E5DC]/90 sm:text-base">
                    {selectedSpecies.description}
                  </p>

                  <div className="mt-6 grid grid-cols-3 gap-4 border-t border-white/10 pt-5">
                    <div>
                      <span className="block font-mono text-[10px] tracking-[0.2em] text-white/50 uppercase">
                        Depth
                      </span>
                      <span className="mt-1 block font-mono text-xs text-[#75D9E8]">
                        {selectedSpecies.depthRange}
                      </span>
                    </div>
                    <div>
                      <span className="block font-mono text-[10px] tracking-[0.2em] text-white/50 uppercase">
                        Size
                      </span>
                      <span className="mt-1 block font-mono text-xs text-[#75D9E8]">
                        {selectedSpecies.size}
                      </span>
                    </div>
                    <div>
                      <span className="block font-mono text-[10px] tracking-[0.2em] text-white/50 uppercase">
                        Habitat
                      </span>
                      <span className="mt-1 block text-xs text-[#B4E5DC]">
                        {selectedSpecies.habitat}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Species Selector Strip */}
              <div className="mt-7 flex flex-wrap gap-2 border-t border-white/10 pt-6">
                {MARINE_SPECIES.map((sp) => {
                  const active = sp.id === selectedSpecies.id;
                  return (
                    <button
                      key={sp.id}
                      type="button"
                      onClick={() => setSelectedSpecies(sp)}
                      className={`rounded-full px-3.5 py-1.5 text-xs tracking-wide transition-all ${
                        active
                          ? 'border border-[#75D9E8] bg-[#087E8B]/50 text-white'
                          : 'border border-white/10 bg-[#062C43]/35 text-[#B4E5DC]/75 hover:border-white/30 hover:text-white'
                      }`}
                    >
                      {sp.name}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        {/* SCENE 04 — THE KELP FOREST */}
        <section
          id="scene-04"
          className="relative flex min-h-[120vh] items-center px-6 py-24 sm:px-12"
        >
          <div className="mx-auto w-full max-w-6xl">
            <div className="ml-auto max-w-2xl">
              <p className="font-mono text-[11px] tracking-[0.3em] text-[#75D9E8]">
                SCENE 04 · 310M · THE KELP FOREST
              </p>
              <h2 className="font-display mt-4 text-4xl leading-[1.08] tracking-[0.04em] text-white sm:text-6xl">
                WHERE THE OCEAN BREATHES
              </h2>
              <p className="mt-5 text-base font-light leading-relaxed text-[#B4E5DC]/85 sm:text-lg">
                Discover the underwater forests that support marine ecosystems. Towering giant kelp
                sways in emerald currents, sheltering seahorses, sea stars, sea urchins, and
                juvenile reef fish.
              </p>
            </div>
          </div>
        </section>

        {/* SCENE 05 — MYSTERIOUS DEEP SEA */}
        <section
          id="deep-sea"
          className="relative flex min-h-[130vh] items-center px-6 py-24 sm:px-12"
        >
          <div className="mx-auto w-full max-w-6xl">
            <div className="max-w-2xl">
              <p className="font-mono text-[11px] tracking-[0.3em] text-[#75D9E8]">
                SCENE 05 · 2,400M · BATHYPELAGIC DEEP
              </p>
              <h2 className="font-display mt-4 text-4xl leading-[1.08] tracking-[0.04em] text-white sm:text-6xl">
                INTO THE UNKNOWN
              </h2>
              <p className="mt-5 text-base font-light leading-relaxed text-[#B4E5DC]/85 sm:text-lg">
                Journey into the mysterious depths of the ocean. Beyond the reach of sunlight,
                bioluminescent jellyfish and lanternfish pulse softly against obsidian abyssal
                trenches.
              </p>
            </div>

            <div className="mt-10 grid gap-5 sm:grid-cols-3">
              {[
                {
                  depth: '1,200m',
                  name: 'Atolla Jellyfish',
                  note: 'Triggers delicate concentric rings of bioluminescent blue light when disturbed.',
                },
                {
                  depth: '2,100m',
                  name: 'Lanternfish',
                  note: 'Tiny photophores line their flanks, creating living constellations across the midnight zone.',
                },
                {
                  depth: '3,400m',
                  name: 'Abyssal Trenches',
                  note: 'Crushing pressure and near-freezing currents harbor ancient, slow-moving deep-sea life.',
                },
              ].map((deepItem) => (
                <div
                  key={deepItem.name}
                  className="rounded-2xl border border-[#75D9E8]/15 bg-[#031B2B]/65 p-6 backdrop-blur-md"
                >
                  <span className="font-mono text-[10px] tracking-[0.26em] text-[#75D9E8]">
                    {deepItem.depth}
                  </span>
                  <h3 className="font-display mt-2 text-2xl text-white">{deepItem.name}</h3>
                  <p className="mt-2 text-sm font-light leading-relaxed text-[#B4E5DC]/75">
                    {deepItem.note}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* SCENE 06 — OCEAN CONSERVATION */}
        <section
          id="conservation"
          className="relative flex min-h-[130vh] items-center px-6 py-24 sm:px-12"
        >
          <div className="mx-auto w-full max-w-6xl">
            <div className="max-w-2xl">
              <p className="font-mono text-[11px] tracking-[0.3em] text-[#75D9E8]">
                SCENE 06 · 3,200M · OCEAN CONSERVATION
              </p>
              <h2 className="font-display mt-4 text-4xl leading-[1.08] tracking-[0.04em] text-white sm:text-6xl">
                THE OCEAN NEEDS US
              </h2>
              <p className="mt-5 text-base font-light leading-relaxed text-[#B4E5DC]/85 sm:text-lg">
                Every species matters. Every ecosystem deserves protection.
              </p>
            </div>

            <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {CONSERVATION_PILLARS.map((pillar) => (
                <div
                  key={pillar.title}
                  className="rounded-2xl border border-white/10 bg-[#031B2B]/55 p-6 backdrop-blur-md"
                >
                  <div className="font-display text-3xl text-[#75D9E8]">{pillar.stat}</div>
                  <p className="mt-1 font-mono text-[10px] tracking-[0.16em] text-[#B4E5DC]/70 uppercase">
                    {pillar.statLabel}
                  </p>
                  <h3 className="mt-4 text-base font-medium tracking-wide text-white">
                    {pillar.title}
                  </h3>
                  <p className="mt-2 text-sm font-light leading-relaxed text-[#B4E5DC]/80">
                    {pillar.detail}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* SCENE 07 — FINAL DEEP OCEAN EXPERIENCE (releases pinned journey naturally) */}
        <section
          id="deep-horizon"
          className="relative flex min-h-screen flex-col items-center justify-center px-6 py-24 text-center"
        >
          <p className="mb-4 font-mono text-[11px] tracking-[0.35em] text-[#75D9E8]/85 uppercase">
            Scene 07 · 4,000m · The Deep Horizon
          </p>
          <h2 className="font-display max-w-4xl text-4xl leading-[1.06] font-normal tracking-[0.05em] text-white sm:text-6xl md:text-7xl">
            THE OCEAN IS ANOTHER WORLD.
          </h2>
          <p className="mt-6 max-w-lg text-base font-light tracking-wide text-[#B4E5DC]/90 sm:text-lg">
            Explore it. Understand it. Protect it.
          </p>

          <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
            <button
              type="button"
              onClick={() => setPureDiveMode(true)}
              className="rounded-full border border-[#75D9E8]/60 bg-[#087E8B]/45 px-8 py-3.5 text-xs font-medium tracking-[0.24em] text-white uppercase backdrop-blur-md transition-all hover:border-[#B4E5DC] hover:bg-[#159BB5]/60"
            >
              DIVE DEEPER
            </button>
            <button
              type="button"
              onClick={() => scrollToTarget('#explore')}
              className="rounded-full border border-white/20 bg-[#031B2B]/50 px-7 py-3.5 text-xs font-medium tracking-[0.2em] text-[#B4E5DC] uppercase backdrop-blur-md transition-all hover:border-white/45 hover:text-white"
            >
              RETURN TO SURFACE
            </button>
          </div>

          <footer className="mt-24 border-t border-white/10 pt-8 text-center">
            <p className="font-display text-xl tracking-[0.25em] text-white/90">NAÏADE</p>
            <p className="mt-2 font-mono text-[10px] tracking-[0.24em] text-[#B4E5DC]/60 uppercase">
              The Deep End · Interactive Ocean & Marine Life Expedition
            </p>
          </footer>
        </section>
      </main>
    </div>
  );
}

export default App;
