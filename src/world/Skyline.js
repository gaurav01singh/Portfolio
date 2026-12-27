import { Container, FillGradient, Graphics } from "pixi.js";

/**
 * Skyline (Atmospheric Dusk Edition)
 * Matches the HeroSkyline.js twilight palette with layered moon halo,
 * twinkling stars, warm-rimmed clouds, glowing skyline windows, and fireflies.
 */
export class Skyline extends Container {
  constructor(width, height, groundY) {
    super();

    this.worldWidth = 4200;
    this.screenHeight = height;
    this.groundY = groundY;

    this.stars = [];
    this.clouds = [];
    this.beacons = [];
    this.fireflies = [];

    this.build();
  }

  seededRandom(seed) {
    const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453123;
    return x - Math.floor(x);
  }

  build() {
    this.createSky();
    this.createStars();
    this.createMoon();
    this.createClouds();
    this.createSkyline();
    this.createFireflies();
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
    gradient.addColorStop(0.79, "#a65d4b");
    gradient.addColorStop(0.92, "#df9666");
    gradient.addColorStop(1, "#2a2038");

    const sky = new Graphics();
    sky.rect(-200, 0, this.worldWidth + 400, this.screenHeight).fill(gradient);
    this.addChild(sky);
  }

  createStars() {
    const count = 95;
    for (let i = 0; i < count; i++) {
      const r1 = this.seededRandom(i * 3.1 + 1);
      const r2 = this.seededRandom(i * 7.3 + 2);
      const r3 = this.seededRandom(i * 11.7 + 3);

      const star = new Graphics();
      const radius = 0.8 + r3 * 1.6;
      const tint = r3 > 0.75 ? 0xfbe3b5 : 0xf4ede4;

      star.circle(0, 0, radius).fill({ color: tint, alpha: 0.9 });
      star.x = r1 * this.worldWidth;
      star.y = r2 * (this.groundY * 0.68);
      star.baseAlpha = 0.25 + r3 * 0.65;
      star.alpha = star.baseAlpha;
      star.phase = r1 * Math.PI * 2;
      star.speed = 0.85 + r2 * 1.4;

      this.stars.push(star);
      this.addChild(star);
    }
  }

  createMoon() {
    const moon = new Container();
    const g = new Graphics();

    // Soft layered atmospheric glow
    g.circle(0, 0, 128).fill({ color: 0xf7cfa0, alpha: 0.04 });
    g.circle(0, 0, 88).fill({ color: 0xf9dcb3, alpha: 0.08 });
    g.circle(0, 0, 60).fill({ color: 0xffe8c6, alpha: 0.14 });

    // Moon disc
    g.circle(0, 0, 40).fill(0xfff1d6);

    // Subtle warm craters
    g.circle(-11, -7, 4.5).fill({ color: 0xe6cfa4, alpha: 0.62 });
    g.circle(13, 10, 7).fill({ color: 0xe6cfa4, alpha: 0.48 });
    g.circle(4, -17, 3).fill({ color: 0xe6cfa4, alpha: 0.55 });

    moon.addChild(g);
    moon.position.set(640, 210);
    this.addChild(moon);
  }

  createClouds() {
    for (let i = 0; i < 24; i++) {
      const r1 = this.seededRandom(i * 19.3 + 4);
      const r2 = this.seededRandom(i * 29.1 + 9);
      const r3 = this.seededRandom(i * 41.7 + 5);

      const cloud = new Container();
      const g = new Graphics();

      const isWarm = r2 > 0.45;
      const bodyColor = isWarm ? 0x5c3e5e : 0x382e52;
      const rimColor = isWarm ? 0xf2a573 : 0xb57b8a;

      // Warm underside sunset catchlight
      g.roundRect(-56, 3, 122, 16, 8).fill({ color: rimColor, alpha: 0.24 });

      // Soft indie cloud silhouette
      g.circle(-38, 0, 22).fill({ color: bodyColor, alpha: 0.55 });
      g.circle(-10, -11, 28).fill({ color: bodyColor, alpha: 0.62 });
      g.circle(22, -4, 24).fill({ color: bodyColor, alpha: 0.58 });
      g.circle(49, 5, 17).fill({ color: bodyColor, alpha: 0.52 });
      g.roundRect(-50, -6, 108, 24, 12).fill({ color: bodyColor, alpha: 0.58 });

      cloud.addChild(g);
      cloud.x = r1 * (this.worldWidth + 260) - 130;
      cloud.y = 75 + r2 * (this.groundY * 0.42);
      const scale = 0.75 + r3 * 1.25;
      cloud.scale.set(scale, scale * 0.72);
      cloud.speed = 0.06 + r3 * 0.1;

      this.clouds.push(cloud);
      this.addChild(cloud);
    }
  }

