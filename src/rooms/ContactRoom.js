import { Container, Graphics, Text } from "pixi.js";
import { Room, ROOM_COLORS, ROOM_FONTS } from "./Room";
import { Spring } from "../utils/Juice";
import { PORTFOLIO } from "../data/portfolio";
import { createContactShader } from "../utils/RoomShaders";

/**
 * ContactRoom — Cozy Twilight Rooftop Café
 * Warm dusk skyline with glowing windows, timber pergola with breathing
 * festoon string lights, espresso counter with rising steam, bistro candle
 * lantern, and three clean, interactive Atmospheric Dusk contact cards.
 */
export class ContactRoom extends Room {
  constructor(app) {
    super(app, {
      accentColor: ROOM_COLORS.coral,
      title: "Contact · Rooftop Café",
      type: "Cafe",
      icon: "",
    });
  }

  buildRoom() {
    const rw = this.roomWidth;
    const rh = this.roomHeight;
    const floorY = rh * 0.81;

    this.contact = PORTFOLIO.contact || {};
    this.socials = this.contact.socials || [];
    this.steamPuffs = [];
    this.fairyGlows = [];
    this.stars = [];
    this.contactCards = [];

    // Subtle twilight mirage shader
    this.shaderFilter = createContactShader();
    if (this.shaderFilter) {
      this.backgroundLayer.filters = [this.shaderFilter];
    }

    // 1. Rooftop Sky, Skyline, Pergola & Fairy Lights
    this.buildSkyAndCity(rw, rh, floorY);

    // 2. Walnut Terrace Deck, Smoked-Glass Railing & Plants
    this.buildTerrace(rw, rh, floorY);

    // 3. Three Balanced Dusk Contact Showcase Cards
    const cardGap = 32;
    const totalW = Math.min(rw - 120, 1580);
    const sideW = Math.min(450, (totalW - cardGap * 2) * 0.31);
    const centerW = Math.min(540, totalW - sideW * 2 - cardGap * 2);
    const sideH = 368;
    const centerH = 398;
    const centerY = 396;
    const sideY = centerY + 12;

    const leftX = rw * 0.5 - centerW / 2 - cardGap - sideW / 2;
    const rightX = rw * 0.5 + centerW / 2 + cardGap + sideW / 2;

    const directObj = this.buildDirectCard(leftX, sideY, sideW, sideH);
    const collabObj = this.buildCollabCard(rw * 0.5, centerY, centerW, centerH);
    const socialObj = this.buildSocialsCard(rightX, sideY, sideW, sideH);

    this.contactCards.push(directObj, collabObj, socialObj);
    this.furnitureLayer.addChild(
      directObj.container,
      collabObj.container,
      socialObj.container,
    );

    // 4. Foreground Café Props (below cards, grounded on the deck)
    this.buildCafeProps(rw, floorY);

    // 5. In-room Toast Feedback Pill (replaces blocking window.alert)
    this.buildToast(rw);
  }

