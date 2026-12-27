import { Container, FillGradient, Graphics, Text, Rectangle } from "pixi.js";
import { Spring } from "../utils/Juice";

export const ROOM_COLORS = {
  bgDeep: 0x101526,
  bgTinted: 0x13192d,
  surface: 0x171e33,
  surfaceHover: 0x1e2742,
  amber: 0xf5a962,
  coral: 0xe87d72,
  sage: 0x6cc4a1,
  lavender: 0xb497ff,
  textPrimary: 0xf4ede4,
  textSecondary: 0xcdc2d8,
  textMuted: 0xa99fc4,
};

export const ROOM_FONTS = {
  serif: "Fraunces, Outfit, Georgia, serif",
  sans: "Plus Jakarta Sans, system-ui, -apple-system, sans-serif",
  mono: "JetBrains Mono, Outfit, monospace",
};

export class Room extends Container {
  constructor(app, options = {}) {
    super();

    this.app = app;
    this.options = options;
    this.onClose = null;

    this.screenWidth = this.app.screen.width;
    this.screenHeight = this.app.screen.height;

    this.accentColor = options.accentColor ?? 0x3ecf8e;
    this.roomTitle = options.title ?? "Room";
    this.roomType = options.type ?? "Studio";
    this.icon = options.icon ?? "";

    // Room boundaries
    this.roomWidth = this.screenWidth;
    this.roomHeight = this.screenHeight;
    this.floorY = this.roomHeight * 0.76;

    // Spring physics for room entrance & inspection popups
    this.roomScaleSpring = new Spring(0.85, 180, 14);
    this.roomScaleSpring.target = 1.0;
    this.roomAlphaSpring = new Spring(0, 140, 16);
    this.roomAlphaSpring.target = 1.0;

    this.isClosing = false;
    this.props = [];
    this.activeInspector = null;

    this.buildBase();
    this.buildRoom();
  }

  buildBase() {
    this.eventMode = "static";

    // 1. Warm Twilight Backdrop
    this.backdrop = new Graphics()
      .rect(0, 0, this.screenWidth, this.screenHeight)
      .fill(0x101526);
    this.addChild(this.backdrop);

    // 2. Main Room Stage Container
    this.roomStage = new Container();
    this.roomStage.position.set(this.screenWidth / 2, this.screenHeight / 2);
    this.roomStage.pivot.set(this.roomWidth / 2, this.roomHeight / 2);
    this.roomStage.scale.set(this.roomScaleSpring.value);
    this.roomStage.alpha = this.roomAlphaSpring.value;
    this.addChild(this.roomStage);

    // Room Layers for Depth & Parallax
    this.backgroundLayer = new Container();
    this.ambientLightLayer = new Container();
    this.furnitureLayer = new Container();
    this.characterLayer = new Container();
    this.foregroundLayer = new Container();
    this.uiLayer = new Container();

    this.roomStage.addChild(
      this.backgroundLayer,
      this.ambientLightLayer,
      this.furnitureLayer,
      this.characterLayer,
      this.foregroundLayer,
      this.uiLayer,
    );

    // 3. Top Room Header Banner
    this.createRoomHUD();

    // 4. Exit Door / Close Button
    this.createExitControls();
  }

  createRoomHUD() {
    this.hudContainer = new Container();
    this.hudContainer.position.set(36, 76);

    const titleTxt = new Text({
      text: this.roomTitle.toUpperCase(),
      style: {
        fontFamily: "Fraunces, Outfit, Georgia, serif",
        fontSize: 18,
        fontWeight: "700",
        fill: 0xf4ede4,
        letterSpacing: 1,
      },
    });
    titleTxt.position.set(22, 10);

    const hintTxt = new Text({
      text: "Select any card or object for details",
      style: {
        fontFamily: "Plus Jakarta Sans, system-ui, sans-serif",
        fontSize: 12.5,
        fontWeight: "500",
        fill: 0xf5a962,
      },
    });
    hintTxt.position.set(22, 36);

    const hudW = Math.min(
      560,
      Math.max(320, Math.max(titleTxt.width, hintTxt.width) + 46),
    );
    const hudBg = new Graphics()
      .roundRect(0, 0, hudW, 62, 16)
      .fill({ color: 0x101526, alpha: 0.92 })
      .stroke({ width: 1.5, color: 0xf5a962, alpha: 0.45 });

    this.hudContainer.addChild(hudBg, titleTxt, hintTxt);
    this.uiLayer.addChild(this.hudContainer);
  }