  createSkyline() {
    // Horizon warm haze wash
    const haze = new FillGradient({
      type: "linear",
      start: { x: 0, y: 0 },
      end: { x: 0, y: 1 },
    });
    haze.addColorStop(0, "rgba(245, 169, 98, 0)");
    haze.addColorStop(0.65, "rgba(245, 169, 98, 0.18)");
    haze.addColorStop(1, "rgba(232, 125, 114, 0.3)");

    const hazeG = new Graphics();
    hazeG.rect(-200, this.groundY - 260, this.worldWidth + 400, 280).fill(haze);
    this.addChild(hazeG);

    const skylineG = new Graphics();
    let x = -220;
    let idx = 0;

    while (x < this.worldWidth + 320) {
      const r1 = this.seededRandom(idx * 13.7 + 11);
      const r2 = this.seededRandom(idx * 23.9 + 14);
      const r3 = this.seededRandom(idx * 31.3 + 18);

      const w = 66 + r1 * 104;
      const h = 110 + r2 * 220;
      const topY = this.groundY - h;

      skylineG.rect(x, topY, w + 1, h + 20).fill(0x1b1833);

      // Rooftop detail
      if (r3 > 0.65) {
        skylineG.rect(x + w * 0.2, topY - 10, w * 0.46, 10).fill(0x1b1833);
      } else if (r3 < 0.25) {
        const ax = x + w * 0.5;
        skylineG.rect(ax, topY - 28, 3, 28).fill(0x1b1833);
        const beacon = new Graphics();
        beacon
          .circle(ax + 1.5, topY - 29, 2.5)
          .fill({ color: 0xe87d72, alpha: 0.9 });
        beacon.phase = r1 * Math.PI * 2;
        this.beacons.push(beacon);
        this.addChild(beacon);
      }

      // Soft warm glowing distant windows
      const cols = Math.floor((w - 18) / 18);
      const rows = Math.floor((h - 32) / 26);
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const wr = this.seededRandom(idx * 97.1 + r * 17.3 + c * 43.7);
          if (wr < 0.64) continue;
          const wx = x + 11 + c * 18;
          const wy = topY + 16 + r * 26;
          const color = wr > 0.88 ? 0xfbe3b5 : 0xf5a962;
          skylineG
            .roundRect(wx, wy, 7, 10, 1.5)
            .fill({ color, alpha: 0.28 + (wr - 0.6) * 0.8 });
        }
      }

      x += w - 2 + r3 * 16;
      idx += 1;
    }

    this.addChildAt(skylineG, this.children.indexOf(hazeG) + 1);
  }

  createFireflies() {
    for (let i = 0; i < 28; i++) {
      const r1 = this.seededRandom(i * 37.3 + 5);
      const r2 = this.seededRandom(i * 47.9 + 13);
      const r3 = this.seededRandom(i * 59.1 + 17);

      const fly = new Graphics();
      const rad = 1.8 + r3 * 1.8;
      fly.circle(0, 0, rad * 3).fill({ color: 0xf5a962, alpha: 0.14 });
      fly.circle(0, 0, rad).fill({ color: 0xffe4b3, alpha: 0.8 });

      fly.x = r1 * this.worldWidth;
      fly.y = this.groundY - 40 - r2 * 380;
      fly.baseY = fly.y;
      fly.vx = (r3 - 0.5) * 0.2;
      fly.phase = r1 * Math.PI * 2;
      this.fireflies.push(fly);
      this.addChild(fly);
    }
  }

  update(delta) {
    const t = performance.now() * 0.001;

    for (let i = 0; i < this.stars.length; i++) {
      const star = this.stars[i];
      star.alpha =
        star.baseAlpha * (0.6 + 0.4 * Math.sin(t * star.speed + star.phase));
    }

    for (let i = 0; i < this.clouds.length; i++) {
      const cloud = this.clouds[i];
      cloud.x += cloud.speed * delta;
      if (cloud.x > this.worldWidth + 160) {
        cloud.x = -160;
      }
    }

    for (let i = 0; i < this.beacons.length; i++) {
      const b = this.beacons[i];
      b.alpha = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t * 2.1 + b.phase));
    }

    for (let i = 0; i < this.fireflies.length; i++) {
      const f = this.fireflies[i];
      f.x += f.vx * delta;
      f.y = f.baseY + Math.sin(t * 0.9 + f.phase) * 14;
      f.alpha = 0.25 + 0.65 * (0.5 + 0.5 * Math.sin(t * 1.4 + f.phase));
      if (f.x > this.worldWidth + 30) f.x = -30;
      if (f.x < -30) f.x = this.worldWidth + 30;
    }
  }
}
