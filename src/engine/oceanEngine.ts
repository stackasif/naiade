import { buildMarineSpriteAtlas, type FishSpriteKind, type FishSpriteSet } from './marineSprites';

interface FishEntity {
  active: boolean;
  kind: FishSpriteKind;
  x: number;
  y: number;
  vx: number;
  vy: number;
  baseSpeed: number;
  scale: number;
  depthLayer: 0 | 1 | 2; // 0=bg, 1=mid, 2=fg
  schoolId: number;
  phase: number;
  tailFreq: number;
  angle: number;
  minProgress: number;
  maxProgress: number;
}

interface SchoolCenter {
  x: number;
  y: number;
  vx: number;
  vy: number;
  targetAngle: number;
  timer: number;
}

interface Particle {
  x: number;
  y: number;
  r: number;
  vy: number;
  vx: number;
  alpha: number;
  layer: number;
  biolum: boolean;
}

interface Bubble {
  x: number;
  y: number;
  r: number;
  vy: number;
  wobblePhase: number;
  alpha: number;
}

interface JellyfishEntity {
  x: number;
  y: number;
  scale: number;
  phase: number;
  speedY: number;
  driftX: number;
  minProgress: number;
  maxProgress: number;
  biolum: boolean;
}

interface RayOrTurtle {
  type: 'manta' | 'turtle' | 'whale-shark';
  x: number;
  y: number;
  vx: number;
  vy: number;
  scale: number;
  phase: number;
  minProgress: number;
  maxProgress: number;
}

interface KelpStrand {
  xNorm: number;
  heightFrac: number;
  width: number;
  phase: number;
  layer: number;
}

interface ColorStop {
  p: number;
  top: [number, number, number];
  bottom: [number, number, number];
}

const DEPTH_PALETTE: ColorStop[] = [
  { p: 0.0, top: [12, 134, 152], bottom: [4, 42, 66] },
  { p: 0.18, top: [8, 108, 126], bottom: [3, 32, 52] },
  { p: 0.34, top: [7, 88, 108], bottom: [3, 27, 43] },
  { p: 0.5, top: [6, 62, 92], bottom: [3, 24, 40] },
  { p: 0.64, top: [5, 54, 68], bottom: [2, 20, 32] },
  { p: 0.8, top: [3, 27, 43], bottom: [1, 10, 19] },
  { p: 1.0, top: [2, 18, 31], bottom: [1, 7, 14] },
];

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function sampleWaterColors(progress: number): { top: string; bottom: string } {
  const p = clamp(progress, 0, 1);
  let i = 0;
  while (i < DEPTH_PALETTE.length - 2 && DEPTH_PALETTE[i + 1].p < p) {
    i++;
  }
  const a = DEPTH_PALETTE[i];
  const b = DEPTH_PALETTE[i + 1];
  const span = Math.max(0.0001, b.p - a.p);
  const t = clamp((p - a.p) / span, 0, 1);

  const tr = Math.round(lerp(a.top[0], b.top[0], t));
  const tg = Math.round(lerp(a.top[1], b.top[1], t));
  const tb = Math.round(lerp(a.top[2], b.top[2], t));

  const br = Math.round(lerp(a.bottom[0], b.bottom[0], t));
  const bg = Math.round(lerp(a.bottom[1], b.bottom[1], t));
  const bb = Math.round(lerp(a.bottom[2], b.bottom[2], t));

  return {
    top: `rgb(${tr}, ${tg}, ${tb})`,
    bottom: `rgb(${br}, ${bg}, ${bb})`,
  };
}

export class OceanEngine {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private width = 1280;
  private height = 720;
  private dpr = 1;
  private isMobile = false;
  private reducedMotion = false;

  private sprites: Record<FishSpriteKind, FishSpriteSet>;
  private fishes: FishEntity[] = [];
  private schools: SchoolCenter[] = [];
  private particles: Particle[] = [];
  private bubbles: Bubble[] = [];
  private jellies: JellyfishEntity[] = [];
  private megafauna: RayOrTurtle[] = [];
  private kelp: KelpStrand[] = [];

  private time = 0;
  private lastScrollProgress = 0;

  constructor(canvas: HTMLCanvasElement, reducedMotion: boolean) {
    this.canvas = canvas;
    const context = canvas.getContext('2d', { alpha: false });
    if (!context) {
      throw new Error('Could not acquire 2D rendering context');
    }
    this.ctx = context;
    this.reducedMotion = reducedMotion;
    this.sprites = buildMarineSpriteAtlas();
    this.resize(window.innerWidth, window.innerHeight);
    this.initPools();
  }

