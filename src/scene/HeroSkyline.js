import { Application, Container, FillGradient, Graphics } from "pixi.js";

/**
 * HeroSkyline
 * Lightweight, responsive PixiJS v8 dusk backdrop evolving the existing
 * Skyline.js twilight aesthetic for the scroll-first portfolio hero.
 */
export class HeroSkyline {
  constructor(hostEl) {
    this.hostEl = hostEl;
    this.app = null;
    this.isInitialized = false;
    this.isPaused = false;

    this.width = 1280;
    this.height = 720;

    this.stars = [];
    this.clouds = [];
    this.windows = [];
    this.pointer = { x: 0, y: 0, targetX: 0, targetY: 0 };

    this.skyLayer = null;
    this.celestialLayer = null;
    this.cloudLayer = null;
    this.farCityLayer = null;
    this.nearCityLayer = null;
    this.mistLayer = null;
    this.fireflyLayer = null;
    this.fireflies = [];

    this.handleResize = this.handleResize.bind(this);
    this.handlePointerMove = this.handlePointerMove.bind(this);
  }

  async init() {
    if (!this.hostEl || this.isInitialized) return;

    this.width = Math.max(320, this.hostEl.clientWidth || window.innerWidth);
    this.height = Math.max(320, this.hostEl.clientHeight || window.innerHeight);

    const app = new Application();
    await app.init({
      width: this.width,
      height: this.height,
      background: "#101526",
      antialias: true,
      autoDensity: true,
      resolution: Math.min(window.devicePixelRatio || 1, 2),
    });

    this.app = app;
    this.isInitialized = true;
    this.hostEl.appendChild(app.canvas);
    app.canvas.classList.add("hero-pixi-canvas");

    this.buildScene();

    this.resizeObserver = window.ResizeObserver
      ? new window.ResizeObserver(() => this.handleResize())
      : null;
    if (this.resizeObserver) {
      this.resizeObserver.observe(this.hostEl);
    } else {
      window.addEventListener("resize", this.handleResize);
    }

    const prefersReduced =
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (!prefersReduced) {
      window.addEventListener("pointermove", this.handlePointerMove, {
        passive: true,
      });
    }

    this.app.ticker.add((ticker) => {
      if (this.isPaused) return;
      this.update(ticker.deltaTime, prefersReduced);
    });
  }

  handlePointerMove(e) {
    const nx = (e.clientX / Math.max(1, window.innerWidth)) * 2 - 1;
    const ny = (e.clientY / Math.max(1, window.innerHeight)) * 2 - 1;
    this.pointer.targetX = nx;
    this.pointer.targetY = ny;
  }

  handleResize() {
    if (!this.app || !this.hostEl) return;
    const nextW = Math.max(320, this.hostEl.clientWidth || window.innerWidth);
    const nextH = Math.max(320, this.hostEl.clientHeight || window.innerHeight);
    if (Math.abs(nextW - this.width) < 4 && Math.abs(nextH - this.height) < 4) {
      return;
    }
    this.width = nextW;
    this.height = nextH;
    this.app.renderer.resize(this.width, this.height);
    this.buildScene();
  }

  buildScene() {
    if (!this.app) return;
    const stage = this.app.stage;
    stage.removeChildren();

    this.stars = [];
    this.clouds = [];
    this.windows = [];
    this.fireflies = [];

    this.skyLayer = new Container();
    this.celestialLayer = new Container();
    this.cloudLayer = new Container();
    this.farCityLayer = new Container();
    this.nearCityLayer = new Container();
    this.mistLayer = new Container();
    this.fireflyLayer = new Container();

    stage.addChild(
      this.skyLayer,
      this.celestialLayer,
      this.cloudLayer,
      this.farCityLayer,
      this.nearCityLayer,
      this.mistLayer,
      this.fireflyLayer,
    );

    this.createSky();
    this.createStars();
    this.createMoon();
    this.createClouds();
    this.createCityLayer(this.farCityLayer, {
      color: 0x1d1a36,
      minW: 48,
      maxW: 110,
      minH: this.height * 0.14,
      maxH: this.height * 0.34,
      windowAlpha: 0.38,
      windowChance: 0.35,
      seedOffset: 11,
      baseline: this.height * 0.94,
    });
    this.createHorizonGlow();
    this.createCityLayer(this.nearCityLayer, {
      color: 0x121526,
      minW: 62,
      maxW: 138,
      minH: this.height * 0.08,
      maxH: this.height * 0.25,
      windowAlpha: 0.78,
      windowChance: 0.45,
      seedOffset: 53,
      baseline: this.height + 8,
    });
    this.createMistFade();
    this.createFireflies();
  }