  createExitControls() {
    this.exitBtn = new Container();
    this.exitBtn.position.set(this.roomWidth - 190, 82);
    this.exitBtn.eventMode = "static";
    this.exitBtn.cursor = "pointer";
    this.exitBtn.hitArea = new Rectangle(0, 0, 154, 48);

    this.exitSpring = new Spring(1.0, 240, 14);

    const exitBg = new Graphics()
      .roundRect(0, 0, 154, 48, 24)
      .fill({ color: 0x171e33, alpha: 0.92 })
      .stroke({ width: 1.6, color: 0xe87d72, alpha: 0.8 });

    const exitTxt = new Text({
      text: "Exit  ·  Esc",
      style: {
        fontFamily: "Plus Jakarta Sans, system-ui, sans-serif",
        fontSize: 13.5,
        fontWeight: "700",
        fill: 0xf4ede4,
        letterSpacing: 0.4,
      },
    });
    exitTxt.anchor.set(0.5);
    exitTxt.position.set(77, 24);

    this.exitBtn.addChild(exitBg, exitTxt);

    this.exitBtn.on("pointerover", () => {
      this.exitSpring.target = 1.06;
      exitBg
        .clear()
        .roundRect(0, 0, 154, 48, 24)
        .fill(0xe87d72)
        .stroke({ width: 1.6, color: 0xf4ede4 });
      exitTxt.style.fill = 0x16131f;
    });

    this.exitBtn.on("pointerout", () => {
      this.exitSpring.target = 1.0;
      exitBg
        .clear()
        .roundRect(0, 0, 154, 48, 24)
        .fill({ color: 0x171e33, alpha: 0.92 })
        .stroke({ width: 1.6, color: 0xe87d72, alpha: 0.8 });
      exitTxt.style.fill = 0xf4ede4;
    });

    this.exitBtn.on("pointerdown", () => {
      this.exitSpring.set(0.88);
    });

    const triggerExit = (e) => {
      if (e?.stopPropagation) e.stopPropagation();
      this.close();
    };

    this.exitBtn.on("pointertap", triggerExit);
    this.exitBtn.on("click", triggerExit);

    this.uiLayer.addChild(this.exitBtn);
  }

  buildRoom() {}

  // Shared helper: smooth native FillGradient rectangle (no banding)
  createSmoothGradientRect(x, y, w, h, colorStops) {
    const grad = new FillGradient({
      type: "linear",
      start: { x: 0, y: 0 },
      end: { x: 0, y: 1 },
    });
    colorStops.forEach(([offset, color]) => {
      grad.addColorStop(offset, color);
    });
    return new Graphics().rect(x, y, w, h).fill(grad);
  }

  // Shared helper: soft layered glow orb
  createGlowOrb(x, y, radius, color = ROOM_COLORS.amber, alpha = 0.2) {
    const g = new Graphics();
    g.circle(x, y, radius).fill({ color, alpha: alpha * 0.28 });
    g.circle(x, y, radius * 0.65).fill({ color, alpha: alpha * 0.55 });
    g.circle(x, y, radius * 0.34).fill({ color, alpha });
    return g;
  }

  // Shared helper: elevated dusk glass card frame
  createDuskCard(w, h, accent = ROOM_COLORS.amber, radius = 16) {
    const c = new Container();
    const shadow = new Graphics()
      .roundRect(-w / 2 + 6, -h / 2 + 10, w, h, radius)
      .fill({ color: 0x060812, alpha: 0.52 });
    const body = new Graphics()
      .roundRect(-w / 2, -h / 2, w, h, radius)
      .fill({ color: ROOM_COLORS.surface, alpha: 0.94 })
      .stroke({ width: 1.5, color: accent, alpha: 0.52 });
    const topBar = new Graphics()
      .roundRect(-w / 2 + 24, -h / 2, Math.max(24, w - 48), 3, 2)
      .fill({ color: accent, alpha: 0.9 });
    c.addChild(shadow, body, topBar);
    return c;
  }

