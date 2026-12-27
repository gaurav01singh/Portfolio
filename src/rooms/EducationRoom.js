import { Container, Graphics, Text } from "pixi.js";
import { Room, ROOM_COLORS, ROOM_FONTS } from "./Room";
import { Spring } from "../utils/Juice";
import { PORTFOLIO } from "../data/portfolio";
import { createEducationShader } from "../utils/RoomShaders";

/**
 * EducationRoom — Celestial Library & Dusk Archive
 * Rich twilight conservatory architecture with arched starry windows,
 * background bookshelves, golden uplight beams, floating dust motes,
 * visible orbital astrolabe rings, and three ultra-readable dusk cards.
 */
export class EducationRoom extends Room {
  constructor(app) {
    super(app, {
      accentColor: ROOM_COLORS.lavender,
      title: "Education · Archive",
      type: "Archive",
      icon: "",
    });
  }

  buildRoom() {
    const rw = this.roomWidth;
    const rh = this.roomHeight;
    const floorY = rh * 0.8;

    this.degree = PORTFOLIO.education.degree || {};
    this.coursework = PORTFOLIO.education.coursework || [];
    this.certificates = PORTFOLIO.education.certificates || [];
    this.dustMotes = [];
    this.stars = [];

    // Subtle cosmic nebula shader
    this.shaderFilter = createEducationShader();
    if (this.shaderFilter) {
      this.backgroundLayer.filters = [this.shaderFilter];
    }

    // 1. Atmospheric Dusk Library Background
    this.buildArchitecture(rw, rh, floorY);

    // 2. Visible Rotating Astrolabe Rings behind Degree centerpiece
    this.degreeCenterX = rw * 0.5;
    this.degreeCenterY = 444;
    this.archiveRingsGfx = new Graphics();
    this.furnitureLayer.addChild(this.archiveRingsGfx);

    // 3. Floor & Reading Hall Carpet
    this.buildFloor(rw, rh, floorY);

    // 4. Three Balanced, Ultra-Readable Dusk Showcase Cards
    const cardGap = 32;
    const totalW = Math.min(rw - 120, 1580);
    const sideW = Math.min(450, (totalW - cardGap * 2) * 0.31);
    const centerW = Math.min(540, totalW - sideW * 2 - cardGap * 2);
    const cardH = 384;
    const centerH = 420;
    const centerY = 444;
    const sideY = centerY + 12;

    const leftX = rw * 0.5 - centerW / 2 - cardGap - sideW / 2;
    const rightX = rw * 0.5 + centerW / 2 + cardGap + sideW / 2;

    this.courseObject = this.buildCourseworkCard(leftX, sideY, sideW, cardH);
    this.degreeObject = this.buildDegreeCard(
      rw * 0.5,
      centerY,
      centerW,
      centerH,
    );
    this.certObject = this.buildCertificatesCard(rightX, sideY, sideW, cardH);

    this.furnitureLayer.addChild(
      this.courseObject.container,
      this.degreeObject.container,
      this.certObject.container,
    );

    // 5. Gently Rising Golden Library Dust Motes
    this.buildDustMotes(rw, rh, floorY);
  }