  seededRandom(seed) {
    const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453123;
    return x - Math.floor(x);
  }

  createSky() {
    const gradient = new FillGradient({
      type: "linear",
      start: { x: 0, y: 0 },
      end: { x: 0, y: 1 },
    });

    gradient.addColorStop(0, "#101526");
    gradient.addColorStop(0.28, "#1e2447");
    gradient.addColorStop(0.56, "#463664");
    gradient.addColorStop(0.8, "#a65d4b");
    gradient.addColorStop(0.95, "#df9666");
    gradient.addColorStop(1, "#101526");

    const sky = new Graphics();
    sky.rect(0, 0, this.width, this.height).fill(gradient);
    this.skyLayer.addChild(sky);
  }

  createStars() {
    const count = Math.min(85, Math.max(36, Math.round(this.width / 18)));
    for (let i = 0; i < count; i++) {
      const r1 = this.seededRandom(i * 3.1 + 1);
      const r2 = this.seededRandom(i * 7.3 + 2);
      const r3 = this.seededRandom(i * 11.7 + 3);
      const star = new Graphics();
      const radius = 0.7 + r3 * 1.4;
      const tint = r3 > 0.78 ? 0xfbe3b5 : 0xf4ede4;

      star.circle(0, 0, radius).fill({ color: tint, alpha: 0.9 });
      star.x = r1 * this.width;
      star.y = r2 * this.height * 0.62;
      star.baseAlpha = 0.25 + r3 * 0.65;
      star.alpha = star.baseAlpha;
      star.phase = r1 * Math.PI * 2;
      star.speed = 0.9 + r2 * 1.4;

      this.stars.push(star);
      this.celestialLayer.addChild(star);
    }
  }

  createMoon() {
    const moon = new Container();
    const moonG = new Graphics();
    const radius = Math.max(24, Math.min(44, this.width * 0.032));

    // Layered warm atmospheric halo
    moonG.circle(0, 0, radius * 3.1).fill({ color: 0xf7cfa0, alpha: 0.045 });
    moonG.circle(0, 0, radius * 2.15).fill({ color: 0xf9dcb3, alpha: 0.08 });
    moonG.circle(0, 0, radius * 1.45).fill({ color: 0xffe8c6, alpha: 0.14 });

    // Moon disc
    moonG.circle(0, 0, radius).fill(0xfff1d6);

    // Subtle warm craters
    moonG
      .circle(-radius * 0.28, -radius * 0.18, radius * 0.12)
      .fill({ color: 0xe6cfa4, alpha: 0.65 });
    moonG
      .circle(radius * 0.34, radius * 0.24, radius * 0.18)
      .fill({ color: 0xe6cfa4, alpha: 0.5 });
    moonG
      .circle(radius * 0.1, -radius * 0.42, radius * 0.08)
      .fill({ color: 0xe6cfa4, alpha: 0.55 });

    moon.addChild(moonG);
    moon.x = this.width * 0.78;
    moon.y = Math.max(108, this.height * 0.23);
    this.celestialLayer.addChild(moon);
  }

  createClouds() {
    const cloudCount = Math.max(7, Math.round(this.width / 170));
    for (let i = 0; i < cloudCount; i++) {
      const r1 = this.seededRandom(i * 19.3 + 4);
      const r2 = this.seededRandom(i * 29.1 + 9);
      const r3 = this.seededRandom(i * 41.7 + 5);

      const cloud = new Container();
      const g = new Graphics();
      const isWarm = r2 > 0.45;
      const bodyColor = isWarm ? 0x5c3e5e : 0x382e52;
      const rimColor = isWarm ? 0xf2a573 : 0xb57b8a;

      // Soft bottom warm rim catching the sunset
      g.roundRect(-52, 2, 114, 16, 8).fill({ color: rimColor, alpha: 0.22 });

      // Rounded indie cloud puffs
      g.circle(-36, 0, 20).fill({ color: bodyColor, alpha: 0.52 });
      g.circle(-10, -10, 26).fill({ color: bodyColor, alpha: 0.58 });
      g.circle(20, -4, 22).fill({ color: bodyColor, alpha: 0.55 });
      g.circle(46, 5, 16).fill({ color: bodyColor, alpha: 0.48 });
      g.roundRect(-48, -6, 102, 22, 11).fill({ color: bodyColor, alpha: 0.56 });

      cloud.addChild(g);
      cloud.x = r1 * (this.width + 260) - 130;
      cloud.y = this.height * (0.14 + r2 * 0.42);
      const s = 0.65 + r3 * 1.15;
      cloud.scale.set(s, s * 0.72);
      cloud.speed = 0.08 + r3 * 0.14;

      this.clouds.push(cloud);
      this.cloudLayer.addChild(cloud);
    }
  }

