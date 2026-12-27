import { Container, FillGradient, Graphics, Text } from "pixi.js";

/**
 * PortfolioBuilding (Stylized Indie Dusk Architecture)
 * Replaces the thick-outlined comic shapes with layered architectural facades,
 * warm interior window glows, glass reflections, subtle rim lighting, and
 * soft promenade light pools tailored to the Atmospheric Dusk palette.
 */
export class PortfolioBuilding extends Container {
  constructor(data) {
    super();

    this.data = data;
    this.baseScale = 1.0;
    this.targetScale = 1.0;
    this.ambientGlows = [];
    this.smokePuffs = [];
    this.beacon = null;

    this.build();
    this.eventMode = "static";
    this.cursor = "pointer";

    this.on("pointerover", () => {
      this.targetScale = 1.028;
      if (this.hoverGlow) this.hoverGlow.alpha = 0.24;
    });

    this.on("pointerout", () => {
      this.targetScale = 1.0;
      if (this.hoverGlow) this.hoverGlow.alpha = 0.1;
    });

    this.on("pointertap", () => {
      this.emit("open-room", this.data.id);
    });
  }

  shade(hex, amt) {
    const r = (hex >> 16) & 0xff;
    const g = (hex >> 8) & 0xff;
    const b = hex & 0xff;
    const mix = (c) => {
      const target = amt < 0 ? 0 : 255;
      return Math.round(c + (target - c) * Math.abs(amt));
    };
    return (mix(r) << 16) | (mix(g) << 8) | mix(b);
  }

  build() {
    this.createGroundGlow();

    switch (this.data.id) {
      case "about":
        this.createLoftHouse();
        break;
      case "skills":
        this.createTechHub();
        break;
      case "experience":
        this.createTowerHQ();
        break;
      case "projects":
        this.createIndieStudio();
        break;
      case "education":
        this.createConservatory();
        break;
      case "contact":
        this.createDuskCafe();
        break;
    }

    this.createSign();
  }

  createGroundGlow() {
    const accent = this.data.color ?? 0xf5a962;

    // Soft ambient contact shadow
    const shadow = new Graphics();
    shadow.ellipse(0, 6, 118, 16).fill({ color: 0x060812, alpha: 0.56 });
    this.addChild(shadow);

    // Warm entrance spill light on promenade
    this.hoverGlow = new Graphics();
    this.hoverGlow.ellipse(0, 4, 138, 26).fill({ color: accent, alpha: 1 });
    this.hoverGlow.alpha = 0.1;
    this.addChild(this.hoverGlow);
  }

  drawLitWindow(g, x, y, w, h, warmTint = 0xf5a962, alpha = 0.85, r = 3) {
    const grad = new FillGradient({
      type: "linear",
      start: { x: 0, y: 0 },
      end: { x: 0, y: 1 },
    });
    const topCol = this.shade(warmTint, 0.35);
    const botCol = this.shade(warmTint, -0.18);
    grad.addColorStop(0, `#${topCol.toString(16).padStart(6, "0")}`);
    grad.addColorStop(1, `#${botCol.toString(16).padStart(6, "0")}`);

    // Subtle recessed frame
    g.roundRect(x - 1.5, y - 1.5, w + 3, h + 3, r + 1).fill({
      color: 0x0c0f1d,
      alpha: 0.85,
    });
    g.roundRect(x, y, w, h, r).fill(grad);
    if (alpha < 1) {
      g.roundRect(x, y, w, h, r).fill({
        color: 0x101526,
        alpha: 1 - alpha,
      });
    }

    // Soft diagonal glass sheen
    g.moveTo(x + 2, y + h * 0.45)
      .lineTo(x + w * 0.55, y + 2)
      .lineTo(x + w * 0.78, y + 2)
      .lineTo(x + 2, y + h * 0.72)
      .closePath()
      .fill({ color: 0xffffff, alpha: 0.16 });
  }