  buildArchitecture(rw, rh, floorY) {
    const wall = this.createSmoothGradientRect(0, 0, rw, floorY + 2, [
      [0, "#0d1122"],
      [0.38, "#181c38"],
      [0.74, "#292244"],
      [1, "#3f2e4e"],
    ]);
    this.backgroundLayer.addChild(wall);

    // Three tall arched twilight windows looking out at stars
    const windowXs = [rw * 0.16, rw * 0.5, rw * 0.84];
    const winW = 240;
    const winH = floorY - 120;
    const winTop = 100;

    windowXs.forEach((wx, idx) => {
      const winG = new Graphics();

      // Soft warm glow behind arch
      winG
        .roundRect(wx - winW / 2 - 12, winTop - 12, winW + 24, winH + 14, 130)
        .fill({ color: ROOM_COLORS.amber, alpha: 0.04 });

      // Deep dusk sky glass pane
      winG
        .roundRect(wx - winW / 2, winTop, winW, winH, 120)
        .fill({ color: 0x0f162e, alpha: 0.92 })
        .stroke({ width: 3, color: 0x3b3559 });

      // Subtle warm horizon glow at bottom of window
      winG
        .roundRect(wx - winW / 2 + 8, floorY - 170, winW - 16, 150, 12)
        .fill({ color: 0xa65d4b, alpha: 0.18 });

      // Arch mullions
      winG
        .moveTo(wx, winTop + 4)
        .lineTo(wx, floorY - 20)
        .stroke({ width: 2, color: 0x2b2845 });
      [winTop + 170, winTop + 310, winTop + 450].forEach((my) => {
        if (my < floorY - 24) {
          winG
            .moveTo(wx - winW / 2 + 4, my)
            .lineTo(wx + winW / 2 - 4, my)
            .stroke({ width: 1.5, color: 0x2b2845 });
        }
      });

      // Tiny twinkling stars visible inside each window
      for (let s = 0; s < 10; s++) {
        const star = new Graphics();
        const sr = 0.9 + Math.random() * 1.3;
        star.circle(0, 0, sr).fill({ color: 0xffe8c2, alpha: 0.75 });
        star.x = wx + (Math.random() - 0.5) * (winW - 44);
        star.y = winTop + 48 + Math.random() * (winH * 0.55);
        star.baseAlpha = 0.35 + Math.random() * 0.55;
        star.phase = Math.random() * Math.PI * 2;
        this.stars.push(star);
        winG.addChild(star);
      }

      // Crescent moon visible through center arch
      if (idx === 1) {
        winG
          .circle(wx + 48, winTop + 88, 22)
          .fill({ color: 0xffe8c2, alpha: 0.14 });
        winG.circle(wx + 48, winTop + 88, 12).fill(0xfff1d6);
        winG.circle(wx + 53, winTop + 84, 10).fill(0x0f162e);
      }

      // Soft warm uplight cone washing the stone arch
      const beam = new Graphics();
      beam
        .moveTo(wx - 45, floorY)
        .lineTo(wx + 45, floorY)
        .lineTo(wx + 110, 40)
        .lineTo(wx - 110, 40)
        .closePath()
        .fill({
          color: idx === 1 ? ROOM_COLORS.lavender : ROOM_COLORS.amber,
          alpha: 0.035,
        });

      this.backgroundLayer.addChild(beam, winG);
    });

    // Fluted library pillars & cozy recessed bookshelves between windows
    const shelfSpots = [rw * 0.33, rw * 0.67];
    const spineColors = [0x4f446b, 0x5c3e5e, 0x3b4d66, 0x6b4d44, 0x365252];

    shelfSpots.forEach((sx) => {
      const shelf = new Graphics();
      const sw = 152;
      const sh = floorY - 170;
      const top = 150;

      // Dark mahogany bookshelf frame
      shelf
        .roundRect(sx - sw / 2, top, sw, sh, 6)
        .fill({ color: 0x151428, alpha: 0.92 })
        .stroke({ width: 2, color: 0x2f2847 });

      // Shelf ledges & colorful muted book spines
      for (let ly = top + 58; ly < floorY - 30; ly += 66) {
        shelf.rect(sx - sw / 2 + 6, ly, sw - 12, 4).fill(0x2e2745);
        let bx = sx - sw / 2 + 12;
        while (bx < sx + sw / 2 - 22) {
          const bw = 8 + Math.floor(Math.random() * 8);
          const bh = 28 + Math.floor(Math.random() * 20);
          const col =
            spineColors[Math.floor(Math.random() * spineColors.length)];
          shelf
            .roundRect(bx, ly - bh, bw, bh, 1.5)
            .fill({ color: col, alpha: 0.72 });
          bx += bw + 3;
        }
      }

      // Tiny warm brass library lamp perched at top
      shelf
        .circle(sx, top - 6, 22)
        .fill({ color: ROOM_COLORS.amber, alpha: 0.12 });
      shelf.roundRect(sx - 18, top - 4, 36, 6, 3).fill(ROOM_COLORS.amber);

      this.backgroundLayer.addChild(shelf);
    });
  }