  buildSkyAndCity(rw, rh, floorY) {
    const sky = this.createSmoothGradientRect(0, 0, rw, floorY + 2, [
      [0, "#0d1122"],
      [0.32, "#1f2144"],
      [0.64, "#4e3358"],
      [0.88, "#a05954"],
      [1, "#d98d68"],
    ]);
    this.backgroundLayer.addChild(sky);

    // Twinkling upper twilight stars
    for (let i = 0; i < 42; i++) {
      const s = new Graphics();
      const r = 0.8 + Math.random() * 1.4;
      s.circle(0, 0, r).fill({ color: 0xffe8c2, alpha: 0.78 });
      s.x = Math.random() * rw;
      s.y = 40 + Math.random() * (floorY * 0.45);
      s.baseAlpha = 0.3 + Math.random() * 0.6;
      s.phase = Math.random() * Math.PI * 2;
      this.stars.push(s);
      this.backgroundLayer.addChild(s);
    }

    // Distant crescent moon
    const moon = new Graphics();
    const mx = rw * 0.16;
    const my = 186;
    moon.circle(mx, my, 62).fill({ color: 0xf7cfa0, alpha: 0.06 });
    moon.circle(mx, my, 38).fill({ color: 0xffe8c2, alpha: 0.14 });
    moon.circle(mx, my, 20).fill(0xfff1d6);
    moon.circle(mx + 8, my - 5, 16).fill(0x1f2144);
    this.backgroundLayer.addChild(moon);

    // Layered dusk skyline silhouettes
    const farCity = new Graphics();
    let fx = 0;
    while (fx < rw) {
      const bw = 64 + ((fx * 7) % 68);
      const bh = 95 + ((fx * 13) % 135);
      farCity
        .rect(fx, floorY - bh, bw, bh)
        .fill({ color: 0x201d3b, alpha: 0.75 });
      fx += bw - 4;
    }

    const nearCity = new Graphics();
    let nx = 0;
    while (nx < rw) {
      const bw = 54 + ((nx * 11) % 62);
      const bh = 68 + ((nx * 17) % 118);
      nearCity.rect(nx, floorY - bh, bw, bh).fill(0x121528);

      for (let wy = floorY - bh + 16; wy < floorY - 18; wy += 20) {
        for (let wx = nx + 10; wx < nx + bw - 14; wx += 16) {
          if ((wx * 3 + wy * 5) % 11 < 4) {
            nearCity
              .roundRect(wx, wy, 6, 9, 1.5)
              .fill({ color: ROOM_COLORS.amber, alpha: 0.42 });
          }
        }
      }
      nx += bw + 6;
    }

    this.backgroundLayer.addChild(farCity, nearCity);

    // Overhead dark timber pergola
    const pergola = new Graphics();
    pergola.rect(0, 0, rw, 18).fill(0x1b1524);
    for (let px = 40; px < rw; px += 120) {
      pergola.rect(px, 0, 14, 42).fill(0x261d2f);
    }

    // Swooping warm festoon string lights
    const cable = new Graphics();
    const spans = 5;
    const spanW = rw / spans;
    for (let s = 0; s < spans; s++) {
      const sx = s * spanW;
      const ex = sx + spanW;
      const midX = sx + spanW / 2;
      const sagY = 74;

      cable
        .moveTo(sx, 36)
        .quadraticCurveTo(midX, sagY, ex, 36)
        .stroke({ width: 1.5, color: 0x2d2438 });

      // 5 warm glowing bulbs along each drape
      for (let b = 1; b <= 5; b++) {
        const t = b / 6;
        const bx = (1 - t) * (1 - t) * sx + 2 * (1 - t) * t * midX + t * t * ex;
        const by = (1 - t) * (1 - t) * 36 + 2 * (1 - t) * t * sagY + t * t * 36;

        const glow = new Graphics();
        glow
          .circle(bx, by + 4, 22)
          .fill({ color: ROOM_COLORS.amber, alpha: 0.14 });
        glow.circle(bx, by + 4, 9).fill({ color: 0xffe8c2, alpha: 0.35 });
        glow.circle(bx, by + 4, 4.5).fill(0xfff7e6);
        glow.phase = s * 1.3 + b * 0.7;
        this.fairyGlows.push(glow);
        this.backgroundLayer.addChild(glow);
      }
    }

    this.backgroundLayer.addChild(pergola, cable);

    // Subtle rooftop café glowing plaque on right horizon
    const signCont = new Container();
    signCont.position.set(rw - 210, floorY - 126);
    const signBg = new Graphics()
      .roundRect(-64, -22, 128, 44, 22)
      .fill({ color: 0x101526, alpha: 0.9 })
      .stroke({ width: 1.5, color: ROOM_COLORS.amber, alpha: 0.75 });
    const signDot = new Graphics().circle(-42, 0, 4).fill(ROOM_COLORS.sage);
    const signTxt = new Text({
      text: "OPEN LATE",
      style: {
        fontFamily: ROOM_FONTS.mono,
        fontSize: 11.5,
        fontWeight: "700",
        fill: ROOM_COLORS.textPrimary,
        letterSpacing: 1.6,
      },
    });
    signTxt.anchor.set(0.5);
    signTxt.position.set(8, 0);
    signCont.addChild(signBg, signDot, signTxt);
    this.backgroundLayer.addChild(signCont);
  }