  // 1. ABOUT — Cozy Terracotta & Slate Loft Townhouse
  createLoftHouse() {
    const g = new Graphics();

    // Main masonry facade
    const wallGrad = new FillGradient({
      type: "linear",
      start: { x: 0, y: 0 },
      end: { x: 0, y: 1 },
    });
    wallGrad.addColorStop(0, "#3a314e");
    wallGrad.addColorStop(1, "#242038");

    g.roundRect(-84, -148, 168, 148, 6).fill(wallGrad);
    // Warm right-side shadow plane
    g.rect(26, -148, 58, 148).fill({ color: 0x151326, alpha: 0.42 });
    // Subtle left sunset rim light
    g.rect(-84, -146, 3, 144).fill({ color: 0xf5a962, alpha: 0.25 });

    // Horizontal stone cornice band
    g.rect(-88, -152, 176, 8).fill(0x4f4566);
    g.rect(-86, -80, 172, 4).fill({ color: 0x4f4566, alpha: 0.6 });

    // Subtle brickwork accent lines
    for (let y = -132; y < -14; y += 16) {
      for (let x = -72; x < 64; x += 34) {
        g.rect(x + ((y / 16) % 2) * 14, y, 16, 1.5).fill({
          color: 0xf5a962,
          alpha: 0.055,
        });
      }
    }

    // Pitched slate roof with overhang
    const roofGrad = new FillGradient({
      type: "linear",
      start: { x: 0, y: 0 },
      end: { x: 0, y: 1 },
    });
    roofGrad.addColorStop(0, "#4e446b");
    roofGrad.addColorStop(1, "#221e33");

    g.moveTo(-104, -148)
      .lineTo(0, -218)
      .lineTo(104, -148)
      .closePath()
      .fill(roofGrad);
    // Sunset rim edge along left roof slope
    g.moveTo(-104, -148)
      .lineTo(0, -218)
      .stroke({ width: 2.5, color: 0xf5a962, alpha: 0.42 });

    // Roof dormer window
    g.roundRect(-20, -184, 40, 26, 4).fill(0x28233d);
    this.drawLitWindow(g, -13, -177, 26, 16, 0xfbe3b5, 0.9, 2);

    // Chimney
    g.roundRect(44, -212, 20, 48, 3).fill(0x3a324d);
    g.roundRect(40, -216, 28, 7, 2).fill(0x564c6e);

    // Upper floor tall studio windows
    [-58, 22].forEach((wx) => {
      this.drawLitWindow(g, wx, -130, 36, 40, 0xfbe3b5, 0.92, 4);
      g.rect(wx + 17, -130, 2, 40).fill(0x1f1c33);
      g.rect(wx, -112, 36, 2).fill(0x1f1c33);
      // Window box planters
      g.roundRect(wx - 3, -90, 42, 7, 2).fill(0x2e4a47);
    });

    // Ground floor cozy wooden porch & arched door
    g.roundRect(-24, -66, 48, 66, 20).fill(0x181326);
    g.roundRect(-19, -61, 38, 61, 16).fill(0x5a3c35);
    g.roundRect(-10, -48, 20, 24, 4).fill({ color: 0xffe4b3, alpha: 0.85 });
    g.circle(11, -28, 2.5).fill(0xf5a962);

    // Warm porch lantern
    const lantern = new Graphics();
    lantern.circle(-34, -54, 18).fill({ color: 0xf5a962, alpha: 0.16 });
    lantern.circle(-34, -54, 4).fill(0xfff1d6);
    this.ambientGlows.push({ g: lantern, base: 0.95, phase: 0.4 });

    // Low planter hedges beside porch
    g.roundRect(-78, -16, 42, 16, 6).fill(0x264446);
    g.roundRect(36, -16, 42, 16, 6).fill(0x264446);

    // Stone entrance step
    g.roundRect(-34, -4, 68, 8, 2).fill(0x3a3752);

    this.addChild(g, lantern);

    // Soft warm chimney smoke
    this.smokeContainer = new Container();
    this.addChild(this.smokeContainer);
    for (let i = 0; i < 7; i++) {
      const puff = new Graphics();
      puff
        .circle(0, 0, 7 + Math.random() * 5)
        .fill({ color: 0xf4ede4, alpha: 0.14 });
      puff.x = 54 + (Math.random() - 0.5) * 4;
      puff.y = -220 - i * 20;
      puff.speed = 0.25 + Math.random() * 0.2;
      puff.drift = (Math.random() - 0.5) * 0.25;
      puff.scale.set(0.65 + Math.random() * 0.4);
      this.smokeContainer.addChild(puff);
      this.smokePuffs.push(puff);
    }
  }