  buildFloor(rw, rh, floorY) {
    const floor = new Graphics();
    floor.rect(0, floorY, rw, rh - floorY).fill(0x13192d);
    floor
      .rect(0, floorY, rw, 2.5)
      .fill({ color: ROOM_COLORS.amber, alpha: 0.34 });

    // Subtle stone perspective seams
    for (let fx = 0; fx < rw; fx += 96) {
      floor
        .moveTo(fx, floorY)
        .lineTo(fx - 48, rh)
        .stroke({ width: 1.5, color: 0x1e2540, alpha: 0.75 });
    }

    // Center plum-gold woven runner leading to the Degree archive
    const rTopW = 260;
    const rBotW = 540;
    floor
      .moveTo(rw / 2 - rTopW / 2, floorY)
      .lineTo(rw / 2 + rTopW / 2, floorY)
      .lineTo(rw / 2 + rBotW / 2, rh)
      .lineTo(rw / 2 - rBotW / 2, rh)
      .closePath()
      .fill({ color: 0x2c2240, alpha: 0.72 });
    floor
      .moveTo(rw / 2 - rTopW / 2 + 12, floorY)
      .lineTo(rw / 2 - rBotW / 2 + 24, rh)
      .stroke({ width: 2, color: ROOM_COLORS.amber, alpha: 0.32 });
    floor
      .moveTo(rw / 2 + rTopW / 2 - 12, floorY)
      .lineTo(rw / 2 + rBotW / 2 - 24, rh)
      .stroke({ width: 2, color: ROOM_COLORS.amber, alpha: 0.32 });

    this.foregroundLayer.addChild(floor);
  }

  buildDustMotes(rw, rh, floorY) {
    for (let i = 0; i < 28; i++) {
      const m = new Graphics();
      const r = 1.2 + Math.random() * 1.8;
      m.circle(0, 0, r * 2.4).fill({ color: ROOM_COLORS.amber, alpha: 0.14 });
      m.circle(0, 0, r).fill({ color: 0xffe8c2, alpha: 0.78 });
      m.x = Math.random() * rw;
      m.y = 120 + Math.random() * (floorY - 140);
      m.vy = 0.18 + Math.random() * 0.22;
      m.phase = Math.random() * Math.PI * 2;
      this.dustMotes.push(m);
      this.ambientLightLayer.addChild(m);
    }
  }

  makeInteractiveCard(x, y, w, h, accent, onTap) {
    const cont = new Container();
    cont.position.set(x, y);
    cont.eventMode = "static";
    cont.cursor = "pointer";

    const spring = new Spring(1.0, 240, 15);
    const shadow = new Graphics()
      .roundRect(-w / 2 + 6, -h / 2 + 10, w, h, 20)
      .fill({ color: 0x060812, alpha: 0.56 });

    const bg = new Graphics();
    const paint = (hovered) => {
      bg.clear()
        .roundRect(-w / 2, -h / 2, w, h, 20)
        .fill({
          color: hovered ? ROOM_COLORS.surfaceHover : ROOM_COLORS.surface,
          alpha: 0.94,
        })
        .stroke({
          width: hovered ? 2.2 : 1.5,
          color: accent,
          alpha: hovered ? 0.95 : 0.52,
        });
    };
    paint(false);

    const topAccent = new Graphics()
      .roundRect(-w / 2 + 32, -h / 2, w - 64, 3, 2)
      .fill({ color: accent, alpha: 0.9 });

    cont.addChild(shadow, bg, topAccent);

    cont.on("pointerover", () => {
      spring.target = 1.035;
      paint(true);
    });
    cont.on("pointerout", () => {
      spring.target = 1.0;
      paint(false);
    });
    cont.on("pointerdown", () => {
      spring.set(0.97);
    });
    cont.on("pointertap", onTap);

    return { container: cont, spring };
  }

