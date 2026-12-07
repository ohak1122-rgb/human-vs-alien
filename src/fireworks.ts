interface FireworkParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  size: number;
  life: number;
  maxLife: number;
  twinklePhase: number;
  trail: Array<{ x: number; y: number }>;
}

interface FireworkFlash {
  x: number;
  y: number;
  color: string;
  radius: number;
  life: number;
  maxLife: number;
}

const NEON_PALETTE = [
  '#5cff2e', // neon green
  '#5cf2e8', // neon cyan
  '#ff5ca8', // neon pink
  '#ffe047', // neon gold
  '#b97cff', // neon purple
];

export class VictoryFireworks {
  private canvas: HTMLCanvasElement | null;
  private ctx: CanvasRenderingContext2D | null;
  private particles: FireworkParticle[] = [];
  private flashes: FireworkFlash[] = [];
  private active = false;
  private spawnElapsed = 0;
  private nextSpawnDelay = 0.42;
  private burstCount = 0;
  private dpr = 1;
  private width = 0;
  private height = 0;

  constructor(canvas: HTMLCanvasElement | null) {
    this.canvas = canvas;
    this.ctx = canvas ? canvas.getContext('2d') : null;
    this.resize();
  }

  public resize(): void {
    if (!this.canvas) return;
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.width = Math.max(1, window.innerWidth);
    this.height = Math.max(1, window.innerHeight);
    this.canvas.width = Math.floor(this.width * this.dpr);
    this.canvas.height = Math.floor(this.height * this.dpr);
  }

  public start(): void {
    this.resize();
    this.particles = [];
    this.flashes = [];
    this.active = true;
    this.spawnElapsed = 0;
    this.nextSpawnDelay = 0.42;
    this.burstCount = 0;

    // Immediate opening salvo framing the victory card so fireworks are visible right away
    this.spawnBurst(this.width * 0.22, this.height * 0.28);
    this.spawnBurst(this.width * 0.78, this.height * 0.26);
    this.spawnBurst(this.width * 0.5, this.height * 0.16);
  }

  public stop(): void {
    this.active = false;
    this.particles = [];
    this.flashes = [];
    if (this.ctx && this.canvas) {
      this.ctx.setTransform(1, 0, 0, 1, 0, 0);
      this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    }
  }

  public update(deltaMs: number): void {
    if (!this.ctx || !this.canvas) return;
    if (!this.active && this.particles.length === 0 && this.flashes.length === 0) {
      return;
    }

    const dt = Math.min(0.05, Math.max(0.001, deltaMs / 1000));

    if (this.active) {
      this.spawnElapsed += dt;
      if (this.spawnElapsed >= this.nextSpawnDelay) {
        this.spawnElapsed = 0;
        this.nextSpawnDelay = 0.36 + Math.random() * 0.24;
        this.spawnFramedBurst();
        if (this.burstCount % 3 === 0) {
          this.spawnFramedBurst();
        }
      }
    }

    const drag = Math.pow(0.18, dt);
    const gravity = 115;

    for (let i = this.flashes.length - 1; i >= 0; i--) {
      const f = this.flashes[i];
      f.life -= dt;
      if (f.life <= 0) {
        this.flashes.splice(i, 1);
      }
    }

    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life -= dt;
      if (p.life <= 0) {
        this.particles.splice(i, 1);
        continue;
      }

      p.trail.push({ x: p.x, y: p.y });
      if (p.trail.length > 5) {
        p.trail.shift();
      }

      p.vx *= drag;
      p.vy = p.vy * drag + gravity * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
    }

