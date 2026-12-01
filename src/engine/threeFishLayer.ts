import * as THREE from 'three';

export type ThreeFishSpecies =
  | 'clownfish'
  | 'yellow-tang'
  | 'blue-tang'
  | 'butterflyfish'
  | 'angelfish'
  | 'parrotfish';

interface Fish3DInstance {
  group: THREE.Group;
  bodyMesh: THREE.Mesh;
  basePositions: Float32Array;
  species: ThreeFishSpecies;
  pos: THREE.Vector3;
  vel: THREE.Vector3;
  baseSpeed: number;
  phase: number;
  tailFreq: number;
  schoolId: number;
  targetAngle: number;
  turnTimer: number;
  depthZ: number;
}

function createFishSkinTexture(species: ThreeFishSpecies): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 256;
  const ctx = c.getContext('2d')!;

  if (species === 'clownfish') {
    const grad = ctx.createLinearGradient(0, 0, 0, 256);
    grad.addColorStop(0, '#D9531E');
    grad.addColorStop(0.5, '#F06C2F');
    grad.addColorStop(1, '#B94214');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 256);

    // Three signature white bands with dark edges
    [130, 265, 395].forEach((x, idx) => {
      const w = idx === 1 ? 42 : 30;
      ctx.fillStyle = '#12181E';
      ctx.fillRect(x - w * 0.65, 0, w * 1.3, 256);
      ctx.fillStyle = '#F5F8FA';
      ctx.fillRect(x - w * 0.48, 0, w * 0.96, 256);
    });
  } else if (species === 'yellow-tang') {
    const grad = ctx.createLinearGradient(0, 0, 0, 256);
    grad.addColorStop(0, '#E8C52E');
    grad.addColorStop(0.55, '#F5DA4E');
    grad.addColorStop(1, '#D1AB22');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 256);
    // Subtle white caudal spine mark
    ctx.fillStyle = '#FAF8EA';
    ctx.fillRect(65, 118, 34, 14);
  } else if (species === 'blue-tang') {
    const grad = ctx.createLinearGradient(0, 0, 0, 256);
    grad.addColorStop(0, '#134EA1');
    grad.addColorStop(0.5, '#1B6ED8');
    grad.addColorStop(1, '#0F3E82');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 256);

    // Black palette marking
    ctx.fillStyle = '#091524';
    ctx.beginPath();
    ctx.ellipse(260, 96, 130, 42, -0.06, 0, Math.PI * 2);
    ctx.fill();

    // Yellow tail region
    ctx.fillStyle = '#ECC83E';
    ctx.fillRect(0, 40, 95, 176);
  } else if (species === 'butterflyfish') {
    ctx.fillStyle = '#E8EFF2';
    ctx.fillRect(0, 0, 512, 256);
    ctx.strokeStyle = 'rgba(22, 48, 68, 0.24)';
    ctx.lineWidth = 4;
    for (let i = 0; i < 10; i++) {
      ctx.beginPath();
      ctx.moveTo(120 + i * 32, 20);
      ctx.lineTo(75 + i * 32, 236);
      ctx.stroke();
    }
    // Ocular band
    ctx.fillStyle = '#112230';
    ctx.fillRect(390, 0, 26, 256);
    // Yellow trim
    ctx.fillStyle = '#E6B83A';
    ctx.fillRect(0, 0, 512, 26);
    ctx.fillRect(0, 230, 512, 26);
  } else if (species === 'angelfish') {
    const grad = ctx.createLinearGradient(0, 0, 0, 256);
    grad.addColorStop(0, '#1B4A8E');
    grad.addColorStop(0.5, '#2462B5');
    grad.addColorStop(1, '#123366');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 256);
    ctx.strokeStyle = '#E5B43B';
    ctx.lineWidth = 5;
    for (let y = 30; y < 230; y += 26) {
      ctx.beginPath();
      ctx.moveTo(40, y);
      ctx.quadraticCurveTo(256, y + 18, 470, y - 4);
      ctx.stroke();
    }
    ctx.fillStyle = '#0D1D33';
    ctx.fillRect(380, 10, 38, 236);
  } else {
    // Parrotfish
    const grad = ctx.createLinearGradient(0, 0, 0, 256);
    grad.addColorStop(0, '#0E7B8C');
    grad.addColorStop(0.5, '#159BB5');
    grad.addColorStop(1, '#43B898');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 256);
    ctx.fillStyle = 'rgba(232, 148, 86, 0.35)';
    ctx.fillRect(140, 102, 220, 48);
  }

  // Subtle scale shimmer texture across all species
  ctx.fillStyle = 'rgba(255, 255, 255, 0.05)';
  for (let x = 20; x < 500; x += 20) {
    for (let y = 20; y < 240; y += 20) {
      ctx.beginPath();
      ctx.arc(x + ((y / 20) % 2) * 10, y, 7, 0, Math.PI);
      ctx.fill();
    }
  }

  // Realistic eye (near nose x = 445)
  ctx.fillStyle = '#0B1622';
  ctx.beginPath();
  ctx.arc(442, 102, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.arc(446, 97, 4.5, 0, Math.PI * 2);
  ctx.fill();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function buildContouredFishGeometry(discShaped: boolean): THREE.BufferGeometry {
  // Lofted parametric fish body along Z: -0.55 (tail tip) to +0.5 (snout)
  const segmentsZ = 24;
  const segmentsRadial = 16;
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let iz = 0; iz <= segmentsZ; iz++) {
    const t = iz / segmentsZ; // 0 = tail tip, 1 = snout
    const z = (t - 0.5) * 1.1;

    // Height & thickness profile
    let ry = 0;
    let rx = 0;

    if (t < 0.22) {
      // Caudal fin flare -> peduncle
      const ft = t / 0.22;
      ry = THREE.MathUtils.lerp(discShaped ? 0.24 : 0.19, 0.055, ft);
      rx = THREE.MathUtils.lerp(0.012, 0.032, ft);
    } else {
      // Main body ellipsoid
      const bt = (t - 0.22) / 0.78; // 0 = peduncle, 1 = snout
      const arch = Math.sin(Math.pow(bt, 0.72) * Math.PI);
      ry = (discShaped ? 0.34 : 0.21) * arch + 0.015 * (1 - bt);
      rx = (discShaped ? 0.085 : 0.115) * arch + 0.01 * (1 - bt);
    }

    for (let ir = 0; ir <= segmentsRadial; ir++) {
      const theta = (ir / segmentsRadial) * Math.PI * 2;
      const x = Math.cos(theta) * rx;
      const y = Math.sin(theta) * ry;
      positions.push(x, y, z);
      uvs.push(t, ir / segmentsRadial);
    }
  }

  for (let iz = 0; iz < segmentsZ; iz++) {
    for (let ir = 0; ir < segmentsRadial; ir++) {
      const a = iz * (segmentsRadial + 1) + ir;
      const b = a + segmentsRadial + 1;
      const c = a + 1;
      const d = b + 1;
      indices.push(a, b, c);
      indices.push(c, b, d);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

export class ThreeFishLayer {
  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private fog: THREE.FogExp2;
  private sunLight: THREE.DirectionalLight;
  private fishes: Fish3DInstance[] = [];
  private geometries: THREE.BufferGeometry[] = [];
  private materials: THREE.Material[] = [];
  private textures: THREE.Texture[] = [];
  private reducedMotion = false;
  private isMobile = false;
  private time = 0;

  constructor(canvas: HTMLCanvasElement, reducedMotion: boolean) {
    this.reducedMotion = reducedMotion;
    this.isMobile = window.innerWidth < 768;

    this.renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: !this.isMobile,
      powerPreference: 'high-performance',
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, this.isMobile ? 1.5 : 2));
    this.renderer.setSize(window.innerWidth, window.innerHeight, false);
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;

    this.scene = new THREE.Scene();
    this.fog = new THREE.FogExp2(0x0b2d4a, 0.032);
    this.scene.fog = this.fog;

    this.camera = new THREE.PerspectiveCamera(
      48,
      window.innerWidth / Math.max(1, window.innerHeight),
      0.1,
      80
    );
    this.camera.position.set(0, 0, 12);

    // Underwater lighting
    const hemi = new THREE.HemisphereLight(0x75d9e8, 0x061827, 1.35);
    this.scene.add(hemi);

    this.sunLight = new THREE.DirectionalLight(0xb4e5dc, 1.8);
    this.sunLight.position.set(4, 14, 8);
    this.scene.add(this.sunLight);

    const rimLight = new THREE.DirectionalLight(0x02d8e9, 0.55);
    rimLight.position.set(-8, -4, -6);
    this.scene.add(rimLight);

    this.initFishSchool();
  }

  public setReducedMotion(value: boolean) {
    this.reducedMotion = value;
  }

  public resize(width: number, height: number) {
    this.isMobile = width < 768;
    this.camera.aspect = width / Math.max(1, height);
    this.camera.updateProjectionMatrix();
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, this.isMobile ? 1.5 : 2));
    this.renderer.setSize(width, height, false);
  }

  private initFishSchool() {
    const speciesOrder: ThreeFishSpecies[] = [
      'clownfish',
      'yellow-tang',
      'blue-tang',
      'butterflyfish',
      'angelfish',
      'parrotfish',
    ];

    const discGeo = buildContouredFishGeometry(true);
    const fusiformGeo = buildContouredFishGeometry(false);
    this.geometries.push(discGeo, fusiformGeo);

    const matMap = new Map<ThreeFishSpecies, THREE.MeshStandardMaterial>();
    for (const sp of speciesOrder) {
      const tex = createFishSkinTexture(sp);
      this.textures.push(tex);
      const mat = new THREE.MeshStandardMaterial({
        map: tex,
        roughness: 0.38,
        metalness: 0.08,
      });
      this.materials.push(mat);
      matMap.set(sp, mat);
    }

    const total = this.isMobile ? 10 : 22;
    for (let i = 0; i < total; i++) {
      const sp = speciesOrder[i % speciesOrder.length];
      const isDisc = sp === 'yellow-tang' || sp === 'blue-tang' || sp === 'butterflyfish' || sp === 'angelfish';
      const sourceGeo = isDisc ? discGeo : fusiformGeo;
      const geo = sourceGeo.clone();
      this.geometries.push(geo);

      const basePositions = new Float32Array(
        (geo.attributes.position as THREE.BufferAttribute).array as Float32Array
      );

      const mesh = new THREE.Mesh(geo, matMap.get(sp)!);
      const group = new THREE.Group();
      group.add(mesh);

      // Depth distribution: foreground (+2..+4), midground (-4..0), background (-14..-6)
      const layer = i % 3;
      const depthZ = layer === 2 ? 2.5 - Math.random() * 2 : layer === 1 ? -2 - Math.random() * 4 : -8 - Math.random() * 6;
      const scale =
        (sp === 'clownfish' ? 0.78 : sp === 'angelfish' ? 1.05 : 0.92) *
        (0.85 + Math.random() * 0.35);

      group.scale.setScalar(scale);

      const dir = i % 2 === 0 ? 1 : -1;
      const speed = (1.3 + Math.random() * 1.4) * (layer === 2 ? 1.25 : layer === 0 ? 0.75 : 1);
      const x = (Math.random() - 0.5) * 24;
      const y = (Math.random() - 0.5) * 9;

      group.position.set(x, y, depthZ);
      this.scene.add(group);

      this.fishes.push({
        group,
        bodyMesh: mesh,
        basePositions,
        species: sp,
        pos: group.position,
        vel: new THREE.Vector3(dir * speed, (Math.random() - 0.5) * 0.25, 0),
        baseSpeed: speed,
        phase: Math.random() * Math.PI * 2,
        tailFreq: 6.5 + Math.random() * 3.5,
        schoolId: i % 3,
        targetAngle: dir === 1 ? 0 : Math.PI,
        turnTimer: 3 + Math.random() * 6,
        depthZ,
      });
    }
  }

  public render(dt: number, scrollProgress: number) {
    const clampedDt = Math.min(dt, 0.05);
    const motionScale = this.reducedMotion ? 0.1 : 1;
    this.time += clampedDt * motionScale;

    // Smooth underwater camera & fog adaptation with scroll depth
    const fogColor = new THREE.Color().lerpColors(
      new THREE.Color(0x0b2d4a),
      new THREE.Color(0x061827),
      Math.min(1, scrollProgress * 1.2)
    );
    this.fog.color.copy(fogColor);
    this.sunLight.intensity = Math.max(0.45, 1.85 - scrollProgress * 1.15);

    // Subtle vertical camera drift with scroll
    this.camera.position.y = Math.sin(this.time * 0.25) * 0.15 - scrollProgress * 1.2;

    const boundX = 15;
    const boundY = 5.6;

    for (let i = 0; i < this.fishes.length; i++) {
      const f = this.fishes[i];
      f.turnTimer -= clampedDt * motionScale;
      if (f.turnTimer <= 0) {
        f.turnTimer = 4 + Math.random() * 6;
        f.vel.y = (Math.random() - 0.5) * 0.45;
      }

      // Gentle vertical undulation
      f.pos.x += f.vel.x * clampedDt * motionScale;
      f.pos.y += (f.vel.y + Math.sin(this.time * 0.8 + f.phase) * 0.12) * clampedDt * motionScale;

      if (f.pos.x > boundX) f.pos.x = -boundX;
      if (f.pos.x < -boundX) f.pos.x = boundX;
      if (f.pos.y > boundY) f.pos.y = -boundY;
      if (f.pos.y < -boundY) f.pos.y = boundY;

      // Orient fish along swimming direction (+Z is snout in geometry)
      const yaw = Math.atan2(f.vel.x, f.vel.z * 0.2 + 0.001);
      f.group.rotation.y = yaw;
      f.group.rotation.x = THREE.MathUtils.clamp(-f.vel.y * 0.22, -0.25, 0.25);

      // 3D sinusoidal spine & tail undulation
      f.phase += clampedDt * f.tailFreq * motionScale;
      const posAttr = f.bodyMesh.geometry.attributes.position as THREE.BufferAttribute;
      const arr = posAttr.array as Float32Array;
      const base = f.basePositions;

      for (let v = 0; v < arr.length; v += 3) {
        const bx = base[v];
        const bz = base[v + 2];
        // Tail is at negative Z (-0.55), snout at positive Z (+0.55)
        const tailWeight = Math.pow(THREE.MathUtils.clamp((0.45 - bz) / 1.0, 0, 1), 1.65);
        const wave = Math.sin(f.phase - bz * 6.2) * 0.095 * tailWeight;
        arr[v] = bx + wave;
      }
      posAttr.needsUpdate = true;
    }

    this.renderer.render(this.scene, this.camera);
  }

  public dispose() {
    for (const g of this.geometries) g.dispose();
    for (const m of this.materials) m.dispose();
    for (const t of this.textures) t.dispose();
    this.renderer.dispose();
  }
}