  buildDegreeCard(x, y, w, h) {
    const accent = ROOM_COLORS.lavender;
    const obj = this.makeInteractiveCard(x, y, w, h, accent, () =>
      this.inspectDegree(),
    );
    const c = obj.container;

    // Eyebrow badge
    const badge = new Graphics()
      .roundRect(-92, -h / 2 + 28, 184, 28, 14)
      .fill({ color: accent, alpha: 0.16 })
      .stroke({ width: 1, color: accent, alpha: 0.45 });
    const badgeTxt = new Text({
      text: "PRIMARY DEGREE",
      style: {
        fontFamily: ROOM_FONTS.mono,
        fontSize: 11.5,
        fontWeight: "700",
        fill: accent,
        letterSpacing: 1.4,
      },
    });
    badgeTxt.anchor.set(0.5);
    badgeTxt.position.set(0, -h / 2 + 42);

    // Degree Title
    const dTitle = new Text({
      text: this.degree.title || "B.Tech in Computer Science\n& Engineering",
      style: {
        fontFamily: ROOM_FONTS.serif,
        fontSize: 28,
        fontWeight: "600",
        fill: ROOM_COLORS.textPrimary,
        align: "center",
        lineHeight: 36,
        wordWrap: true,
        wordWrapWidth: w - 64,
      },
    });
    dTitle.anchor.set(0.5);
    dTitle.position.set(0, -34);

    // University
    const dUni = new Text({
      text:
        this.degree.university || "Dr. A.P.J Abdul Kalam Technical University",
      style: {
        fontFamily: ROOM_FONTS.sans,
        fontSize: 15.5,
        fontWeight: "600",
        fill: ROOM_COLORS.amber,
        align: "center",
        wordWrap: true,
        wordWrapWidth: w - 64,
      },
    });
    dUni.anchor.set(0.5);
    dUni.position.set(0, 44);

    // Period
    const dPeriod = new Text({
      text: `${this.degree.period || "2021 – 2025"}  ·  Graduated`,
      style: {
        fontFamily: ROOM_FONTS.mono,
        fontSize: 13,
        fill: ROOM_COLORS.textSecondary,
      },
    });
    dPeriod.anchor.set(0.5);
    dPeriod.position.set(0, 82);

    // CGPA Highlight Chip
    const cgpaBg = new Graphics()
      .roundRect(-94, 114, 188, 38, 19)
      .fill({ color: ROOM_COLORS.amber, alpha: 0.14 })
      .stroke({ width: 1.4, color: ROOM_COLORS.amber, alpha: 0.65 });
    const cgpaTxt = new Text({
      text: this.degree.score || "CGPA: 7.0 / 10",
      style: {
        fontFamily: ROOM_FONTS.mono,
        fontSize: 14,
        fontWeight: "700",
        fill: ROOM_COLORS.amber,
        letterSpacing: 0.8,
      },
    });
    cgpaTxt.anchor.set(0.5);
    cgpaTxt.position.set(0, 133);

    const cta = new Text({
      text: "Inspect degree dossier  →",
      style: {
        fontFamily: ROOM_FONTS.sans,
        fontSize: 13.5,
        fontWeight: "600",
        fill: ROOM_COLORS.textMuted,
      },
    });
    cta.anchor.set(0.5);
    cta.position.set(0, h / 2 - 28);

    c.addChild(badge, badgeTxt, dTitle, dUni, dPeriod, cgpaBg, cgpaTxt, cta);
    return obj;
  }