  // 2. SKILLS — Stepped Glass Tech Hub
  createTechHub() {
    const g = new Graphics();
    const accent = this.data.color ?? 0xfacc15;

    // Main brushed slate-indigo tower
    const grad = new FillGradient({
      type: "linear",
      start: { x: 0, y: 0 },
      end: { x: 0, y: 1 },
    });
    grad.addColorStop(0, "#293354");
    grad.addColorStop(1, "#181d33");

    g.roundRect(-92, -236, 184, 236, 8).fill(grad);
    g.rect(34, -236, 58, 236).fill({ color: 0x101424, alpha: 0.45 });
    // Left warm sunset rim
    g.rect(-92, -234, 2.5, 232).fill({ color: 0xf5a962, alpha: 0.24 });

    // Stepped upper penthouse & rooftop rail
    g.roundRect(-64, -264, 128, 30, 5).fill(0x212945);
    g.rect(-96, -240, 192, 6).fill(0x3a466e);
    g.rect(-68, -266, 136, 4).fill(accent);

    // Subtle vertical architectural fins
    [-86, -42, 42, 84].forEach((fx) => {
      g.rect(fx, -232, 3, 230).fill({ color: 0x4b5882, alpha: 0.35 });
    });

    // Illuminated window curtain grid
    for (let row = 0; row < 5; row++) {
      const wy = -216 + row * 34;
      for (let col = 0; col < 4; col++) {
        const wx = -74 + col * 39;
        const lit = (row + col) % 3 !== 0;
        if (lit) {
          const tint = (row + col) % 2 === 0 ? 0xfbe3b5 : accent;
          this.drawLitWindow(g, wx, wy, 28, 20, tint, 0.72, 3);
        } else {
          g.roundRect(wx, wy, 28, 20, 3).fill({ color: 0x13192b, alpha: 0.85 });
        }
      }
    }

    // Illuminated glass lobby entrance
    g.roundRect(-42, -52, 84, 52, 4).fill({ color: 0x101424, alpha: 0.95 });
    this.drawLitWindow(g, -36, -44, 72, 44, 0xf5a962, 0.52, 2);
    g.rect(-1, -44, 2, 44).fill(0x101424);
    // Cantilevered canopy awning
    g.roundRect(-54, -58, 108, 7, 3).fill(0x3a466e);
    g.rect(-54, -52, 108, 2).fill(accent);

    this.addChild(g);
  }