  // Helper: Register an interactive prop / furniture with hover indicator & inspector
  addInteractiveProp(options) {
    const propCont = new Container();
    propCont.position.set(options.x, options.y);
    propCont.eventMode = "static";
    propCont.cursor = "pointer";

    const gfxHolder = new Container();
    propCont.addChild(gfxHolder);

    if (options.graphics) {
      gfxHolder.addChild(options.graphics);
    }

    const badge = new Container();
    const badgeY = options.badgeY ?? -32;
    badge.position.set(options.badgeX ?? 0, badgeY);

    const bTxt = new Text({
      text: options.label ?? "INSPECT",
      style: {
        fontFamily: "JetBrains Mono, Outfit, sans-serif",
        fontSize: 12.5,
        fontWeight: "700",
        fill: 0xf4ede4,
        letterSpacing: 1,
      },
    });
    bTxt.anchor.set(0.5);

    const badgeW = Math.max(132, bTxt.width + 34);
    const badgeH = 34;

    const badgeBg = new Graphics()
      .roundRect(-badgeW / 2, -badgeH / 2, badgeW, badgeH, 17)
      .fill({ color: 0x101526, alpha: 0.92 })
      .stroke({ width: 1.6, color: options.color ?? 0xf5a962, alpha: 0.85 });

    badge.addChild(badgeBg, bTxt);
    propCont.addChild(badge);

    const propSpring = new Spring(1.0, 240, 14);

    propCont.on("pointerover", () => {
      propSpring.target = 1.08;
      badge.scale.set(1.12);
    });

    propCont.on("pointerout", () => {
      propSpring.target = 1.0;
      badge.scale.set(1.0);
    });

    propCont.on("pointerdown", () => {
      propSpring.set(0.92);
    });

    propCont.on("pointertap", (e) => {
      e.stopPropagation();
      if (typeof options.onInspect === "function") {
        options.onInspect();
      }
    });

    this.furnitureLayer.addChild(propCont);
    this.props.push({ container: propCont, spring: propSpring, badge, badgeY });

    return propCont;
  }

  // Show a floating inspector card — with dim scrim for figure-ground clarity
  showInspector(options) {
    if (this.activeInspector) {
      this.closeInspector();
    }

    // Dim scrim behind inspector so text stays crystal clear (click outside to close)
    this.inspectorScrim = new Graphics()
      .rect(0, 0, this.roomWidth, this.roomHeight)
      .fill({ color: 0x060914, alpha: 0.68 });
    this.inspectorScrim.eventMode = "static";
    this.inspectorScrim.cursor = "pointer";
    this.inspectorScrim.on("pointertap", () => {
      this.closeInspector();
    });
    this.uiLayer.addChild(this.inspectorScrim);

    const insp = new Container();
    const inspW = Math.min(this.roomWidth - 60, options.width ?? 780);

    // Measure custom content height dynamically to ensure NO text ever overflows
    const content = new Container();
    content.position.set(28, 76);
    if (options.content) {
      content.addChild(options.content);
    }

    // Dynamic height calculation — ALWAYS encloses the full content height with generous padding
    const calculatedH = options.content ? content.height + 110 : 300;
    const inspH = Math.max(340, options.height ?? calculatedH);

    let posX = options.x ?? (this.roomWidth - inspW) / 2;
    let posY = options.y ?? 60;

    // If card fits vertically, center it nicely; otherwise anchor near top
    if (inspH <= this.roomHeight - 60) {
      posY = Math.max(30, (this.roomHeight - inspH) / 2);
    } else {
      posY = 30;
    }

    posX = Math.max(16, Math.min(posX, this.roomWidth - inspW - 16));

    insp.position.set(posX, posY);
    insp.eventMode = "static";

    const inspSpring = new Spring(0.75, 220, 14);
    inspSpring.target = 1.0;

    // Shadow
    const shadow = new Graphics()
      .roundRect(10, 14, inspW, inspH, 20)
      .fill({ color: 0x070914, alpha: 0.72 });

    // Body
    const bg = new Graphics()
      .roundRect(0, 0, inspW, inspH, 20)
      .fill(0x171e33)
      .stroke({ width: 1.6, color: 0xf5a962, alpha: 0.48 });

    // Top warm accent stripe
    const stripe = new Graphics()
      .roundRect(24, 0, inspW - 48, 3, 2)
      .fill(options.color ?? 0xf5a962);

    insp.addChild(shadow, bg, stripe);

    // Header Icon & Title
    const hasIcon = Boolean(options.icon && options.icon.trim() !== "");
    if (hasIcon) {
      const iconTxt = new Text({
        text: options.icon,
        style: { fontSize: 26 },
      });
      iconTxt.position.set(24, 20);
      insp.addChild(iconTxt);
    }

    const titleTxt = new Text({
      text: options.title ?? "Inspection Dossier",
      style: {
        fontFamily: "Fraunces, Outfit, Georgia, serif",
        fontSize: 22,
        fontWeight: "600",
        fill: 0xf4ede4,
      },
    });
    titleTxt.position.set(hasIcon ? 64 : 26, 20);
    insp.addChild(titleTxt);

    // Close '✕' button (comfortable 44x44 touch target)
    const closeBtn = new Container();
    closeBtn.position.set(inspW - 36, 32);
    closeBtn.eventMode = "static";
    closeBtn.cursor = "pointer";
    closeBtn.hitArea = new Rectangle(-22, -22, 44, 44);

    const cBg = new Graphics()
      .circle(0, 0, 20)
      .fill({ color: 0xf4ede4, alpha: 0.08 })
      .stroke({ width: 1.4, color: 0xf4ede4, alpha: 0.24 });

    const cTxt = new Text({
      text: "✕",
      style: { fontSize: 15, fontWeight: "bold", fill: 0xf4ede4 },
    });
    cTxt.anchor.set(0.5);

    closeBtn.addChild(cBg, cTxt);
    closeBtn.on("pointerover", () => {
      cBg
        .clear()
        .circle(0, 0, 20)
        .fill(0xe87d72)
        .stroke({ width: 1.4, color: 0xf4ede4 });
      cTxt.style.fill = 0x101526;
    });
    closeBtn.on("pointerout", () => {
      cBg
        .clear()
        .circle(0, 0, 20)
        .fill({ color: 0xf4ede4, alpha: 0.08 })
        .stroke({ width: 1.4, color: 0xf4ede4, alpha: 0.24 });
      cTxt.style.fill = 0xf4ede4;
    });
    closeBtn.on("pointertap", () => {
      this.closeInspector();
    });

    insp.addChild(closeBtn);

    // Separator line
    const sep = new Graphics()
      .moveTo(24, 56)
      .lineTo(inspW - 24, 56)
      .stroke({ width: 1, color: 0xf4ede4, alpha: 0.12 });
    insp.addChild(sep);

    insp.addChild(content);

    this.uiLayer.addChild(insp);
    this.activeInspector = insp;
    this.activeInspectorSpring = inspSpring;
  }