  buildCourseworkCard(x, y, w, h) {
    const accent = ROOM_COLORS.amber;
    const obj = this.makeInteractiveCard(x, y, w, h, accent, () =>
      this.inspectCoursework(),
    );
    const c = obj.container;

    const head = new Text({
      text: "CORE COURSEWORK",
      style: {
        fontFamily: ROOM_FONTS.mono,
        fontSize: 13,
        fontWeight: "700",
        fill: accent,
        letterSpacing: 1.6,
      },
    });
    head.position.set(-w / 2 + 28, -h / 2 + 28);

    const sub = new Text({
      text: "Computer science foundations",
      style: {
        fontFamily: ROOM_FONTS.serif,
        fontSize: 20,
        fontWeight: "600",
        fill: ROOM_COLORS.textPrimary,
      },
    });
    sub.position.set(-w / 2 + 28, -h / 2 + 52);

    const sep = new Graphics()
      .moveTo(-w / 2 + 28, -h / 2 + 92)
      .lineTo(w / 2 - 28, -h / 2 + 92)
      .stroke({ width: 1, color: ROOM_COLORS.textPrimary, alpha: 0.1 });

    c.addChild(head, sub, sep);

    // 2-column grid showing ALL 6 coursework subjects cleanly
    const colGap = 14;
    const rowGap = 12;
    const pillW = (w - 56 - colGap) / 2;
    const pillH = 58;

    this.coursework.slice(0, 6).forEach((cw, i) => {
      const col = i % 2;
      const row = Math.floor(i / 2);
      const px = -w / 2 + 28 + col * (pillW + colGap);
      const py = -h / 2 + 112 + row * (pillH + rowGap);

      const pill = new Graphics()
        .roundRect(px, py, pillW, pillH, 12)
        .fill({ color: 0x101526, alpha: 0.85 })
        .stroke({ width: 1, color: accent, alpha: 0.28 });

      const tag = new Text({
        text: cw.tag || "CORE",
        style: {
          fontFamily: ROOM_FONTS.mono,
          fontSize: 10.5,
          fontWeight: "700",
          fill: ROOM_COLORS.coral,
          letterSpacing: 1,
        },
      });
      tag.position.set(px + 12, py + 10);

      const name = new Text({
        text: cw.name,
        style: {
          fontFamily: ROOM_FONTS.sans,
          fontSize: 14.5,
          fontWeight: "600",
          fill: ROOM_COLORS.textPrimary,
        },
      });
      name.position.set(px + 12, py + 28);

      c.addChild(pill, tag, name);
    });

    const cta = new Text({
      text: "View full descriptions  →",
      style: {
        fontFamily: ROOM_FONTS.sans,
        fontSize: 13,
        fontWeight: "600",
        fill: accent,
      },
    });
    cta.position.set(-w / 2 + 28, h / 2 - 36);
    c.addChild(cta);

    return obj;
  }

  buildCertificatesCard(x, y, w, h) {
    const accent = ROOM_COLORS.sage;
    const obj = this.makeInteractiveCard(x, y, w, h, accent, () =>
      this.inspectCertificates(),
    );
    const c = obj.container;

    const head = new Text({
      text: "CERTIFICATES",
      style: {
        fontFamily: ROOM_FONTS.mono,
        fontSize: 13,
        fontWeight: "700",
        fill: accent,
        letterSpacing: 1.6,
      },
    });
    head.position.set(-w / 2 + 28, -h / 2 + 28);

    const sub = new Text({
      text: "Verified internships & training",
      style: {
        fontFamily: ROOM_FONTS.serif,
        fontSize: 20,
        fontWeight: "600",
        fill: ROOM_COLORS.textPrimary,
      },
    });
    sub.position.set(-w / 2 + 28, -h / 2 + 52);

    const sep = new Graphics()
      .moveTo(-w / 2 + 28, -h / 2 + 92)
      .lineTo(w / 2 - 28, -h / 2 + 92)
      .stroke({ width: 1, color: ROOM_COLORS.textPrimary, alpha: 0.1 });

    c.addChild(head, sub, sep);

    let rcy = -h / 2 + 114;
    this.certificates.forEach((cert) => {
      const boxH = 92;
      const boxW = w - 56;
      const bx = -w / 2 + 28;
      const cAccent = cert.color ?? accent;

      const box = new Graphics()
        .roundRect(bx, rcy, boxW, boxH, 12)
        .fill({ color: 0x101526, alpha: 0.85 })
        .stroke({ width: 1, color: cAccent, alpha: 0.35 });

      const stripe = new Graphics()
        .roundRect(bx, rcy + 14, 3, boxH - 28, 2)
        .fill(cAccent);

      const title = new Text({
        text: cert.title,
        style: {
          fontFamily: ROOM_FONTS.sans,
          fontSize: 15.5,
          fontWeight: "700",
          fill: ROOM_COLORS.textPrimary,
        },
      });
      title.position.set(bx + 18, rcy + 16);

      const issuer = new Text({
        text: cert.issuer,
        style: {
          fontFamily: ROOM_FONTS.sans,
          fontSize: 13.5,
          fontWeight: "600",
          fill: cAccent,
        },
      });
      issuer.position.set(bx + 18, rcy + 40);

      const period = new Text({
        text: cert.period,
        style: {
          fontFamily: ROOM_FONTS.mono,
          fontSize: 12,
          fill: ROOM_COLORS.textMuted,
        },
      });
      period.position.set(bx + 18, rcy + 62);

      c.addChild(box, stripe, title, issuer, period);
      rcy += boxH + 14;
    });

    const cta = new Text({
      text: "Inspect credentials  →",
      style: {
        fontFamily: ROOM_FONTS.sans,
        fontSize: 13,
        fontWeight: "600",
        fill: accent,
      },
    });
    cta.position.set(-w / 2 + 28, h / 2 - 36);
    c.addChild(cta);

    return obj;
  }