  createHorizonGlow() {
    const glow = new FillGradient({
      type: "linear",
      start: { x: 0, y: 0 },
      end: { x: 0, y: 1 },
    });
    glow.addColorStop(0, "rgba(245, 169, 98, 0)");
    glow.addColorStop(0.65, "rgba(245, 169, 98, 0.18)");
    glow.addColorStop(1, "rgba(232, 125, 114, 0.28)");

    const g = new Graphics();
    const glowH = this.height * 0.28;
    g.rect(0, this.height - glowH - 40, this.width, glowH + 40).fill(glow);
    this.farCityLayer.addChild(g);
  }

  createCityLayer(targetLayer, opts) {
    const buildingsG = new Graphics();
    let x = -40;
    let idx = 0;

    while (x < this.width + 80) {
      const r1 = this.seededRandom(idx * 13.7 + opts.seedOffset);
      const r2 = this.seededRandom(idx * 23.9 + opts.seedOffset + 3);
      const r3 = this.seededRandom(idx * 31.3 + opts.seedOffset + 7);

      const w = opts.minW + r1 * (opts.maxW - opts.minW);
      const h = opts.minH + r2 * (opts.maxH - opts.minH);
      const topY = opts.baseline - h;

      buildingsG.rect(x, topY, w + 1, h + 60).fill(opts.color);

      // Rooftop detail (gable / AC unit / spire)
      if (r3 > 0.68) {
        buildingsG.rect(x + w * 0.18, topY - 8, w * 0.44, 8).fill(opts.color);
      } else if (r3 < 0.24) {
        const ax = x + w * 0.5;
        buildingsG.rect(ax, topY - 22, 2.5, 22).fill(opts.color);
        const beacon = new Graphics();
        beacon
          .circle(ax + 1.25, topY - 23, 2.2)
          .fill({ color: 0xe87d72, alpha: 0.9 });
        beacon.baseAlpha = 0.85;
        beacon.phase = r1 * Math.PI * 2;
        beacon.speed = 1.6;
        this.windows.push(beacon);
        targetLayer.addChild(beacon);
      }

      // Soft warm glowing windows
      const cols = Math.floor((w - 16) / 16);
      const rows = Math.floor((h - 24) / 22);
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const wr = this.seededRandom(
            idx * 97.1 + r * 17.3 + c * 43.7 + opts.seedOffset,
          );
          if (wr < 1 - opts.windowChance) continue;

          const wx = x + 10 + c * 16;
          const wy = topY + 14 + r * 22;
          const winColor =
            wr > 0.88 ? 0xfbe3b5 : wr > 0.72 ? 0xf5a962 : 0xe8946b;

          const winG = new Graphics();
          winG.roundRect(wx, wy, 7, 10, 1.5).fill({
            color: winColor,
            alpha: 1,
          });
          winG.baseAlpha = opts.windowAlpha * (0.45 + (wr - 0.5) * 0.9);
          winG.alpha = Math.max(0.18, Math.min(0.92, winG.baseAlpha));
          winG.phase = wr * 18.0;
          winG.speed = 0.25 + (wr - 0.5) * 0.55;

          // Only animate a subset for soft organic calm & great perf
          if (wr > 0.84) {
            this.windows.push(winG);
          }
          targetLayer.addChild(winG);
        }
      }