  // 3. EXPERIENCE — Sleek Skyscraper HQ
  createTowerHQ() {
    const g = new Graphics();
    const accent = this.data.color ?? 0xff6b6b;

    // Lower podium
    g.roundRect(-78, -96, 156, 96, 6).fill(0x1d233d);
    // Main skyscraper shaft
    const towerGrad = new FillGradient({
      type: "linear",
      start: { x: 0, y: 0 },
      end: { x: 0, y: 1 },
    });
    towerGrad.addColorStop(0, "#2f3861");
    towerGrad.addColorStop(1, "#181d33");
    g.roundRect(-64, -310, 128, 310, 8).fill(towerGrad);
    g.rect(18, -310, 46, 310).fill({ color: 0x0e1120, alpha: 0.45 });

    // Tapered architectural crown
    g.roundRect(-48, -342, 96, 34, 6).fill(0x252c4d);
    g.roundRect(-48, -344, 96, 4, 2).fill(accent);
    // Twin spire antennas
    g.rect(-18, -386, 3, 44).fill(0x525d8a);
    g.rect(14, -374, 2.5, 32).fill(0x525d8a);

    const beacon = new Graphics();
    beacon.circle(-16.5, -388, 14).fill({ color: accent, alpha: 0.22 });
    beacon.circle(-16.5, -388, 3.5).fill(0xffe8c2);
    this.beacon = beacon;

    // Sleek glowing horizontal office bands
    for (let y = -292; y < -66; y += 22) {
      const lit = Math.abs(y) % 44 !== 0;
      if (lit) {
        this.drawLitWindow(g, -50, y, 100, 10, 0x99d6f2, 0.48, 2);
      } else {
        g.roundRect(-50, y, 100, 10, 2).fill({ color: 0x111526, alpha: 0.78 });
      }
    }

    // Subtle vertical accent light strips
    g.rect(-62, -306, 2.5, 290).fill({ color: accent, alpha: 0.65 });
    g.rect(59.5, -306, 2.5, 290).fill({ color: 0xf5a962, alpha: 0.28 });

    // Grand lit glass atrium lobby
    g.roundRect(-34, -56, 68, 56, 4).fill(0x101424);
    this.drawLitWindow(g, -28, -48, 56, 48, 0xfbe3b5, 0.58, 2);
    g.rect(-1, -48, 2, 48).fill(0x101424);

    // Wide steps
    g.roundRect(-48, -4, 96, 8, 2).fill(0x313859);

    this.addChild(g, beacon);
  }

  // 4. PROJECTS — Cantilevered Indie Game Studio
  createIndieStudio() {
    const g = new Graphics();
    const accent = this.data.color ?? 0x38bdf8;

    // Base studio structure
    g.roundRect(-102, -162, 204, 162, 8).fill(0x21243d);
    g.rect(36, -162, 66, 162).fill({ color: 0x121526, alpha: 0.45 });

    // Cantilevered upper loft box
    const loftGrad = new FillGradient({
      type: "linear",
      start: { x: 0, y: 0 },
      end: { x: 0, y: 1 },
    });
    loftGrad.addColorStop(0, "#333159");
    loftGrad.addColorStop(1, "#21213b");
    g.roundRect(-118, -216, 236, 68, 8).fill(loftGrad);
    // Warm marquee accent bar under cantilever
    g.rect(-118, -150, 236, 4).fill(accent);
    // Angled skylight roof
    g.moveTo(-112, -216)
      .lineTo(-82, -242)
      .lineTo(82, -242)
      .lineTo(112, -216)
      .closePath()
      .fill(0x2b294a);
    this.drawLitWindow(g, -64, -234, 128, 12, accent, 0.42, 2);

    // Massive glowing showcase window displaying twilight game scene
    g.roundRect(-84, -128, 168, 68, 6).fill(0x101526);
    this.drawLitWindow(g, -78, -122, 156, 56, accent, 0.34, 4);

    // Minimal stylized mountain/horizon art inside display window
    g.moveTo(-78, -66)
      .lineTo(-34, -104)
      .lineTo(-4, -84)
      .lineTo(36, -110)
      .lineTo(78, -66)
      .closePath()
      .fill({ color: 0x161c33, alpha: 0.78 });
    g.circle(44, -104, 8).fill({ color: 0xffe4b3, alpha: 0.9 });

    // Upper loft clerestory windows
    [-92, -32, 28].forEach((wx) => {
      this.drawLitWindow(g, wx, -200, 46, 30, 0xfbe3b5, 0.75, 3);
    });

    // Sleek studio glass door
    g.roundRect(-24, -48, 48, 48, 4).fill(0x101424);
    this.drawLitWindow(g, -18, -42, 36, 42, 0xf5a962, 0.52, 2);

    // Potted studio trees flanking entrance
    [-92, 92].forEach((px) => {
      g.roundRect(px - 8, -16, 16, 16, 3).fill(0x3a324d);
      g.circle(px, -26, 12).fill(0x284d4b);
      g.circle(px - 3, -29, 5).fill({ color: 0xf5a962, alpha: 0.14 });
    });

    this.addChild(g);
  }