  inspectDegree() {
    const c = new Container();

    const title = new Text({
      text: this.degree.title || "B.Tech in Computer Science & Engineering",
      style: {
        fontFamily: ROOM_FONTS.serif,
        fontSize: 24,
        fontWeight: "600",
        fill: ROOM_COLORS.lavender,
      },
    });

    const uni = new Text({
      text:
        this.degree.university || "Dr. A.P.J Abdul Kalam Technical University",
      style: {
        fontFamily: ROOM_FONTS.sans,
        fontSize: 16,
        fontWeight: "700",
        fill: ROOM_COLORS.amber,
      },
    });
    uni.position.set(0, 38);

    const meta = new Text({
      text: `${this.degree.period || "Oct 2021 – Jun 2025"}  ·  ${this.degree.score || "CGPA: 7 / 10"}`,
      style: {
        fontFamily: ROOM_FONTS.mono,
        fontSize: 13.5,
        fill: ROOM_COLORS.textPrimary,
      },
    });
    meta.position.set(0, 72);

    const desc = new Text({
      text:
        this.degree.desc ||
        "Four-year engineering degree covering core Computer Science, Object-Oriented systems, database modeling, and real-time computation.",
      style: {
        fontFamily: ROOM_FONTS.sans,
        fontSize: 15,
        fill: ROOM_COLORS.textSecondary,
        lineHeight: 24,
        wordWrap: true,
        wordWrapWidth: 680,
      },
    });
    desc.position.set(0, 110);

    c.addChild(title, uni, meta, desc);

    this.showInspector({
      title: "University Degree",
      icon: "",
      color: ROOM_COLORS.lavender,
      width: 760,
      content: c,
    });
  }

  inspectCoursework() {
    const c = new Container();
    let cy = 0;

    this.coursework.forEach((cw) => {
      const row = new Container();
      row.position.set(0, cy);

      const nTxt = new Text({
        text: `${cw.name}  [${cw.tag || "CORE"}]`,
        style: {
          fontFamily: ROOM_FONTS.sans,
          fontSize: 15.5,
          fontWeight: "700",
          fill: ROOM_COLORS.amber,
        },
      });

      const dTxt = new Text({
        text: cw.desc,
        style: {
          fontFamily: ROOM_FONTS.sans,
          fontSize: 14,
          fill: ROOM_COLORS.textSecondary,
          lineHeight: 21,
          wordWrap: true,
          wordWrapWidth: 680,
        },
      });
      dTxt.position.set(0, 24);

      row.addChild(nTxt, dTxt);
      c.addChild(row);
      cy += 62;
    });

    this.showInspector({
      title: "Core CS Coursework",
      icon: "",
      color: ROOM_COLORS.amber,
      width: 760,
      content: c,
    });
  }