  buildTerrace(rw, rh, floorY) {
    const floor = new Graphics();

    // Smoked-glass rooftop balustrade
    floor.rect(0, floorY - 38, rw, 38).fill({ color: 0x171e33, alpha: 0.32 });
    floor.rect(0, floorY - 38, rw, 3).fill({ color: 0xf5a962, alpha: 0.4 });
    for (let rx = 80; rx < rw; rx += 160) {
      floor.rect(rx, floorY - 38, 4, 38).fill({ color: 0x2c253d, alpha: 0.9 });
    }

    // Dark walnut rooftop deck planks
    floor.rect(0, floorY, rw, rh - floorY).fill(0x1b1726);
    floor
      .rect(0, floorY, rw, 2.5)
      .fill({ color: ROOM_COLORS.amber, alpha: 0.32 });

    for (let fx = 0; fx < rw; fx += 86) {
      floor
        .moveTo(fx, floorY)
        .lineTo(fx - 40, rh)
        .stroke({ width: 1.5, color: 0x100d18, alpha: 0.75 });
    }

    // Muted sage-teal potted planters flanking left & right edges
    [72, rw - 72].forEach((px) => {
      floor.roundRect(px - 22, floorY - 34, 44, 36, 6).fill(0x3a2d3a);
      floor.circle(px, floorY - 56, 26).fill(0x274c4a);
      floor.circle(px - 14, floorY - 48, 18).fill(0x346058);
      floor.circle(px + 12, floorY - 46, 16).fill(0x213f40);
      floor
        .circle(px - 8, floorY - 64, 9)
        .fill({ color: ROOM_COLORS.amber, alpha: 0.14 });
    });

    this.foregroundLayer.addChild(floor);
  }