  closeInspector() {
    if (this.inspectorScrim) {
      this.uiLayer.removeChild(this.inspectorScrim);
      this.inspectorScrim.destroy();
      this.inspectorScrim = null;
    }
    if (this.activeInspector) {
      this.uiLayer.removeChild(this.activeInspector);
      this.activeInspector = null;
      this.activeInspectorSpring = null;
    }
  }

  close() {
    this.requestClose();
  }

  requestClose() {
    if (this.isClosing) return;
    if (typeof this.onClose === "function") {
      this.onClose();
    }
  }

  enter() {
    this.roomScaleSpring.set(0.85);
    this.roomScaleSpring.target = 1.0;
    this.roomAlphaSpring.set(0);
    this.roomAlphaSpring.target = 1.0;
    this.isClosing = false;
  }

  exit(onComplete) {
    this.isClosing = true;
    this.roomScaleSpring.target = 0.85;
    this.roomAlphaSpring.target = 0;
    this.exitCallback = onComplete;
  }

  update(delta) {
    if (this.destroyed) return;
    const dt = (delta || 1) * 0.016;

    const currentScale = this.roomScaleSpring.update(dt);
    const currentAlpha = this.roomAlphaSpring.update(dt);

    this.roomStage.scale.set(Math.max(0.1, currentScale));
    this.roomStage.alpha = Math.max(0, Math.min(1, currentAlpha));

    if (
      this.exitSpring &&
      this.exitBtn &&
      !this.exitBtn.destroyed &&
      this.exitBtn.scale
    ) {
      const es = this.exitSpring.update(dt);
      this.exitBtn.scale.set(es);
    }

    if (
      this.activeInspectorSpring &&
      this.activeInspector &&
      !this.activeInspector.destroyed &&
      this.activeInspector.scale
    ) {
      const is = this.activeInspectorSpring.update(dt);
      this.activeInspector.scale.set(is);
    }

    const t = performance.now() * 0.003;
    if (this.props) {
      this.props.forEach((p, idx) => {
        if (
          p.spring &&
          p.container &&
          !p.container.destroyed &&
          p.container.scale
        ) {
          const s = p.spring.update(dt);
          p.container.scale.set(s);
          if (p.badge) {
            p.badge.y = p.badgeY + Math.sin(t + idx) * 3;
          }
        }
      });
    }

    if (this.isClosing && currentAlpha <= 0.08) {
      if (this.exitCallback) {
        const cb = this.exitCallback;
        this.exitCallback = null;
        cb();
      }
      return;
    }
  }
}