  inspectCertificates() {
    const c = new Container();
    let cy = 0;

    this.certificates.forEach((cert) => {
      const row = new Container();
      row.position.set(0, cy);

      const nTxt = new Text({
        text: `${cert.title} — ${cert.issuer}`,
        style: {
          fontFamily: ROOM_FONTS.serif,
          fontSize: 18,
          fontWeight: "600",
          fill: ROOM_COLORS.textPrimary,
        },
      });

      const pTxt = new Text({
        text: cert.period,
        style: {
          fontFamily: ROOM_FONTS.mono,
          fontSize: 12.5,
          fontWeight: "600",
          fill: cert.color ?? ROOM_COLORS.sage,
        },
      });
      pTxt.position.set(0, 28);

      const dTxt = new Text({
        text: cert.desc,
        style: {
          fontFamily: ROOM_FONTS.sans,
          fontSize: 14.5,
          fill: ROOM_COLORS.textSecondary,
          lineHeight: 22,
          wordWrap: true,
          wordWrapWidth: 680,
        },
      });
      dTxt.position.set(0, 54);

      row.addChild(nTxt, pTxt, dTxt);
      c.addChild(row);
      cy += 116;
    });

    this.showInspector({
      title: "Verified Certificates",
      icon: "",
      color: ROOM_COLORS.sage,
      width: 760,
      content: c,
    });
  }

  update(delta) {
    if (this.destroyed) return;
    super.update(delta);
    if (this.destroyed || this.isClosing) return;

    const dt = (delta || 1) * 0.016;
    const t = performance.now() * 0.001;

    if (this.shaderFilter?.resources?.filterUniforms?.uniforms) {
      this.shaderFilter.resources.filterUniforms.uniforms.uTime = t;
    }

    // Spring-scale updates on all 3 interactive cards
    [this.degreeObject, this.courseObject, this.certObject].forEach((obj) => {
      if (obj?.container && !obj.container.destroyed && obj.container.scale) {
        const s = obj.spring.update(dt);
        obj.container.scale.set(s);
      }
    });

    // Visible rotating astrolabe orbital rings behind the centerpiece card
    if (this.archiveRingsGfx && !this.archiveRingsGfx.destroyed) {
      const cx = this.degreeCenterX;
      const cy = this.degreeCenterY;
      this.archiveRingsGfx.clear();

      this.archiveRingsGfx
        .ellipse(cx, cy, 340, 265)
        .stroke({ width: 1.5, color: ROOM_COLORS.lavender, alpha: 0.25 });
      this.archiveRingsGfx
        .ellipse(cx, cy, 380, 295)
        .stroke({ width: 1, color: ROOM_COLORS.amber, alpha: 0.16 });

      for (let i = 0; i < 8; i++) {
        const angle = (i / 8) * Math.PI * 2 + t * 0.22;
        const ox = cx + Math.cos(angle) * 340;
        const oy = cy + Math.sin(angle) * 265;
        this.archiveRingsGfx
          .circle(ox, oy, 3)
          .fill({ color: ROOM_COLORS.lavender, alpha: 0.8 });
      }
      for (let i = 0; i < 4; i++) {
        const angle = (i / 4) * Math.PI * 2 - t * 0.14;
        const ox = cx + Math.cos(angle) * 380;
        const oy = cy + Math.sin(angle) * 295;
        this.archiveRingsGfx
          .circle(ox, oy, 3.2)
          .fill({ color: ROOM_COLORS.amber, alpha: 0.72 });
      }
    }

    // Twinkling stars inside arched windows
    for (let i = 0; i < this.stars.length; i++) {
      const s = this.stars[i];
      s.alpha = s.baseAlpha * (0.55 + 0.45 * Math.sin(t * 1.4 + s.phase));
    }

    // Gently rising golden dust motes
    for (let i = 0; i < this.dustMotes.length; i++) {
      const m = this.dustMotes[i];
      m.y -= m.vy * (delta || 1);
      m.x += Math.sin(t * 0.9 + m.phase) * 0.22;
      m.alpha = 0.35 + 0.55 * (0.5 + 0.5 * Math.sin(t * 1.3 + m.phase));
      if (m.y < 100) {
        m.y = this.roomHeight * 0.78;
      }
    }
  }
}