    this.render();
  }

  private spawnFramedBurst(): void {
    const w = this.width || window.innerWidth;
    const h = this.height || window.innerHeight;
    // Frame bursts in the open bands around the central victory card
    const zone = this.burstCount % 4;
    let cx: number;
    let cy: number;
    if (zone === 0) {
      cx = w * (0.08 + Math.random() * 0.2);
      cy = h * (0.16 + Math.random() * 0.68);
    } else if (zone === 1) {
      cx = w * (0.72 + Math.random() * 0.2);
      cy = h * (0.16 + Math.random() * 0.68);
    } else if (zone === 2) {
      cx = w * (0.18 + Math.random() * 0.64);
      cy = h * (0.1 + Math.random() * 0.16);
    } else {
      cx = w * (0.18 + Math.random() * 0.64);
      cy = h * (0.76 + Math.random() * 0.14);
    }
    this.spawnBurst(cx, cy);
  }

  private spawnBurst(cx: number, cy: number): void {
    const primary = NEON_PALETTE[this.burstCount % NEON_PALETTE.length];
    const secondary = NEON_PALETTE[(this.burstCount + 2) % NEON_PALETTE.length];
    this.burstCount++;

    this.flashes.push({
      x: cx,
      y: cy,
      color: primary,
      radius: 44 + Math.random() * 24,
      life: 0.28,
      maxLife: 0.28,
    });

    const outerCount = 20;
    const baseSpeed = 135 + Math.random() * 75;
    for (let i = 0; i < outerCount; i++) {
      const angle = (Math.PI * 2 * i) / outerCount + (Math.random() - 0.5) * 0.18;
      const speed = baseSpeed * (0.78 + Math.random() * 0.36);
      const maxLife = 0.95 + Math.random() * 0.45;
      this.particles.push({
        x: cx,
        y: cy,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        color: i % 3 === 0 ? secondary : primary,
        size: 2.6 + Math.random() * 1.8,
        life: maxLife,
        maxLife,
        twinklePhase: Math.random() * Math.PI * 2,
        trail: [],
      });
    }

    const innerCount = 10;
    const innerSpeed = baseSpeed * 0.5;
    for (let i = 0; i < innerCount; i++) {
      const angle = (Math.PI * 2 * i) / innerCount + 0.16;
      const speed = innerSpeed * (0.8 + Math.random() * 0.35);
      const maxLife = 0.72 + Math.random() * 0.32;
      this.particles.push({
        x: cx,
        y: cy,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        color: '#ffe047',
        size: 2.0 + Math.random() * 1.4,
        life: maxLife,
        maxLife,
        twinklePhase: Math.random() * Math.PI * 2,
        trail: [],
      });
    }
  }

  private render(): void {
    if (!this.ctx || !this.canvas) return;
    const ctx = this.ctx;
    const w = this.width;
    const h = this.height;

    ctx.save();
    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    ctx.globalCompositeOperation = 'lighter';

    for (const f of this.flashes) {
      const p = 1 - f.life / f.maxLife;
      const alpha = (1 - p) * 0.55;
      const r = f.radius * (0.35 + p * 0.9);
      const grad = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, r);
      grad.addColorStop(0, '#ffffff');
      grad.addColorStop(0.35, f.color);
      grad.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.globalAlpha = alpha;
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(f.x, f.y, r, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.lineCap = 'round';
    for (const p of this.particles) {
      const lifeRatio = Math.max(0, p.life / p.maxLife);
      const twinkle =
        lifeRatio < 0.45
          ? 0.55 + 0.45 * Math.sin((1 - lifeRatio) * 38 + p.twinklePhase)
          : 1;
      const alpha = Math.min(1, lifeRatio * 1.35) * twinkle;

      if (p.trail.length >= 2) {
        ctx.strokeStyle = p.color;
        ctx.lineWidth = p.size * 1.15;
        ctx.globalAlpha = alpha * 0.55;
        ctx.beginPath();
        ctx.moveTo(p.trail[0].x, p.trail[0].y);
        for (let t = 1; t < p.trail.length; t++) {
          ctx.lineTo(p.trail[t].x, p.trail[t].y);
        }
        ctx.lineTo(p.x, p.y);
        ctx.stroke();
      }

      // Outer neon halo
      ctx.globalAlpha = alpha * 0.45;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size * 2.1, 0, Math.PI * 2);
      ctx.fill();

      // Bright particle core
      ctx.globalAlpha = alpha;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();

      // Crisp white-hot center
      ctx.globalAlpha = alpha * 0.9;
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size * 0.46, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }
}