  // 5. EDUCATION — Modern Dusk Conservatory / Library
  createConservatory() {
    const g = new Graphics();
    const accent = this.data.color ?? 0xc084fc;

    // Warm sandstone-slate hall body
    const wallGrad = new FillGradient({
      type: "linear",
      start: { x: 0, y: 0 },
      end: { x: 0, y: 1 },
    });
    wallGrad.addColorStop(0, "#3b3554");
    wallGrad.addColorStop(1, "#25223b");
    g.roundRect(-98, -164, 196, 164, 6).fill(wallGrad);
    g.rect(38, -164, 60, 164).fill({ color: 0x151326, alpha: 0.36 });

    // Classical stepped pediment roof
    g.rect(-108, -172, 216, 10).fill(0x524a6e);
    g.moveTo(-114, -172)
      .lineTo(0, -230)
      .lineTo(114, -172)
      .closePath()
      .fill(0x2d2745);
    g.moveTo(-114, -172)
      .lineTo(0, -230)
      .stroke({ width: 2, color: 0xf5a962, alpha: 0.35 });

    // Illuminated minimalist clock medallion
    g.circle(0, -196, 16).fill(0x101526);
    g.circle(0, -196, 14).stroke({ width: 2, color: accent });
    g.moveTo(0, -196).lineTo(0, -205).stroke({ width: 2, color: 0xf4ede4 });
    g.moveTo(0, -196).lineTo(7, -192).stroke({ width: 2, color: accent });

    // Tall glowing arched library windows
    [-74, 46].forEach((wx) => {
      this.drawLitWindow(g, wx, -138, 28, 86, 0xfbe3b5, 0.78, 12);
      g.rect(wx + 13, -138, 2, 86).fill(0x25223b);
      g.rect(wx, -100, 28, 2).fill(0x25223b);
    });

    // Fluted colonnade columns
    [-34, 24].forEach((cx) => {
      g.roundRect(cx, -142, 10, 142, 2).fill(0x564e73);
      g.rect(cx + 2, -140, 2, 138).fill({ color: 0xf5a962, alpha: 0.14 });
    });

    // Grand recessed doorway
    g.roundRect(-20, -68, 40, 68, 16).fill(0x121526);
    g.roundRect(-14, -60, 28, 60, 12).fill(0x4a3952);
    g.circle(8, -28, 2.5).fill(0xf5a962);

    // Wide tiered steps
    g.roundRect(-52, -10, 104, 6, 2).fill(0x443d5e);
    g.roundRect(-62, -4, 124, 8, 2).fill(0x36304d);

    this.addChild(g);
  }

  // 6. CONTACT — Cozy Corner Dusk Café
  createDuskCafe() {
    const g = new Graphics();
    const accent = this.data.color ?? 0xff8fab;

    // Warm brick-plum café facade
    const grad = new FillGradient({
      type: "linear",
      start: { x: 0, y: 0 },
      end: { x: 0, y: 1 },
    });
    grad.addColorStop(0, "#473142");
    grad.addColorStop(1, "#2a1f30");
    g.roundRect(-88, -142, 176, 142, 8).fill(grad);
    g.rect(34, -142, 54, 142).fill({ color: 0x161020, alpha: 0.42 });

    // Parapet roofline trim
    g.roundRect(-94, -150, 188, 10, 3).fill(0x5a3e50);
    g.rect(-94, -148, 188, 2).fill({ color: 0xf5a962, alpha: 0.35 });

    // Warm glowing bay windows with pendant lamps visible inside
    [-70, 24].forEach((wx) => {
      this.drawLitWindow(g, wx, -104, 46, 56, 0xfbe3b5, 0.88, 5);
      // Interior pendant lamp silhouette
      g.moveTo(wx + 23, -104)
        .lineTo(wx + 23, -86)
        .stroke({ width: 1.5, color: 0x3b2632 });
      g.circle(wx + 23, -84, 5).fill(0xfff7e6);
    });

    // Striped dusk awning
    g.roundRect(-98, -118, 196, 18, 6).fill(accent);
    for (let sx = -86; sx < 90; sx += 24) {
      g.rect(sx, -118, 12, 18).fill({ color: 0x2a1f30, alpha: 0.45 });
    }
    // Scalloped lower trim
    g.rect(-98, -101, 196, 2).fill({ color: 0xfbe3b5, alpha: 0.35 });

    // Wooden café door
    g.roundRect(-18, -62, 36, 62, 6).fill(0x181120);
    g.roundRect(-14, -58, 28, 58, 4).fill(0x5a3832);
    g.roundRect(-8, -50, 16, 24, 3).fill({ color: 0xffe4b3, alpha: 0.85 });
    g.circle(8, -28, 2.2).fill(0xf5a962);

    // Outdoor bistro table & chairs
    g.roundRect(-126, -24, 24, 3, 1.5).fill(0x56465e);
    g.rect(-115, -22, 2.5, 22).fill(0x3a2f42);
    g.roundRect(-132, -14, 10, 14, 2).fill(0x47364f);
    g.roundRect(-106, -14, 10, 14, 2).fill(0x47364f);

    // Cozy warm patio string lights
    g.moveTo(-124, -92)
      .quadraticCurveTo(-104, -76, -86, -98)
      .stroke({ width: 1.2, color: 0x3a2f42 });
    [-116, -104, -94].forEach((lx, i) => {
      g.circle(lx, -86 - (i === 1 ? -4 : 0), 2.5).fill(0xffe4b3);
    });

    this.addChild(g);
  }