  buildCafeProps(rw, floorY) {
    // Left: Minimal Espresso Counter with rising steam
    const barX = rw * 0.22;
    const barG = new Graphics();
    barG.roundRect(-92, -46, 184, 46, 6).fill(0x2d2029);
    barG.roundRect(-96, -50, 192, 6, 3).fill(0x4a3540);
    // Compact espresso machine
    barG.roundRect(-62, -92, 54, 42, 5).fill(0x39435e);
    barG.rect(-54, -84, 38, 18).fill(0x13192d);
    barG.circle(-44, -75, 3).fill(ROOM_COLORS.coral);
    // Ceramic cups
    barG.roundRect(14, -64, 14, 14, 3).fill(ROOM_COLORS.textPrimary);
    barG.roundRect(36, -64, 14, 14, 3).fill(ROOM_COLORS.textPrimary);
    barG.position.set(barX, floorY + 26);
    this.foregroundLayer.addChild(barG);

    // Rising coffee steam puffs
    this.steamLayer = new Container();
    this.steamLayer.position.set(barX + 21, floorY - 42);
    for (let s = 0; s < 6; s++) {
      const p = new Graphics()
        .circle(0, 0, 3 + Math.random() * 2.5)
        .fill({ color: ROOM_COLORS.textPrimary, alpha: 0.24 });
      p.x = (Math.random() - 0.5) * 6;
      p.y = -s * 8;
      p.vy = 0.28 + Math.random() * 0.18;
      p.vx = (Math.random() - 0.5) * 0.18;
      this.steamLayer.addChild(p);
      this.steamPuffs.push(p);
    }
    this.foregroundLayer.addChild(this.steamLayer);

    // Center: Small bistro table with glowing brass candle lantern
    const tableG = new Graphics();
    tableG.ellipse(0, 0, 62, 13).fill(0x3d2e3d);
    tableG.rect(-5, 0, 10, 42).fill(0x231b2b);
    tableG.ellipse(0, 42, 26, 6).fill(0x1b1524);
    // Candle lantern glow
    tableG.circle(0, -14, 28).fill({ color: ROOM_COLORS.amber, alpha: 0.16 });
    tableG.roundRect(-7, -22, 14, 18, 3).fill(0x1a1524);
    tableG.circle(0, -13, 4.5).fill(0xffe8c2);
    tableG.position.set(rw * 0.5, floorY + 14);
    this.foregroundLayer.addChild(tableG);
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
          alpha: hovered ? 0.95 : 0.5,
        });
    };
    paint(false);

    const topAccent = new Graphics()
      .roundRect(-w / 2 + 32, -h / 2, w - 64, 3, 2)
      .fill({ color: accent, alpha: 0.9 });

    cont.addChild(shadow, bg, topAccent);

    cont.on("pointerover", () => {
      spring.target = 1.03;
      paint(true);
    });
    cont.on("pointerout", () => {
      spring.target = 1.0;
      paint(false);
    });
    cont.on("pointerdown", () => {
      spring.set(0.975);
    });
    if (onTap) {
      cont.on("pointertap", onTap);
    }

    return { container: cont, spring };
  }

  buildDirectCard(x, y, w, h) {
    const accent = ROOM_COLORS.coral;
    const obj = this.makeInteractiveCard(x, y, w, h, accent, () =>
      this.inspectDirectContact(),
    );
    const c = obj.container;

    const head = new Text({
      text: "DIRECT CONTACT",
      style: {
        fontFamily: ROOM_FONTS.mono,
        fontSize: 12.5,
        fontWeight: "700",
        fill: accent,
        letterSpacing: 1.6,
      },
    });
    head.position.set(-w / 2 + 28, -h / 2 + 28);

    const sub = new Text({
      text: "Reach out directly",
      style: {
        fontFamily: ROOM_FONTS.serif,
        fontSize: 21,
        fontWeight: "600",
        fill: ROOM_COLORS.textPrimary,
      },
    });
    sub.position.set(-w / 2 + 28, -h / 2 + 52);

    const sep = new Graphics()
      .moveTo(-w / 2 + 28, -h / 2 + 90)
      .lineTo(w / 2 - 28, -h / 2 + 90)
      .stroke({ width: 1, color: ROOM_COLORS.textPrimary, alpha: 0.1 });

    c.addChild(head, sub, sep);

    const rows = [
      {
        label: "EMAIL",
        value: this.contact.email || "gauravsingh02195@gmail.com",
      },
      { label: "PHONE", value: this.contact.phone || "+91 6388474535" },
      { label: "LOCATION", value: this.contact.location || "India" },
    ];

    let ry = -h / 2 + 108;
    rows.forEach((r) => {
      const box = new Graphics()
        .roundRect(-w / 2 + 28, ry, w - 56, 56, 12)
        .fill({ color: 0x101526, alpha: 0.86 })
        .stroke({ width: 1, color: accent, alpha: 0.22 });

      const lbl = new Text({
        text: r.label,
        style: {
          fontFamily: ROOM_FONTS.mono,
          fontSize: 10.5,
          fontWeight: "700",
          fill: ROOM_COLORS.textMuted,
          letterSpacing: 1.2,
        },
      });
      lbl.position.set(-w / 2 + 44, ry + 10);

      const val = new Text({
        text: r.value,
        style: {
          fontFamily: ROOM_FONTS.sans,
          fontSize: 14,
          fontWeight: "600",
          fill: ROOM_COLORS.textPrimary,
        },
      });
      val.position.set(-w / 2 + 44, ry + 27);

      c.addChild(box, lbl, val);
      ry += 66;
    });

    const cta = new Text({
      text: "Copy email & inspect  →",
      style: {
        fontFamily: ROOM_FONTS.sans,
        fontSize: 13.5,
        fontWeight: "600",
        fill: accent,
      },
    });
    cta.position.set(-w / 2 + 28, h / 2 - 36);
    c.addChild(cta);

    return obj;
  }

  buildCollabCard(x, y, w, h) {
    const accent = ROOM_COLORS.amber;
    const obj = this.makeInteractiveCard(x, y, w, h, accent, () =>
      this.inspectCollaboration(),
    );
    const c = obj.container;

    // Availability pill
    const pill = new Graphics()
      .roundRect(-98, -h / 2 + 30, 196, 28, 14)
      .fill({ color: ROOM_COLORS.sage, alpha: 0.16 })
      .stroke({ width: 1, color: ROOM_COLORS.sage, alpha: 0.55 });
    const pillDot = new Graphics()
      .circle(-78, -h / 2 + 44, 4)
      .fill(ROOM_COLORS.sage);
    const pillTxt = new Text({
      text: "OPEN TO COLLAB",
      style: {
        fontFamily: ROOM_FONTS.mono,
        fontSize: 11,
        fontWeight: "700",
        fill: ROOM_COLORS.sage,
        letterSpacing: 1.4,
      },
    });
    pillTxt.anchor.set(0.5);
    pillTxt.position.set(10, -h / 2 + 44);

    const title = new Text({
      text: "Let's build something\nworth playing.",
      style: {
        fontFamily: ROOM_FONTS.serif,
        fontSize: 30,
        fontWeight: "600",
        fill: ROOM_COLORS.textPrimary,
        align: "center",
        lineHeight: 38,
      },
    });
    title.anchor.set(0.5);
    title.position.set(0, -48);

    const desc = new Text({
      text: "Available for Unity game systems, interactive PixiJS web worlds, and full-stack collaborations.",
      style: {
        fontFamily: ROOM_FONTS.sans,
        fontSize: 15,
        fill: ROOM_COLORS.textSecondary,
        align: "center",
        lineHeight: 23,
        wordWrap: true,
        wordWrapWidth: w - 72,
      },
    });
    desc.anchor.set(0.5);
    desc.position.set(0, 32);

    // Primary Copy Email + View Resume buttons inside card
    const btn = new Container();
    btn.position.set(PORTFOLIO.resume ? -98 : 0, 114);
    btn.eventMode = "static";
    btn.cursor = "pointer";

    const btnW = PORTFOLIO.resume ? 186 : 248;
    const btnBg = new Graphics()
      .roundRect(-btnW / 2, -22, btnW, 44, 22)
      .fill(accent);
    const btnTxt = new Text({
      text: PORTFOLIO.resume ? "Copy Email" : "Copy Email Address",
      style: {
        fontFamily: ROOM_FONTS.sans,
        fontSize: 13.5,
        fontWeight: "700",
        fill: 0x101526,
      },
    });
    btnTxt.anchor.set(0.5);
    btn.addChild(btnBg, btnTxt);
    btn.on("pointertap", (e) => {
      e.stopPropagation();
      this.copyToClipboard(
        this.contact.email || "gauravsingh02195@gmail.com",
        `Copied ${this.contact.email || "email"}`,
      );
    });

    c.addChild(pill, pillDot, pillTxt, title, desc, btn);

    if (PORTFOLIO.resume) {
      const rBtn = new Container();
      rBtn.position.set(98, 114);
      rBtn.eventMode = "static";
      rBtn.cursor = "pointer";

      const rBg = new Graphics()
        .roundRect(-92, -22, 184, 44, 22)
        .fill({ color: 0x101526, alpha: 0.92 })
        .stroke({ width: 1.5, color: accent, alpha: 0.85 });
      const rTxt = new Text({
        text: "View Resume  ↗",
        style: {
          fontFamily: ROOM_FONTS.sans,
          fontSize: 13.5,
          fontWeight: "700",
          fill: ROOM_COLORS.textPrimary,
        },
      });
      rTxt.anchor.set(0.5);
      rBtn.addChild(rBg, rTxt);
      rBtn.on("pointertap", (e) => {
        e.stopPropagation();
        window.open(PORTFOLIO.resume, "_blank", "noopener,noreferrer");
      });
      c.addChild(rBtn);
    }

    const cta = new Text({
      text: "Collaboration details  →",
      style: {
        fontFamily: ROOM_FONTS.sans,
        fontSize: 13,
        fontWeight: "600",
        fill: ROOM_COLORS.textMuted,
      },
    });
    cta.anchor.set(0.5);
    cta.position.set(0, h / 2 - 28);

    c.addChild(cta);
    return obj;
  }

  buildSocialsCard(x, y, w, h) {
    const accent = ROOM_COLORS.sage;
    const obj = this.makeInteractiveCard(x, y, w, h, accent, () =>
      this.inspectSocials(),
    );
    const c = obj.container;

    const head = new Text({
      text: "SOCIAL CHANNELS",
      style: {
        fontFamily: ROOM_FONTS.mono,
        fontSize: 12.5,
        fontWeight: "700",
        fill: accent,
        letterSpacing: 1.6,
      },
    });
    head.position.set(-w / 2 + 28, -h / 2 + 28);

    const sub = new Text({
      text: "Find me online",
      style: {
        fontFamily: ROOM_FONTS.serif,
        fontSize: 21,
        fontWeight: "600",
        fill: ROOM_COLORS.textPrimary,
      },
    });
    sub.position.set(-w / 2 + 28, -h / 2 + 52);

    const sep = new Graphics()
      .moveTo(-w / 2 + 28, -h / 2 + 90)
      .lineTo(w / 2 - 28, -h / 2 + 90)
      .stroke({ width: 1, color: ROOM_COLORS.textPrimary, alpha: 0.1 });

    c.addChild(head, sub, sep);

    let sy = -h / 2 + 114;
    this.socials.forEach((soc) => {
      const row = new Container();
      row.position.set(-w / 2 + 28, sy);
      row.eventMode = "static";
      row.cursor = "pointer";

      const boxW = w - 56;
      const boxH = 82;
      const box = new Graphics()
        .roundRect(0, 0, boxW, boxH, 12)
        .fill({ color: 0x101526, alpha: 0.86 })
        .stroke({ width: 1, color: accent, alpha: 0.35 });

      const name = new Text({
        text: soc.name,
        style: {
          fontFamily: ROOM_FONTS.serif,
          fontSize: 19,
          fontWeight: "600",
          fill: ROOM_COLORS.textPrimary,
        },
      });
      name.position.set(18, 16);

      const handle = new Text({
        text: soc.handle,
        style: {
          fontFamily: ROOM_FONTS.mono,
          fontSize: 13,
          fill: accent,
        },
      });
      handle.position.set(18, 46);

      const arrow = new Text({
        text: "↗",
        style: {
          fontFamily: ROOM_FONTS.sans,
          fontSize: 18,
          fontWeight: "700",
          fill: ROOM_COLORS.textMuted,
        },
      });
      arrow.anchor.set(1, 0.5);
      arrow.position.set(boxW - 18, boxH / 2);

      row.addChild(box, name, handle, arrow);
      row.on("pointerover", () => {
        box
          .clear()
          .roundRect(0, 0, boxW, boxH, 12)
          .fill({ color: 0x1d2642, alpha: 0.96 })
          .stroke({ width: 1.5, color: accent });
        arrow.style.fill = accent;
      });
      row.on("pointerout", () => {
        box
          .clear()
          .roundRect(0, 0, boxW, boxH, 12)
          .fill({ color: 0x101526, alpha: 0.86 })
          .stroke({ width: 1, color: accent, alpha: 0.35 });
        arrow.style.fill = ROOM_COLORS.textMuted;
      });
      row.on("pointertap", (e) => {
        e.stopPropagation();
        if (soc.url) window.open(soc.url, "_blank", "noopener,noreferrer");
      });

      c.addChild(row);
      sy += boxH + 14;
    });

    const cta = new Text({
      text: "View profile details  →",
      style: {
        fontFamily: ROOM_FONTS.sans,
        fontSize: 13.5,
        fontWeight: "600",
        fill: accent,
      },
    });
    cta.position.set(-w / 2 + 28, h / 2 - 36);
    c.addChild(cta);

    return obj;
  }

  buildToast(rw) {
    this.toast = new Container();
    this.toast.alpha = 0;
    this.toast.visible = false;
    this.toast.position.set(rw / 2, this.roomHeight - 86);

    this.toastBg = new Graphics();
    this.toastTxt = new Text({
      text: "",
      style: {
        fontFamily: ROOM_FONTS.mono,
        fontSize: 13,
        fontWeight: "600",
        fill: ROOM_COLORS.textPrimary,
      },
    });
    this.toastTxt.anchor.set(0.5);
    this.toast.addChild(this.toastBg, this.toastTxt);
    this.uiLayer.addChild(this.toast);
    this.toastTimer = 0;
  }

  showToast(message) {
    if (!this.toast) return;
    this.toastTxt.text = message;
    const w = Math.max(200, this.toastTxt.width + 44);
    this.toastBg
      .clear()
      .roundRect(-w / 2, -20, w, 40, 20)
      .fill({ color: ROOM_COLORS.surfaceHover, alpha: 0.96 })
      .stroke({ width: 1.4, color: ROOM_COLORS.sage, alpha: 0.8 });
    this.toast.visible = true;
    this.toast.alpha = 1;
    this.toastTimer = 2.4;
  }

  copyToClipboard(text, message) {
    if (navigator && navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).catch(() => {});
    }
    this.showToast(message || "Copied to clipboard");
  }

  inspectDirectContact() {
    const c = new Container();
    const rows = [
      {
        label: "Email",
        value: this.contact.email || "gauravsingh02195@gmail.com",
      },
      { label: "Phone", value: this.contact.phone || "+91 6388474535" },
      { label: "Location", value: this.contact.location || "India" },
    ];

    let ry = 0;
    rows.forEach((r) => {
      const lbl = new Text({
        text: r.label.toUpperCase(),
        style: {
          fontFamily: ROOM_FONTS.mono,
          fontSize: 11.5,
          fontWeight: "700",
          fill: ROOM_COLORS.coral,
          letterSpacing: 1.2,
        },
      });
      lbl.position.set(0, ry);

      const val = new Text({
        text: r.value,
        style: {
          fontFamily: ROOM_FONTS.sans,
          fontSize: 17,
          fontWeight: "600",
          fill: ROOM_COLORS.textPrimary,
        },
      });
      val.position.set(0, ry + 20);

      c.addChild(lbl, val);
      ry += 62;
    });

    const copyBtn = new Container();
    copyBtn.position.set(0, ry + 12);
    copyBtn.eventMode = "static";
    copyBtn.cursor = "pointer";
    copyBtn.addChild(
      new Graphics().roundRect(0, 0, 210, 42, 21).fill(ROOM_COLORS.coral),
    );
    const bTxt = new Text({
      text: "Copy Email Address",
      style: {
        fontFamily: ROOM_FONTS.sans,
        fontSize: 14,
        fontWeight: "700",
        fill: 0x101526,
      },
    });
    bTxt.anchor.set(0.5);
    bTxt.position.set(105, 21);
    copyBtn.addChild(bTxt);
    copyBtn.on("pointertap", () => {
      this.copyToClipboard(
        this.contact.email || "gauravsingh02195@gmail.com",
        `Copied ${this.contact.email || "email"}`,
      );
    });
    c.addChild(copyBtn);

    if (PORTFOLIO.resume) {
      const rBtn = new Container();
      rBtn.position.set(224, ry + 12);
      rBtn.eventMode = "static";
      rBtn.cursor = "pointer";
      rBtn.addChild(
        new Graphics()
          .roundRect(0, 0, 184, 42, 21)
          .fill({ color: 0x101526, alpha: 0.92 })
          .stroke({ width: 1.5, color: ROOM_COLORS.amber, alpha: 0.85 }),
      );
      const rTxt = new Text({
        text: "View Resume  ↗",
        style: {
          fontFamily: ROOM_FONTS.sans,
          fontSize: 14,
          fontWeight: "700",
          fill: ROOM_COLORS.amber,
        },
      });
      rTxt.anchor.set(0.5);
      rTxt.position.set(92, 21);
      rBtn.addChild(rTxt);
      rBtn.on("pointertap", () => {
        window.open(PORTFOLIO.resume, "_blank", "noopener,noreferrer");
      });
      c.addChild(rBtn);
    }

    this.showInspector({
      title: "Direct Contact",
      icon: "",
      color: ROOM_COLORS.coral,
      width: 680,
      content: c,
    });
  }

  inspectCollaboration() {
    const c = new Container();
    const msg = new Text({
      text: "Always happy to chat about Unity games, interactive PixiJS experiences, Electron desktop apps, or full-stack web builds.\n\nIf you have a project idea, freelance opportunity, or full-time role in mind, reach out via email or LinkedIn.",
      style: {
        fontFamily: ROOM_FONTS.sans,
        fontSize: 15.5,
        fill: ROOM_COLORS.textSecondary,
        lineHeight: 24,
        wordWrap: true,
        wordWrapWidth: 620,
      },
    });
    c.addChild(msg);

    this.showInspector({
      title: "Let's Collaborate",
      icon: "",
      color: ROOM_COLORS.amber,
      width: 700,
      content: c,
    });
  }

  inspectSocials() {
    const c = new Container();
    let sy = 0;

    this.socials.forEach((soc) => {
      const row = new Container();
      row.position.set(0, sy);
      row.eventMode = "static";
      row.cursor = "pointer";

      const box = new Graphics()
        .roundRect(0, 0, 620, 68, 12)
        .fill({ color: 0x101526, alpha: 0.9 })
        .stroke({ width: 1.2, color: ROOM_COLORS.sage, alpha: 0.45 });

      const title = new Text({
        text: `${soc.name}  —  ${soc.handle}`,
        style: {
          fontFamily: ROOM_FONTS.sans,
          fontSize: 16,
          fontWeight: "700",
          fill: ROOM_COLORS.textPrimary,
        },
      });
      title.position.set(20, 22);

      const openTxt = new Text({
        text: "Open  ↗",
        style: {
          fontFamily: ROOM_FONTS.mono,
          fontSize: 13,
          fontWeight: "700",
          fill: ROOM_COLORS.sage,
        },
      });
      openTxt.anchor.set(1, 0.5);
      openTxt.position.set(598, 34);

      row.addChild(box, title, openTxt);
      row.on("pointertap", () => {
        if (soc.url) window.open(soc.url, "_blank", "noopener,noreferrer");
      });
      c.addChild(row);
      sy += 82;
    });

    this.showInspector({
      title: "Social Profiles",
      icon: "",
      color: ROOM_COLORS.sage,
      width: 700,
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

    this.contactCards.forEach((c) => {
      if (c?.spring && c.container && !c.container.destroyed) {
        const s = c.spring.update(dt);
        c.container.scale.set(s);
      }
    });

    // Twinkling stars
    for (let i = 0; i < this.stars.length; i++) {
      const s = this.stars[i];
      s.alpha = s.baseAlpha * (0.55 + 0.45 * Math.sin(t * 1.4 + s.phase));
    }

    // Warm breathing fairy string lights
    for (let i = 0; i < this.fairyGlows.length; i++) {
      const g = this.fairyGlows[i];
      g.alpha = 0.78 + 0.22 * Math.sin(t * 1.9 + g.phase);
    }

    // Rising coffee steam puffs
    for (let i = 0; i < this.steamPuffs.length; i++) {
      const puff = this.steamPuffs[i];
      puff.y -= puff.vy * (delta || 1);
      puff.x += puff.vx * (delta || 1);
      puff.alpha -= 0.004 * (delta || 1);

      if (puff.y < -42 || puff.alpha <= 0.01) {
        puff.x = (Math.random() - 0.5) * 6;
        puff.y = 0;
        puff.alpha = 0.28;
      }
    }

    // Auto-fade non-blocking toast pill
    if (this.toast && this.toast.visible) {
      this.toastTimer -= dt;
      if (this.toastTimer <= 0) {
        this.toast.alpha -= 0.08 * (delta || 1);
        if (this.toast.alpha <= 0.02) {
          this.toast.alpha = 0;
          this.toast.visible = false;
        }
      }
    }
  }
}