      x += w - 2 + r3 * 12;
      idx += 1;
    }

    targetLayer.addChildAt(buildingsG, 0);
  }

  createMistFade() {
    const fade = new FillGradient({
      type: "linear",
      start: { x: 0, y: 0 },
      end: { x: 0, y: 1 },
    });
    fade.addColorStop(0, "rgba(16, 21, 38, 0)");
    fade.addColorStop(0.75, "rgba(16, 21, 38, 0.72)");
    fade.addColorStop(1, "rgba(16, 21, 38, 1)");

    const g = new Graphics();
    const fadeH = Math.max(96, this.height * 0.2);
    g.rect(0, this.height - fadeH, this.width, fadeH).fill(fade);
    this.mistLayer.addChild(g);
  }

  createFireflies() {
    const count = Math.min(20, Math.max(10, Math.round(this.width / 80)));
    for (let i = 0; i < count; i++) {
      const r1 = this.seededRandom(i * 37.3 + 5);
      const r2 = this.seededRandom(i * 47.9 + 13);
      const r3 = this.seededRandom(i * 59.1 + 17);

      const fly = new Graphics();
      const rad = 1.6 + r3 * 1.6;
      fly.circle(0, 0, rad * 2.8).fill({ color: 0xf5a962, alpha: 0.14 });
      fly.circle(0, 0, rad).fill({ color: 0xffe4b3, alpha: 0.85 });

      fly.x = r1 * this.width;
      fly.y = this.height * (0.45 + r2 * 0.48);
      fly.baseY = fly.y;
      fly.vx = (r3 - 0.5) * 0.22;
      fly.phase = r1 * Math.PI * 2;
      fly.alpha = 0.2 + r2 * 0.6;

      this.fireflies.push(fly);
      this.fireflyLayer.addChild(fly);
    }
  }

  update(delta, prefersReduced = false) {
    const t = performance.now() * 0.001;

    // Gentle pointer parallax
    this.pointer.x += (this.pointer.targetX - this.pointer.x) * 0.05;
    this.pointer.y += (this.pointer.targetY - this.pointer.y) * 0.05;

    if (this.celestialLayer) {
      this.celestialLayer.x = -this.pointer.x * 8;
      this.celestialLayer.y = -this.pointer.y * 5;
    }
    if (this.cloudLayer) {
      this.cloudLayer.x = -this.pointer.x * 14;
      this.cloudLayer.y = -this.pointer.y * 6;
    }
    if (this.farCityLayer) {
      this.farCityLayer.x = -this.pointer.x * 18;
    }
    if (this.nearCityLayer) {
      this.nearCityLayer.x = -this.pointer.x * 28;
    }

    if (prefersReduced) return;

    // Twinkling stars
    for (let i = 0; i < this.stars.length; i++) {
      const s = this.stars[i];
      s.alpha = s.baseAlpha * (0.58 + 0.42 * Math.sin(t * s.speed + s.phase));
    }

    // Drifting clouds
    for (let i = 0; i < this.clouds.length; i++) {
      const c = this.clouds[i];
      c.x += c.speed * delta;
      if (c.x > this.width + 160) {
        c.x = -160;
      }
    }

    // Soft window & antenna beacon breathing
    for (let i = 0; i < this.windows.length; i++) {
      const w = this.windows[i];
      w.alpha = w.baseAlpha * (0.55 + 0.45 * Math.sin(t * w.speed + w.phase));
    }

    // Warm drifting fireflies
    for (let i = 0; i < this.fireflies.length; i++) {
      const f = this.fireflies[i];
      f.x += f.vx * delta;
      f.y = f.baseY + Math.sin(t * 0.8 + f.phase) * 14;
      f.alpha = 0.25 + 0.65 * (0.5 + 0.5 * Math.sin(t * 1.3 + f.phase));
      if (f.x > this.width + 20) f.x = -20;
      if (f.x < -20) f.x = this.width + 20;
    }
  }

  pause() {
    this.isPaused = true;
    if (this.app && this.app.ticker) {
      this.app.ticker.stop();
    }
  }

  resume() {
    this.isPaused = false;
    if (this.app && this.app.ticker) {
      this.app.ticker.start();
    }
  }

  destroy() {
    window.removeEventListener("pointermove", this.handlePointerMove);
    window.removeEventListener("resize", this.handleResize);
    if (this.resizeObserver) {
      this.resizeObserver.disconnect();
      this.resizeObserver = null;
    }
    if (this.app) {
      this.app.destroy(true, { children: true });
      this.app = null;
    }
  }
}