  public setReducedMotion(value: boolean) {
    this.reducedMotion = value;
  }

  public resize(w: number, h: number) {
    const prevMobile = this.isMobile;
    this.width = Math.max(320, w);
    this.height = Math.max(320, h);
    this.isMobile = this.width < 768;
    this.dpr = Math.min(window.devicePixelRatio || 1, this.isMobile ? 1.5 : 2);

    this.canvas.width = Math.floor(this.width * this.dpr);
    this.canvas.height = Math.floor(this.height * this.dpr);
    this.canvas.style.width = `${this.width}px`;
    this.canvas.style.height = `${this.height}px`;
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);

    if (prevMobile !== this.isMobile && this.fishes.length > 0) {
      this.initPools();
    }
  }

  private initPools() {
    this.fishes = [];
    this.schools = [];
    this.particles = [];
    this.bubbles = [];
    this.jellies = [];
    this.megafauna = [];
    this.kelp = [];

    // 5 autonomous schools moving in varied directions
    for (let s = 0; s < 5; s++) {
      const dir = s % 2 === 0 ? 1 : -1;
      const angle = dir === 1 ? (Math.random() - 0.5) * 0.25 : Math.PI + (Math.random() - 0.5) * 0.25;
      this.schools.push({
        x: Math.random() * this.width,
        y: this.height * (0.2 + Math.random() * 0.6),
        vx: Math.cos(angle) * 42,
        vy: Math.sin(angle) * 14,
        targetAngle: angle,
        timer: 3 + Math.random() * 5,
      });
    }

    const fishCount = this.isMobile ? 20 : 44;
    const speciesPool: Array<{
      kind: FishSpriteKind;
      minP: number;
      maxP: number;
      scale: number;
    }> = [
      { kind: 'blue-tang', minP: 0.0, maxP: 0.52, scale: 0.52 },
      { kind: 'yellow-tang', minP: 0.0, maxP: 0.45, scale: 0.48 },
      { kind: 'clownfish', minP: 0.16, maxP: 0.42, scale: 0.44 },
      { kind: 'butterflyfish', minP: 0.12, maxP: 0.46, scale: 0.5 },
      { kind: 'angelfish', minP: 0.18, maxP: 0.5, scale: 0.62 },
      { kind: 'moorish-idol', minP: 0.15, maxP: 0.45, scale: 0.54 },
      { kind: 'parrotfish', minP: 0.18, maxP: 0.65, scale: 0.66 },
      { kind: 'lionfish', minP: 0.2, maxP: 0.44, scale: 0.58 },
      { kind: 'tuna', minP: 0.32, maxP: 0.96, scale: 0.72 },
      { kind: 'lanternfish', minP: 0.64, maxP: 1.0, scale: 0.42 },
    ];

    for (let i = 0; i < fishCount; i++) {
      const spec = speciesPool[i % speciesPool.length];
      const layer = (i % 3) as 0 | 1 | 2;
      const layerScale = layer === 0 ? 0.52 : layer === 1 ? 0.85 : 1.25;
      const schoolId = i % this.schools.length;
      const dir = schoolId % 2 === 0 ? 1 : -1;
      const speed = (28 + Math.random() * 34) * (layer === 2 ? 1.28 : layer === 0 ? 0.68 : 1);

      this.fishes.push({
        active: true,
        kind: spec.kind,
        x: Math.random() * (this.width + 240) - 120,
        y: this.height * (0.12 + Math.random() * 0.76),
        vx: dir * speed,
        vy: (Math.random() - 0.5) * 10,
        baseSpeed: speed,
        scale: spec.scale * layerScale * (0.85 + Math.random() * 0.3),
        depthLayer: layer,
        schoolId,
        phase: Math.random() * Math.PI * 2,
        tailFreq: 5.2 + Math.random() * 3.5,
        angle: dir === 1 ? 0 : Math.PI,
        minProgress: spec.minP,
        maxProgress: spec.maxP,
      });
    }

    // Microscopic marine snow particles
    const particleCount = this.isMobile ? 55 : 135;
    for (let i = 0; i < particleCount; i++) {
      const layer = i % 3;
      this.particles.push({
        x: Math.random() * this.width,
        y: Math.random() * this.height,
        r: (0.7 + Math.random() * 1.6) * (layer === 2 ? 1.3 : 0.85),
        vy: -(4 + Math.random() * 9),
        vx: (Math.random() - 0.5) * 8,
        alpha: 0.14 + Math.random() * 0.34,
        layer,
        biolum: i % 4 === 0,
      });
    }

    // Rising bubbles
    const bubbleCount = this.isMobile ? 14 : 32;
    for (let i = 0; i < bubbleCount; i++) {
      this.bubbles.push({
        x: Math.random() * this.width,
        y: Math.random() * this.height,
        r: 1.5 + Math.random() * 4.2,
        vy: -(24 + Math.random() * 38),
        wobblePhase: Math.random() * Math.PI * 2,
        alpha: 0.16 + Math.random() * 0.25,
      });
    }

    // Jellyfish across mid & deep sea
    const jellyCount = this.isMobile ? 4 : 7;
    for (let i = 0; i < jellyCount; i++) {
      const isDeep = i >= 3;
      this.jellies.push({
        x: this.width * (0.1 + (i / jellyCount) * 0.82),
        y: this.height * (0.2 + Math.random() * 0.65),
        scale: 0.65 + Math.random() * 0.6,
        phase: Math.random() * Math.PI * 2,
        speedY: -(6 + Math.random() * 8),
        driftX: (Math.random() - 0.5) * 10,
        minProgress: isDeep ? 0.62 : 0.08,
        maxProgress: isDeep ? 1.0 : 0.65,
        biolum: isDeep,
      });
    }

    // Large pelagic megafauna (Sea Turtle, Manta Ray, Whale Shark)
    this.megafauna = [
      {
        type: 'turtle',
        x: this.width * 0.18,
        y: this.height * 0.42,
        vx: 26,
        vy: -3,
        scale: this.isMobile ? 0.72 : 1.05,
        phase: 0.4,
        minProgress: 0.04,
        maxProgress: 0.56,
      },
      {
        type: 'manta',
        x: this.width * 0.82,
        y: this.height * 0.36,
        vx: -34,
        vy: 4,
        scale: this.isMobile ? 0.75 : 1.15,
        phase: 1.8,
        minProgress: 0.3,
        maxProgress: 0.98,
      },
      {
        type: 'whale-shark',
        x: this.width * -0.15,
        y: this.height * 0.28,
        vx: 16,
        vy: 1,
        scale: this.isMobile ? 0.65 : 1.0,
        phase: 0.9,
        minProgress: 0.36,
        maxProgress: 0.62,
      },
    ];

    // Kelp forest strands
    const kelpCount = this.isMobile ? 10 : 18;
    for (let i = 0; i < kelpCount; i++) {
      this.kelp.push({
        xNorm: (i + 0.3 + Math.random() * 0.4) / kelpCount,
        heightFrac: 0.45 + Math.random() * 0.42,
        width: 10 + Math.random() * 14,
        phase: Math.random() * Math.PI * 2,
        layer: i % 2,
      });
    }
  }

  public render(dt: number, scrollProgress: number) {
    const clampedDt = Math.min(dt, 0.05);
    const motionFactor = this.reducedMotion ? 0.12 : 1;
    this.time += clampedDt * motionFactor;

    const scrollDelta = scrollProgress - this.lastScrollProgress;
    this.lastScrollProgress = scrollProgress;

    const ctx = this.ctx;
    const w = this.width;
    const h = this.height;

    // 1. Depth-interpolated ocean background
    const colors = sampleWaterColors(scrollProgress);
    const bgGrad = ctx.createLinearGradient(0, 0, 0, h);
    bgGrad.addColorStop(0, colors.top);
    bgGrad.addColorStop(1, colors.bottom);
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, w, h);

    // 2. Volumetric surface sun rays (fade out around 0.62)
    const rayIntensity = clamp(1 - scrollProgress / 0.62, 0, 1);
    if (rayIntensity > 0.01) {
      this.drawVolumetricRays(ctx, w, h, rayIntensity);
    }

    // 3. Background whale shark silhouette (open ocean)
    this.updateAndDrawMegafauna(ctx, clampedDt * motionFactor, scrollProgress, scrollDelta, true);

    // 4. Background fish layer (layer 0)
    this.updateSchools(clampedDt * motionFactor);
    this.updateAndDrawFishLayer(ctx, clampedDt * motionFactor, scrollProgress, scrollDelta, 0);

    // 5. Coral reef & kelp environmental silhouettes
    this.drawCoralReefLayer(ctx, w, h, scrollProgress);
    this.drawKelpForest(ctx, w, h, scrollProgress);
    this.drawDeepTrenchSilhouettes(ctx, w, h, scrollProgress);

    // 6. Midground fish layer (layer 1) & Jellyfish
    this.updateAndDrawFishLayer(ctx, clampedDt * motionFactor, scrollProgress, scrollDelta, 1);
    this.updateAndDrawJellyfish(ctx, clampedDt * motionFactor, scrollProgress, scrollDelta);

    // 7. Foreground Manta Ray & Sea Turtle
    this.updateAndDrawMegafauna(ctx, clampedDt * motionFactor, scrollProgress, scrollDelta, false);

    // 8. Particles & Bubbles
    this.updateAndDrawParticles(ctx, clampedDt * motionFactor, scrollProgress, scrollDelta);
    this.updateAndDrawBubbles(ctx, clampedDt * motionFactor, scrollProgress, scrollDelta);

    // 9. Foreground close-pass fish (layer 2)
    this.updateAndDrawFishLayer(ctx, clampedDt * motionFactor, scrollProgress, scrollDelta, 2);
  }

  private drawVolumetricRays(ctx: CanvasRenderingContext2D, w: number, h: number, intensity: number) {
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    const rayCount = this.isMobile ? 4 : 7;

    for (let i = 0; i < rayCount; i++) {
      const sway = Math.sin(this.time * 0.32 + i * 1.3) * 45;
      const topX = w * (0.1 + (i / rayCount) * 0.85) + sway;
      const topW = 35 + (i % 3) * 28;
      const bottomX = topX + 140 + Math.sin(this.time * 0.2 + i) * 30;
      const bottomW = topW * 3.2;

      const grad = ctx.createLinearGradient(topX, 0, bottomX, h * 0.88);
      grad.addColorStop(0, `rgba(180, 229, 220, ${0.14 * intensity})`);
      grad.addColorStop(0.45, `rgba(117, 217, 232, ${0.06 * intensity})`);
      grad.addColorStop(1, 'rgba(21, 155, 181, 0)');

      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(topX - topW * 0.5, -20);
      ctx.lineTo(topX + topW * 0.5, -20);
      ctx.lineTo(bottomX + bottomW * 0.5, h * 0.92);
      ctx.lineTo(bottomX - bottomW * 0.5, h * 0.92);
      ctx.closePath();
      ctx.fill();
    }

    // Subtle surface caustic shimmer
    const causticAlpha = Math.max(0, 1 - (1 - intensity) * 2.2) * 0.12;
    if (causticAlpha > 0.005) {
      const surfGrad = ctx.createLinearGradient(0, 0, 0, h * 0.22);
      surfGrad.addColorStop(0, `rgba(180, 229, 220, ${causticAlpha})`);
      surfGrad.addColorStop(1, 'rgba(117, 217, 232, 0)');
      ctx.fillStyle = surfGrad;
      ctx.fillRect(0, 0, w, h * 0.22);
    }

    ctx.restore();
  }

  private updateSchools(dt: number) {
    for (let i = 0; i < this.schools.length; i++) {
      const s = this.schools[i];
      s.timer -= dt;
      if (s.timer <= 0) {
        s.timer = 4 + Math.random() * 5;
        s.targetAngle += (Math.random() - 0.5) * 0.55;
      }

      // Keep schools within comfortable vertical bounds
      if (s.y < this.height * 0.16) s.targetAngle = Math.abs(s.targetAngle) * 0.4;
      if (s.y > this.height * 0.84) s.targetAngle = -Math.abs(s.targetAngle) * 0.4;

      const desiredVx = Math.cos(s.targetAngle) * 44;
      const desiredVy = Math.sin(s.targetAngle) * 16;
      s.vx = lerp(s.vx, desiredVx, dt * 0.9);
      s.vy = lerp(s.vy, desiredVy, dt * 0.9);

      s.x += s.vx * dt;
      s.y += s.vy * dt;

      if (s.x > this.width + 180) s.x = -180;
      if (s.x < -180) s.x = this.width + 180;
    }
  }

  private updateAndDrawFishLayer(
    ctx: CanvasRenderingContext2D,
    dt: number,
    progress: number,
    scrollDelta: number,
    layer: 0 | 1 | 2
  ) {
    const parallaxY = scrollDelta * this.height * (layer === 0 ? 0.35 : layer === 1 ? 0.85 : 1.4);

    for (let i = 0; i < this.fishes.length; i++) {
      const f = this.fishes[i];
      if (f.depthLayer !== layer) continue;

      // Visibility based on depth range
      const inRange = progress >= f.minProgress - 0.06 && progress <= f.maxProgress + 0.06;
      let depthFade = 1;
      if (progress < f.minProgress) {
        depthFade = clamp(1 - (f.minProgress - progress) / 0.06, 0, 1);
      } else if (progress > f.maxProgress) {
        depthFade = clamp(1 - (progress - f.maxProgress) / 0.06, 0, 1);
      }

      // Schooling steering
      const school = this.schools[f.schoolId];
      const dxToSchool = school.x - f.x;
      const dyToSchool = school.y - f.y;
      const distSq = dxToSchool * dxToSchool + dyToSchool * dyToSchool;

      let targetVx = f.vx;
      let targetVy = f.vy;

      // Align with school + gentle cohesion when within 280px
      if (distSq < 280 * 280) {
        targetVx = lerp(f.vx, school.vx * (f.baseSpeed / 40), dt * 0.7);
        targetVy = lerp(f.vy, school.vy + dyToSchool * 0.08, dt * 0.7);
      }

      // Gentle individual wave wander
      const wander = Math.sin(this.time * 0.9 + f.phase) * 9;
      f.vx = lerp(f.vx, targetVx, dt * 2.0);
      f.vy = lerp(f.vy, targetVy + wander * 0.15, dt * 2.0);

      // Clamp minimum horizontal speed so fish always glide forward
      if (Math.abs(f.vx) < f.baseSpeed * 0.45) {
        f.vx = (f.vx >= 0 ? 1 : -1) * f.baseSpeed * 0.65;
      }

      f.x += f.vx * dt;
      f.y += f.vy * dt - parallaxY;
      f.phase += dt * f.tailFreq;

      // Wrap around screen naturally
      const margin = 150;
      if (f.x > this.width + margin) f.x = -margin;
      if (f.x < -margin) f.x = this.width + margin;
      if (f.y > this.height + 90) f.y = -60;
      if (f.y < -90) f.y = this.height + 60;

      if (!inRange || depthFade <= 0.02) continue;

      const sprite = this.sprites[f.kind];
      const facingLeft = f.vx < 0;
      const tilt = clamp(f.vy / Math.max(20, Math.abs(f.vx)), -0.28, 0.28);
      const tailWag = Math.sin(f.phase) * 0.24;

      ctx.save();
      ctx.translate(f.x, f.y);
      if (facingLeft) {
        ctx.scale(-1, 1);
      }
      ctx.rotate(tilt);
      ctx.scale(f.scale, f.scale);

      // Atmospheric perspective by depth layer
      const layerAlpha = layer === 0 ? 0.46 : layer === 1 ? 0.84 : 0.96;
      ctx.globalAlpha = layerAlpha * depthFade;

      // Subtle body sway
      const bodyPitch = Math.sin(f.phase - 0.8) * 0.025;
      ctx.rotate(bodyPitch);

      // Draw articulated tail first
      ctx.save();
      ctx.translate(-sprite.width * 0.36, 0);
      ctx.rotate(tailWag);
      ctx.drawImage(
        sprite.tail,
        -sprite.tail.width * 0.9,
        -sprite.tail.height * 0.5
      );
      ctx.restore();

      // Draw body
      ctx.drawImage(sprite.body, -sprite.width * 0.5, -sprite.height * 0.5);

      ctx.restore();
    }
  }

  private drawCoralReefLayer(ctx: CanvasRenderingContext2D, w: number, h: number, progress: number) {
    // Peaks in Scene 02 (0.24 - 0.42) and returns gently in Scene 06 Conservation (0.83 - 0.94)
    const reefA = clamp(1 - Math.abs(progress - 0.32) / 0.14, 0, 1);
    const reefB = clamp(1 - Math.abs(progress - 0.88) / 0.1, 0, 1) * 0.75;
    const strength = Math.max(reefA, reefB);
    if (strength <= 0.01) return;

    ctx.save();
    ctx.globalAlpha = strength * 0.78;
    const baseY = h + (1 - strength) * 140;

    // Distant reef ridge
    ctx.fillStyle = '#042336';
    ctx.beginPath();
    ctx.moveTo(0, h);
    for (let x = 0; x <= w + 60; x += 60) {
      const mound = Math.sin(x * 0.008) * 32 + Math.cos(x * 0.021) * 18;
      ctx.lineTo(x, baseY - 120 - mound);
    }
    ctx.lineTo(w, h);
    ctx.closePath();
    ctx.fill();

    // Foreground coral silhouettes & swaying sea fans
    const coralSpots = [0.08, 0.22, 0.37, 0.64, 0.79, 0.91];
    coralSpots.forEach((xPct, idx) => {
      const cx = w * xPct;
      const cy = baseY - 40 - (idx % 2) * 28;
      const sway = Math.sin(this.time * 1.1 + idx) * 6;

      // Staghorn coral branches
      ctx.strokeStyle = idx % 2 === 0 ? 'rgba(13, 94, 110, 0.7)' : 'rgba(21, 128, 138, 0.55)';
      ctx.lineWidth = 6;
      ctx.lineCap = 'round';
      for (let b = -2; b <= 2; b++) {
        ctx.beginPath();
        ctx.moveTo(cx + b * 8, cy + 40);
        ctx.quadraticCurveTo(
          cx + b * 18 + sway * 0.5,
          cy - 10,
          cx + b * 24 + sway,
          cy - 48 - (Math.abs(b) % 2) * 18
        );
        ctx.stroke();
      }
    });

    ctx.restore();
  }

  private drawKelpForest(ctx: CanvasRenderingContext2D, w: number, h: number, progress: number) {
    // Peaks in Scene 04 (0.54 - 0.68)
    const strength = clamp(1 - Math.abs(progress - 0.61) / 0.12, 0, 1);
    if (strength <= 0.01) return;

    ctx.save();
    for (let i = 0; i < this.kelp.length; i++) {
      const k = this.kelp[i];
      const baseX = k.xNorm * w;
      const topY = h * (1 - k.heightFrac * strength);
      const segments = 7;

      ctx.strokeStyle = k.layer === 0 ? 'rgba(6, 54, 62, 0.55)' : 'rgba(10, 86, 88, 0.72)';
      ctx.lineWidth = k.layer === 0 ? 4 : 6;
      ctx.globalAlpha = strength * (k.layer === 0 ? 0.6 : 0.85);

      ctx.beginPath();
      ctx.moveTo(baseX, h + 10);

      let prevX = baseX;
      let prevY = h + 10;

      for (let s = 1; s <= segments; s++) {
        const t = s / segments;
        const sy = lerp(h + 10, topY, t);
        const sway = Math.sin(this.time * 1.15 + k.phase + t * 2.4) * (18 * t);
        const sx = baseX + sway;

        ctx.quadraticCurveTo(prevX, (prevY + sy) * 0.5, sx, sy);

        // Kelp blades
        if (s > 1 && s < segments) {
          const leafDir = s % 2 === 0 ? 1 : -1;
          ctx.save();
          ctx.fillStyle = k.layer === 0 ? 'rgba(14, 92, 92, 0.45)' : 'rgba(22, 126, 118, 0.55)';
          ctx.beginPath();
          ctx.ellipse(
            sx + leafDir * 14,
            sy,
            16,
            4.5,
            leafDir * 0.35 + sway * 0.01,
            0,
            Math.PI * 2
          );
          ctx.fill();
          ctx.restore();
        }

        prevX = sx;
        prevY = sy;
      }
      ctx.stroke();
    }
    ctx.restore();
  }

  private drawDeepTrenchSilhouettes(ctx: CanvasRenderingContext2D, w: number, h: number, progress: number) {
    const strength = clamp((progress - 0.64) / 0.18, 0, 1);
    if (strength <= 0.01) return;

    ctx.save();
    ctx.globalAlpha = strength * 0.72;
    ctx.fillStyle = '#010811';

    // Left abyssal cliff wall
    ctx.beginPath();
    ctx.moveTo(0, h);
    ctx.lineTo(0, h * 0.35);
    ctx.quadraticCurveTo(w * 0.08, h * 0.55, w * 0.14, h * 0.78);
    ctx.lineTo(w * 0.24, h);
    ctx.closePath();
    ctx.fill();

    // Right abyssal ridge
    ctx.beginPath();
    ctx.moveTo(w, h);
    ctx.lineTo(w, h * 0.42);
    ctx.quadraticCurveTo(w * 0.9, h * 0.64, w * 0.82, h * 0.84);
    ctx.lineTo(w * 0.72, h);
    ctx.closePath();
    ctx.fill();

    ctx.restore();
  }

  private updateAndDrawJellyfish(
    ctx: CanvasRenderingContext2D,
    dt: number,
    progress: number,
    scrollDelta: number
  ) {
    for (let i = 0; i < this.jellies.length; i++) {
      const j = this.jellies[i];
      j.phase += dt * 1.9;
      j.y += (j.speedY + Math.sin(j.phase) * 6) * dt - scrollDelta * this.height * 0.7;
      j.x += Math.sin(this.time * 0.45 + j.phase) * 8 * dt + j.driftX * dt;

      if (j.y < -120) j.y = this.height + 120;
      if (j.y > this.height + 140) j.y = -100;
      if (j.x < -80) j.x = this.width + 80;
      if (j.x > this.width + 80) j.x = -80;

      if (progress < j.minProgress - 0.08 || progress > j.maxProgress + 0.08) continue;

      const fade =
        progress < j.minProgress
          ? clamp(1 - (j.minProgress - progress) / 0.08, 0, 1)
          : progress > j.maxProgress
          ? clamp(1 - (progress - j.maxProgress) / 0.08, 0, 1)
          : 1;

      const pulse = Math.sin(j.phase) * 0.14;
      const bellW = 28 * j.scale * (1 + pulse);
      const bellH = 22 * j.scale * (1 - pulse * 0.7);

      ctx.save();
      ctx.translate(j.x, j.y);
      ctx.globalAlpha = fade * (j.biolum ? 0.72 : 0.48);

      // Subtle bioluminescent halo in deep sea
      if (j.biolum) {
        const glow = ctx.createRadialGradient(0, 0, 2, 0, 0, bellW * 2.2);
        glow.addColorStop(0, 'rgba(117, 217, 232, 0.28)');
        glow.addColorStop(1, 'rgba(21, 155, 181, 0)');
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(0, 0, bellW * 2.2, 0, Math.PI * 2);
        ctx.fill();
      }

      // Bell dome
      const bellGrad = ctx.createRadialGradient(0, -bellH * 0.3, 2, 0, 0, bellW);
      bellGrad.addColorStop(0, j.biolum ? 'rgba(180, 229, 220, 0.75)' : 'rgba(180, 229, 220, 0.45)');
      bellGrad.addColorStop(1, 'rgba(117, 217, 232, 0.12)');
      ctx.fillStyle = bellGrad;
      ctx.beginPath();
      ctx.ellipse(0, 0, bellW, bellH, 0, Math.PI, Math.PI * 2);
      ctx.quadraticCurveTo(0, bellH * 0.28, -bellW, 0);
      ctx.fill();

      // Trailing tentacles
      ctx.strokeStyle = j.biolum ? 'rgba(117, 217, 232, 0.42)' : 'rgba(180, 229, 220, 0.25)';
      ctx.lineWidth = 1.2;
      for (let t = -2; t <= 2; t++) {
        ctx.beginPath();
        const tx = t * (bellW * 0.28);
        ctx.moveTo(tx, bellH * 0.1);
        ctx.bezierCurveTo(
          tx + Math.sin(j.phase + t) * 10,
          bellH * 1.4,
          tx - Math.cos(j.phase + t) * 12,
          bellH * 2.6,
          tx + Math.sin(j.phase * 0.8 + t) * 14,
          bellH * 3.8
        );
        ctx.stroke();
      }

      ctx.restore();
    }
  }

  private updateAndDrawMegafauna(
    ctx: CanvasRenderingContext2D,
    dt: number,
    progress: number,
    scrollDelta: number,
    backgroundOnly: boolean
  ) {
    for (let i = 0; i < this.megafauna.length; i++) {
      const m = this.megafauna[i];
      const isBg = m.type === 'whale-shark';
      if (isBg !== backgroundOnly) continue;

      m.phase += dt * (m.type === 'manta' ? 2.1 : m.type === 'turtle' ? 1.8 : 0.9);
      m.x += m.vx * dt;
      m.y += m.vy * dt - scrollDelta * this.height * (isBg ? 0.3 : 0.65);

      if (m.vx > 0 && m.x > this.width + 260) m.x = -260;
      if (m.vx < 0 && m.x < -260) m.x = this.width + 260;
      if (m.y < -160) m.y = this.height + 120;
      if (m.y > this.height + 160) m.y = -120;

      if (progress < m.minProgress - 0.08 || progress > m.maxProgress + 0.08) continue;

      const fade =
        progress < m.minProgress
          ? clamp(1 - (m.minProgress - progress) / 0.08, 0, 1)
          : progress > m.maxProgress
          ? clamp(1 - (progress - m.maxProgress) / 0.08, 0, 1)
          : 1;

      ctx.save();
      ctx.translate(m.x, m.y);
      if (m.vx < 0) ctx.scale(-1, 1);
      ctx.scale(m.scale, m.scale);

      if (m.type === 'manta') {
        ctx.globalAlpha = fade * 0.72;
        const wingBeat = Math.sin(m.phase) * 26;
        ctx.fillStyle = '#07273C';
        ctx.beginPath();
        ctx.moveTo(46, 0);
        ctx.quadraticCurveTo(10, -48 - wingBeat, -18, -72 - wingBeat * 1.2);
        ctx.quadraticCurveTo(-24, -18, -48, 0);
        ctx.quadraticCurveTo(-24, 18, -18, 72 + wingBeat * 0.6);
        ctx.quadraticCurveTo(10, 48 + wingBeat * 0.5, 46, 0);
        ctx.fill();

        // Whip tail
        ctx.strokeStyle = '#07273C';
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(-46, 0);
        ctx.quadraticCurveTo(-85, Math.sin(m.phase) * 8, -125, Math.sin(m.phase + 1) * 10);
        ctx.stroke();

        // Pale underside highlight
        ctx.fillStyle = 'rgba(180, 229, 220, 0.25)';
        ctx.beginPath();
        ctx.ellipse(8, 2, 24, 12, 0, 0, Math.PI * 2);
        ctx.fill();
      } else if (m.type === 'turtle') {
        ctx.globalAlpha = fade * 0.82;
        const flap = Math.sin(m.phase) * 18;

        // Front flipper
        ctx.fillStyle = '#3B6354';
        ctx.beginPath();
        ctx.moveTo(14, 6);
        ctx.quadraticCurveTo(28, 34 + flap, 2, 42 + flap);
        ctx.quadraticCurveTo(-4, 24, 2, 8);
        ctx.fill();

        // Carapace shell
        ctx.fillStyle = '#2B4E44';
        ctx.beginPath();
        ctx.ellipse(0, 0, 32, 18, -0.08, 0, Math.PI * 2);
        ctx.fill();

        // Head
        ctx.fillStyle = '#4B7864';
        ctx.beginPath();
        ctx.ellipse(36, -3, 11, 7, 0.1, 0, Math.PI * 2);
        ctx.fill();
      } else if (m.type === 'whale-shark') {
        // Distant pelagic silhouette
        ctx.globalAlpha = fade * 0.26;
        const tailSweep = Math.sin(m.phase) * 14;
        ctx.fillStyle = '#02121F';
        ctx.beginPath();
        ctx.moveTo(130, -14);
        ctx.quadraticCurveTo(60, -34, -40, -16);
        ctx.lineTo(-125, -34 + tailSweep);
        ctx.lineTo(-105, tailSweep * 0.5);
        ctx.lineTo(-125, 28 + tailSweep);
        ctx.lineTo(-40, 14);
        ctx.quadraticCurveTo(60, 28, 130, 12);
        ctx.closePath();
        ctx.fill();
      }

      ctx.restore();
    }
  }

  private updateAndDrawParticles(
    ctx: CanvasRenderingContext2D,
    dt: number,
    progress: number,
    scrollDelta: number
  ) {
    const deepFactor = clamp((progress - 0.55) / 0.35, 0, 1);

    for (let i = 0; i < this.particles.length; i++) {
      const p = this.particles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt - scrollDelta * this.height * (0.3 + p.layer * 0.35);

      if (p.y < -10) p.y = this.height + 10;
      if (p.y > this.height + 10) p.y = -10;
      if (p.x < -10) p.x = this.width + 10;
      if (p.x > this.width + 10) p.x = -10;

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      if (p.biolum && deepFactor > 0.15) {
        const pulse = 0.55 + 0.45 * Math.sin(this.time * 2.2 + i);
        ctx.fillStyle = `rgba(117, 217, 232, ${p.alpha * 1.4 * deepFactor * pulse})`;
      } else {
        ctx.fillStyle = `rgba(180, 229, 220, ${p.alpha * (1 - deepFactor * 0.35)})`;
      }
      ctx.fill();
    }
  }

  private updateAndDrawBubbles(
    ctx: CanvasRenderingContext2D,
    dt: number,
    progress: number,
    scrollDelta: number
  ) {
    // Bubbles are most abundant in upper/mid zones
    const bubbleVisibility = clamp(1 - (progress - 0.65) / 0.25, 0.2, 1);

    for (let i = 0; i < this.bubbles.length; i++) {
      const b = this.bubbles[i];
      b.wobblePhase += dt * 3.1;
      b.y += b.vy * dt - scrollDelta * this.height * 0.8;
      b.x += Math.sin(b.wobblePhase) * 14 * dt;

      if (b.y < -16) {
        b.y = this.height + 16;
        b.x = Math.random() * this.width;
      }
      if (b.y > this.height + 24) b.y = -12;

      ctx.save();
      ctx.globalAlpha = b.alpha * bubbleVisibility;
      ctx.strokeStyle = 'rgba(180, 229, 220, 0.85)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
      ctx.stroke();

      // Tiny specular dot
      ctx.fillStyle = 'rgba(255, 255, 255, 0.75)';
      ctx.beginPath();
      ctx.arc(b.x - b.r * 0.32, b.y - b.r * 0.32, Math.max(0.6, b.r * 0.22), 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }
}