  // Sleek Dusk Floating Sign Plaque
  createSign() {
    const label = this.data.label ?? "";
    const accent = this.data.color ?? 0xf5a962;
    const plateY = -this.data.h - 26;

    const sign = new Text({
      text: label,
      style: {
        fontFamily: "JetBrains Mono, Outfit, sans-serif",
        fontSize: 14,
        fontWeight: "700",
        fill: 0xf4ede4,
        letterSpacing: 2.2,
        align: "center",
      },
    });

    const plateWidth = Math.max(150, sign.width + 50);
    const plateHeight = 36;

    const plate = new Graphics();
    plate
      .roundRect(
        -plateWidth / 2 - 4,
        plateY - plateHeight / 2 - 4,
        plateWidth + 8,
        plateHeight + 8,
        22,
      )
      .fill({ color: accent, alpha: 0.08 });

    plate
      .roundRect(
        -plateWidth / 2,
        plateY - plateHeight / 2,
        plateWidth,
        plateHeight,
        18,
      )
      .fill({ color: 0x101526, alpha: 0.92 })
      .stroke({ width: 1.6, color: accent, alpha: 0.78 });

    plate.circle(-plateWidth / 2 + 16, plateY, 3.8).fill(accent);

    sign.anchor.set(0.5);
    sign.position.set(8, plateY);

    this.addChild(plate, sign);
  }

  update(delta) {
    const dt = delta || 1;
    const t = performance.now() * 0.001;

    // Smooth spring-like hover scale
    const s = this.scale.x + (this.targetScale - this.scale.x) * 0.14 * dt;
    this.scale.set(s);

    // Subtle beacon pulse on Tower HQ
    if (this.beacon) {
      this.beacon.alpha = 0.45 + 0.55 * (0.5 + 0.5 * Math.sin(t * 2.3));
    }

    // Gentle porch lantern breathing
    for (let i = 0; i < this.ambientGlows.length; i++) {
      const item = this.ambientGlows[i];
      item.g.alpha = item.base * (0.85 + 0.15 * Math.sin(t * 2.0 + item.phase));
    }

    // Soft rising chimney smoke
    for (let i = 0; i < this.smokePuffs.length; i++) {
      const puff = this.smokePuffs[i];
      puff.y -= puff.speed * dt;
      puff.x += Math.sin(t * 1.4 + puff.y * 0.04) * 0.18;
      puff.scale.x += 0.0022 * dt;
      puff.scale.y += 0.0022 * dt;
      puff.alpha -= 0.0009 * dt;

      if (puff.alpha <= 0.01) {
        puff.x = 54 + (Math.random() - 0.5) * 4;
        puff.y = -218;
        puff.alpha = 0.15;
        puff.scale.set(0.65 + Math.random() * 0.35);
      }
    }
  }
}
