export type FishSpriteKind =
  | 'clownfish'
  | 'blue-tang'
  | 'butterflyfish'
  | 'angelfish'
  | 'lionfish'
  | 'moorish-idol'
  | 'parrotfish'
  | 'yellow-tang'
  | 'tuna'
  | 'lanternfish';

export interface FishSpriteSet {
  body: HTMLCanvasElement;
  tail: HTMLCanvasElement;
  width: number;
  height: number;
}

function createOffscreen(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;
  return [c, ctx];
}

function drawFusiformBody(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  topColor: string,
  midColor: string,
  bellyColor: string,
  finColor: string,
  drawPattern: (ctx: CanvasRenderingContext2D, w: number, h: number) => void,
  options?: {
    disc?: boolean;
    tallDorsal?: boolean;
    lionSpines?: boolean;
    biolum?: boolean;
  }
) {
  const cy = h * 0.5;
  const disc = options?.disc ?? false;
  const bodyRx = w * 0.42;
  const bodyRy = disc ? h * 0.34 : h * 0.22;
  const cx = w * 0.52;

  ctx.save();

  // Dorsal & anal fins behind body
  ctx.fillStyle = finColor;
  if (options?.tallDorsal) {
    // Moorish idol sweeping pennant
    ctx.beginPath();
    ctx.moveTo(cx + bodyRx * 0.15, cy - bodyRy * 0.8);
    ctx.quadraticCurveTo(cx - w * 0.08, cy - h * 0.48, cx - w * 0.38, cy - h * 0.44);
    ctx.quadraticCurveTo(cx - w * 0.1, cy - h * 0.25, cx - bodyRx * 0.55, cy - bodyRy * 0.45);
    ctx.closePath();
    ctx.fill();
  } else if (options?.lionSpines) {
    // Fan-like lionfish dorsal rays
    for (let i = 0; i < 8; i++) {
      const t = i / 7;
      const bx = cx + bodyRx * (0.35 - t * 0.9);
      const by = cy - bodyRy * 0.72;
      const tipX = bx - w * (0.06 + t * 0.08);
      const tipY = cy - h * (0.44 - Math.abs(t - 0.45) * 0.16);
      ctx.strokeStyle = i % 2 === 0 ? '#D8C7B4' : '#8C3327';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(bx, by);
      ctx.quadraticCurveTo(bx - 6, (by + tipY) * 0.5, tipX, tipY);
      ctx.stroke();
    }
  } else {
    // Natural dorsal fin
    ctx.beginPath();
    ctx.moveTo(cx + bodyRx * 0.22, cy - bodyRy * 0.82);
    ctx.quadraticCurveTo(cx - bodyRx * 0.15, cy - bodyRy * 1.48, cx - bodyRx * 0.65, cy - bodyRy * 0.65);
    ctx.lineTo(cx - bodyRx * 0.5, cy - bodyRy * 0.4);
    ctx.closePath();
    ctx.fill();
  }

  // Anal fin
  ctx.beginPath();
  ctx.moveTo(cx - bodyRx * 0.1, cy + bodyRy * 0.82);
  ctx.quadraticCurveTo(cx - bodyRx * 0.4, cy + bodyRy * 1.32, cx - bodyRx * 0.68, cy + bodyRy * 0.52);
  ctx.closePath();
  ctx.fill();

  // Main fish body silhouette
  ctx.beginPath();
  ctx.moveTo(cx + bodyRx, cy);
  ctx.bezierCurveTo(
    cx + bodyRx * 0.75,
    cy - bodyRy * 1.05,
    cx - bodyRx * 0.45,
    cy - bodyRy * 0.95,
    cx - bodyRx * 0.95,
    cy - bodyRy * 0.18
  );
  ctx.lineTo(cx - bodyRx * 0.95, cy + bodyRy * 0.18);
  ctx.bezierCurveTo(
    cx - bodyRx * 0.45,
    cy + bodyRy * 0.95,
    cx + bodyRx * 0.75,
    cy + bodyRy * 1.05,
    cx + bodyRx,
    cy
  );
  ctx.closePath();

  const grad = ctx.createLinearGradient(cx, cy - bodyRy, cx, cy + bodyRy);
  grad.addColorStop(0, topColor);
  grad.addColorStop(0.55, midColor);
  grad.addColorStop(1, bellyColor);
  ctx.fillStyle = grad;
  ctx.fill();

  // Clip patterns to body
  ctx.save();
  ctx.clip();
  drawPattern(ctx, w, h);

  // Subtle countershading sheen
  const sheen = ctx.createRadialGradient(
    cx + bodyRx * 0.2,
    cy - bodyRy * 0.25,
    2,
    cx,
    cy,
    bodyRx
  );
  sheen.addColorStop(0, 'rgba(255,255,255,0.22)');
  sheen.addColorStop(1, 'rgba(3,27,43,0.18)');
  ctx.fillStyle = sheen;
  ctx.fillRect(0, 0, w, h);
  ctx.restore();

  // Subtle gill line
  ctx.strokeStyle = 'rgba(3, 27, 43, 0.32)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.arc(cx + bodyRx * 0.42, cy + 1, bodyRy * 0.48, Math.PI * 0.72, Math.PI * 1.28);
  ctx.stroke();

  // Pectoral fin
  ctx.fillStyle = finColor;
  ctx.globalAlpha = 0.75;
  ctx.beginPath();
  ctx.moveTo(cx + bodyRx * 0.32, cy + bodyRy * 0.15);
  ctx.quadraticCurveTo(cx + bodyRx * 0.02, cy + bodyRy * 0.55, cx - bodyRx * 0.12, cy + bodyRy * 0.25);
  ctx.closePath();
  ctx.fill();
  ctx.globalAlpha = 1;

  // Eye with specular highlight
  const eyeX = cx + bodyRx * 0.68;
  const eyeY = cy - bodyRy * 0.14;
  const eyeR = Math.max(2.6, bodyRy * 0.16);
  ctx.fillStyle = options?.biolum ? '#75D9E8' : '#101C26';
  ctx.beginPath();
  ctx.arc(eyeX, eyeY, eyeR, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  ctx.beginPath();
  ctx.arc(eyeX + eyeR * 0.28, eyeY - eyeR * 0.28, eyeR * 0.32, 0, Math.PI * 2);
  ctx.fill();

  // Optional subtle bioluminescent photophores along flank
  if (options?.biolum) {
    for (let i = 0; i < 6; i++) {
      const px = cx + bodyRx * (0.35 - i * 0.2);
      const py = cy + bodyRy * 0.35;
      ctx.fillStyle = 'rgba(117, 217, 232, 0.85)';
      ctx.beginPath();
      ctx.arc(px, py, 1.7, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  ctx.restore();
}

function createTailCanvas(w: number, h: number, color: string, accent: string, forked = false): HTMLCanvasElement {
  const [c, ctx] = createOffscreen(w, h);
  const cy = h * 0.5;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(w * 0.92, cy - h * 0.08);
  if (forked) {
    ctx.quadraticCurveTo(w * 0.45, cy - h * 0.38, w * 0.08, cy - h * 0.36);
    ctx.quadraticCurveTo(w * 0.46, cy, w * 0.08, cy + h * 0.36);
    ctx.quadraticCurveTo(w * 0.45, cy + h * 0.38, w * 0.92, cy + h * 0.08);
  } else {
    ctx.quadraticCurveTo(w * 0.35, cy - h * 0.34, w * 0.12, cy - h * 0.24);
    ctx.quadraticCurveTo(w * 0.04, cy, w * 0.12, cy + h * 0.24);
    ctx.quadraticCurveTo(w * 0.35, cy + h * 0.34, w * 0.92, cy + h * 0.08);
  }
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = accent;
  ctx.lineWidth = 1.5;
  ctx.stroke();
  return c;
}

export function buildMarineSpriteAtlas(): Record<FishSpriteKind, FishSpriteSet> {
  const w = 140;
  const h = 92;
  const tailW = 46;
  const tailH = 68;

  const make = (
    top: string,
    mid: string,
    belly: string,
    fin: string,
    tailColor: string,
    tailAccent: string,
    pattern: (ctx: CanvasRenderingContext2D, w: number, h: number) => void,
    opts?: { disc?: boolean; tallDorsal?: boolean; lionSpines?: boolean; biolum?: boolean; forked?: boolean }
  ): FishSpriteSet => {
    const [body, ctx] = createOffscreen(w, h);
    drawFusiformBody(ctx, w, h, top, mid, belly, fin, pattern, opts);
    const tail = createTailCanvas(tailW, tailH, tailColor, tailAccent, opts?.forked);
    return { body, tail, width: w, height: h };
  };

  return {
    clownfish: make(
      '#D95B26',
      '#EA6E32',
      '#B84316',
      'rgba(234,110,50,0.9)',
      '#EA6E32',
      '#1A1E24',
      (ctx, bw, bh) => {
        ctx.fillStyle = '#F3F7F8';
        ctx.strokeStyle = '#141B22';
        ctx.lineWidth = 2;
        [0.62, 0.42, 0.22].forEach((xPct) => {
          ctx.beginPath();
          ctx.ellipse(bw * xPct, bh * 0.5, 6.5, bh * 0.35, 0.08, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        });
      }
    ),
    'blue-tang': make(
      '#155BB5',
      '#1E70D4',
      '#0F438A',
      '#1964C4',
      '#E6C547',
      '#10243E',
      (ctx, bw, bh) => {
        ctx.fillStyle = '#0D1E33';
        ctx.beginPath();
        ctx.ellipse(bw * 0.48, bh * 0.42, bw * 0.24, bh * 0.1, -0.1, 0, Math.PI * 2);
        ctx.fill();
      },
      { forked: true }
    ),
    butterflyfish: make(
      '#EAEFF2',
      '#DCE4E8',
      '#C8D3DA',
      '#E5BA3B',
      '#E5BA3B',
      'rgba(255,255,255,0.4)',
      (ctx, bw, bh) => {
        ctx.strokeStyle = 'rgba(30, 56, 76, 0.25)';
        ctx.lineWidth = 1.6;
        for (let i = 0; i < 6; i++) {
          ctx.beginPath();
          ctx.moveTo(bw * (0.28 + i * 0.08), bh * 0.2);
          ctx.lineTo(bw * (0.2 + i * 0.08), bh * 0.8);
          ctx.stroke();
        }
        ctx.fillStyle = '#132433';
        ctx.fillRect(bw * 0.72, bh * 0.15, 6, bh * 0.7);
      },
      { disc: true }
    ),
    angelfish: make(
      '#1C498C',
      '#2866B8',
      '#14356B',
      '#E0A82E',
      '#E0A82E',
      'rgba(255,255,255,0.35)',
      (ctx, bw, bh) => {
        ctx.strokeStyle = '#E6B845';
        ctx.lineWidth = 2.1;
        for (let i = 0; i < 7; i++) {
          ctx.beginPath();
          ctx.moveTo(bw * 0.15, bh * (0.24 + i * 0.08));
          ctx.quadraticCurveTo(bw * 0.5, bh * (0.3 + i * 0.08), bw * 0.85, bh * (0.22 + i * 0.08));
          ctx.stroke();
        }
      },
      { disc: true }
    ),
    lionfish: make(
      '#9E382B',
      '#C25241',
      '#78261C',
      'rgba(218, 198, 178, 0.65)',
      'rgba(218, 198, 178, 0.5)',
      '#78261C',
      (ctx, bw, bh) => {
        ctx.fillStyle = '#E8DDD0';
        for (let i = 0; i < 6; i++) {
          ctx.fillRect(bw * (0.2 + i * 0.11), bh * 0.18, 4.5, bh * 0.65);
        }
      },
      { lionSpines: true }
    ),
    'moorish-idol': make(
      '#E6ECEE',
      '#DCE4E8',
      '#C8D4DA',
      '#E6ECEE',
      '#14222E',
      '#E2C044',
      (ctx, bw, bh) => {
        ctx.fillStyle = '#13222E';
        ctx.fillRect(bw * 0.64, bh * 0.14, 13, bh * 0.72);
        ctx.fillRect(bw * 0.32, bh * 0.16, 15, bh * 0.68);
        ctx.fillStyle = '#E2C044';
        ctx.fillRect(bw * 0.45, bh * 0.2, 16, bh * 0.6);
      },
      { disc: true, tallDorsal: true }
    ),
    parrotfish: make(
      '#0E7E8B',
      '#189DB0',
      '#46B896',
      'rgba(230, 148, 86, 0.8)',
      '#159BB5',
      '#E69456',
      (ctx, bw, bh) => {
        ctx.fillStyle = 'rgba(117, 217, 232, 0.3)';
        ctx.beginPath();
        ctx.ellipse(bw * 0.52, bh * 0.42, bw * 0.25, bh * 0.1, 0, 0, Math.PI * 2);
        ctx.fill();
      },
      { forked: true }
    ),
    'yellow-tang': make(
      '#DFBE36',
      '#EED24C',
      '#C9A426',
      '#EED24C',
      '#EED24C',
      'rgba(255,255,255,0.4)',
      (ctx, bw, bh) => {
        ctx.fillStyle = 'rgba(255, 248, 210, 0.35)';
        ctx.fillRect(bw * 0.22, bh * 0.48, 12, 3);
      },
      { disc: true }
    ),
    tuna: make(
      '#13344D',
      '#275A7B',
      '#A8C8D8',
      'rgba(148, 194, 214, 0.7)',
      '#1E4B69',
      'rgba(180,229,220,0.4)',
      (ctx, bw, bh) => {
        ctx.fillStyle = 'rgba(180, 229, 220, 0.25)';
        ctx.fillRect(bw * 0.24, bh * 0.56, bw * 0.5, 3);
      },
      { forked: true }
    ),
    lanternfish: make(
      '#081E30',
      '#0E2D45',
      '#143B59',
      'rgba(117, 217, 232, 0.38)',
      'rgba(117, 217, 232, 0.35)',
      'rgba(117, 217, 232, 0.55)',
      () => {},
      { biolum: true, forked: true }
    ),
  };
}
