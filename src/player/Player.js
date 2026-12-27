import { Container, Graphics, Text } from "pixi.js";

/**
 * Player (Stylized Indie Dusk Character)
 * Well-proportioned silhouette with a deep slate-indigo bomber jacket, warm
 * amber trim, flowing animated scarf, backpack, natural blinking eyes,
 * smooth walk/jump cycles, and grounded shadow scaling.
 */
export class Player extends Container {
  constructor() {
    super();

    this.speed = 5.2;
    this.velocityX = 0;
    this.velocityY = 0;
    this.gravity = 0.78;
    this.jumpForce = -15.5;
    this.isGrounded = true;

    this.keys = {};
    this.isWorldActive = true;
    this.showNameTag = true;
    this.canControl = true;
    this.facing = 1;
    this.blinkTimer = 2.4;
    this.scarfPhase = 0;

    window.addEventListener("keydown", (e) => {
      if (!this.isWorldActive) return;
      this.keys[e.code] = true;
    });

    window.addEventListener("keyup", (e) => {
      if (!this.isWorldActive) return;
      this.keys[e.code] = false;
    });

    this.build();
  }

  build() {
    // Grounded soft shadow (scales with jump height)
    this.shadow = new Graphics();
    this.shadow.ellipse(0, 4, 24, 7).fill({ color: 0x060812, alpha: 0.48 });
    this.shadow.ellipse(0, 4, 15, 4).fill({ color: 0xf5a962, alpha: 0.1 });
    this.addChild(this.shadow);

    // Character visual rig so squash/stretch pivots cleanly at feet
    this.rig = new Container();
    this.addChild(this.rig);

    // Flowing dusk scarf tail (rendered behind torso)
    this.scarfTail = new Graphics();
    this.scarfTail.position.set(-6, -86);
    this.rig.addChild(this.scarfTail);

    // Sleek compact backpack
    const backpack = new Graphics();
    backpack.roundRect(-24, -84, 14, 34, 6).fill(0x3a2d3d);
    backpack.roundRect(-22, -80, 10, 10, 3).fill(0xf5a962);
    backpack.rect(-22, -62, 10, 2).fill({ color: 0xf4ede4, alpha: 0.2 });
    this.rig.addChild(backpack);

    // Back leg
    this.leftLeg = this.createLeg(0x191d30, 0x262c44, -6);
    // Front leg
    this.rightLeg = this.createLeg(0x212740, 0x2e3552, 6);
    this.rig.addChild(this.leftLeg, this.rightLeg);

    // Back arm
    this.leftArm = this.createArm(0x1d233a, -12);
    this.rig.addChild(this.leftArm);

    // Torso — tailored twilight bomber jacket with warm amber trim
    const torso = new Graphics();
    torso.roundRect(-14, -88, 28, 46, 10).fill(0x283152);
    // Subtle dark shaded side
    torso.roundRect(2, -88, 12, 46, 8).fill({ color: 0x181d33, alpha: 0.5 });
    // Warm sunset rim highlight on leading edge
    torso.rect(-13, -84, 2.5, 36).fill({ color: 0xf5a962, alpha: 0.36 });
    // Soft cream inner tee & amber zip line
    torso.roundRect(-4, -86, 8, 42, 3).fill(0xe8dfd3);
    torso.rect(-0.8, -86, 1.6, 42).fill({ color: 0x101526, alpha: 0.28 });
    // Ribbed waist hem
    torso.roundRect(-14, -47, 28, 6, 3).fill(0x181d33);
    // Wrapped dusk scarf collar
    torso.roundRect(-16, -92, 32, 11, 5).fill(0xe87d72);
    torso.roundRect(-15, -91, 30, 3, 2).fill({ color: 0xfbe3b5, alpha: 0.35 });
    this.rig.addChild(torso);

    // Front arm
    this.rightArm = this.createArm(0x2b3456, 12);
    this.rig.addChild(this.rightArm);

    // Head — soft indie proportions (not a harsh square box)
    const head = new Container();
    head.position.set(0, -110);

    const headG = new Graphics();
    // Neck
    headG.roundRect(-5, 14, 10, 9, 4).fill(0xd9ab87);
    // Soft rounded face silhouette
    headG.ellipse(0, 2, 15, 16.5).fill(0xf0c7a3);
    // Gentle dusk shading on back cheek
    headG.ellipse(6, 3, 8, 14).fill({ color: 0xd9a37d, alpha: 0.38 });
    // Small subtle ear
    headG.circle(-14, 3, 3.6).fill(0xe6b690);
    // Soft blush
    headG.ellipse(7, 6, 3.4, 2).fill({ color: 0xe87d72, alpha: 0.28 });
    head.addChild(headG);

    // Sleek minimal eyes (blink smoothly)
    this.eyes = new Graphics();
    this.drawEyes(false);
    head.addChild(this.eyes);

    // Stylish swept hair silhouette
    const hair = new Graphics();
    hair.ellipse(0, -8, 17, 11).fill(0x241d2e);
    hair.roundRect(-17, -11, 14, 16, 6).fill(0x241d2e);
    // Swept front fringe
    hair
      .moveTo(-14, -14)
      .quadraticCurveTo(2, -22, 16, -9)
      .quadraticCurveTo(8, -4, -4, -10)
      .closePath()
      .fill(0x2d243b);
    // Subtle sunset rim light along top of hair
    hair
      .moveTo(-12, -14)
      .quadraticCurveTo(1, -20, 12, -12)
      .stroke({ width: 2, color: 0xf5a962, alpha: 0.32 });
    head.addChild(hair);

    this.rig.addChild(head);

    // Sleek minimal dusk name pill
    this.nameTag = new Container();
    const tagW = 118;
    const tagH = 30;

    const tagBg = new Graphics()
      .roundRect(-tagW / 2, -172, tagW, tagH, 15)
      .fill({ color: 0x101526, alpha: 0.88 })
      .stroke({ width: 1.4, color: 0xf5a962, alpha: 0.72 });

    const status = new Graphics()
      .circle(-tagW / 2 + 15, -157, 3.8)
      .fill(0x6cc4a1);

    const tagText = new Text({
      text: "GAURAV",
      style: {
        fontFamily: "JetBrains Mono, Outfit, sans-serif",
        fontSize: 11.5,
        fontWeight: "700",
        letterSpacing: 1.8,
        fill: 0xf4ede4,
      },
    });
    tagText.anchor.set(0.5);
    tagText.position.set(8, -157);

    const pointer = new Graphics()
      .moveTo(0, -135)
      .lineTo(-5, -142)
      .lineTo(5, -142)
      .closePath()
      .fill(0xf5a962);

    this.nameTag.addChild(tagBg, status, tagText, pointer);
    this.addChild(this.nameTag);
  }

  createLeg(pantColor, shoeColor, x) {
    const leg = new Container();
    leg.position.set(x, -43);

    const g = new Graphics();
    // Tapered trousers
    g.roundRect(-5, 0, 10, 36, 5).fill(pantColor);
    // Modern low-top sneaker
    g.roundRect(-6, 33, 16, 10, 4).fill(shoeColor);
    // Clean off-white sneaker sole
    g.roundRect(-6, 40, 16, 3, 1.5).fill(0xf4ede4);
    // Amber heel accent
    g.roundRect(-6, 35, 4, 4, 1.5).fill(0xf5a962);

    leg.addChild(g);
    return leg;
  }

  createArm(sleeveColor, x) {
    const arm = new Container();
    arm.position.set(x, -82);

    const g = new Graphics();
    // Bomber sleeve
    g.roundRect(-4.5, 0, 9, 30, 4.5).fill(sleeveColor);
    // Warm amber cuff band
    g.roundRect(-4.5, 25, 9, 4, 2).fill(0xf5a962);
    // Hand
    g.circle(0, 33, 4.8).fill(0xf0c7a3);

    arm.addChild(g);
    return arm;
  }

  drawEyes(isBlinking) {
    this.eyes.clear();
    if (isBlinking) {
      this.eyes
        .moveTo(1, 0)
        .lineTo(5, 0)
        .stroke({ width: 1.8, color: 0x241d2e, cap: "round" });
      this.eyes
        .moveTo(9, 0)
        .lineTo(12.5, 0)
        .stroke({ width: 1.8, color: 0x241d2e, cap: "round" });
    } else {
      this.eyes.ellipse(3, 0, 1.9, 2.7).fill(0x241d2e);
      this.eyes.ellipse(10.5, 0, 1.8, 2.6).fill(0x241d2e);
      this.eyes.circle(3.6, -1.0, 0.7).fill(0xffffff);
      this.eyes.circle(11.1, -1.0, 0.7).fill(0xffffff);
    }
  }

  updateScarf(dt, speedFactor) {
    this.scarfPhase += dt * (0.09 + speedFactor * 0.14);
    const wave1 = Math.sin(this.scarfPhase) * (3 + speedFactor * 5);
    const wave2 = Math.cos(this.scarfPhase * 1.15) * (4 + speedFactor * 7);
    const trail = 18 + speedFactor * 22;

    this.scarfTail.clear();
    this.scarfTail
      .moveTo(0, 0)
      .bezierCurveTo(
        -trail * 0.45,
        wave1,
        -trail * 0.85,
        6 + wave2,
        -trail,
        14 + wave2,
      )
      .stroke({ width: 8, color: 0xe87d72, cap: "round" });

    // Subtle warm golden scarf tip accent
    this.scarfTail
      .circle(-trail, 14 + wave2, 3.2)
      .fill({ color: 0xf5a962, alpha: 0.9 });
  }

  waveHand(deltaTime) {
    if (this.destroyed) return;
    this.waveTime ??= 0;
    this.waveTime += (deltaTime || 1) * 0.14;
    if (this.rightArm) {
      this.rightArm.rotation = -Math.PI / 1.45 + Math.sin(this.waveTime) * 0.42;
    }
    this.updateScarf(deltaTime || 1, 0.15);
  }

  update(delta, groundY, worldWidth) {
    const dt = delta || 1;
    const t = performance.now() * 0.001;

    // Blinking animation
    this.blinkTimer -= dt * 0.0166;
    if (this.blinkTimer <= 0 && this.blinkTimer > -0.14) {
      this.drawEyes(true);
    } else if (this.blinkTimer <= -0.14) {
      this.drawEyes(false);
      this.blinkTimer = 2.6 + Math.random() * 2.8;
    }

    if (!this.canControl) {
      this.velocityX = 0;
      this.leftLeg.rotation *= 0.82;
      this.rightLeg.rotation *= 0.82;
      this.leftArm.rotation *= 0.82;
      this.rightArm.rotation *= 0.82;
      this.rig.y = Math.sin(t * 2.2) * 1.4;
      this.updateScarf(dt, 0.1);
      return;
    }

    // Horizontal Movement
    if (this.keys["ArrowLeft"] || this.keys["KeyA"]) {
      this.velocityX = -this.speed;
      this.facing = -1;
    } else if (this.keys["ArrowRight"] || this.keys["KeyD"]) {
      this.velocityX = this.speed;
      this.facing = 1;
    } else {
      this.velocityX = 0;
    }

    this.x += this.velocityX * dt;

    // Jump
    if (
      (this.keys["ArrowUp"] || this.keys["KeyW"] || this.keys["Space"]) &&
      this.isGrounded
    ) {
      this.velocityY = this.jumpForce;
      this.isGrounded = false;
      this.rig.scale.set(this.facing * 0.88, 1.12);
    }

    // Gravity
    const wasGrounded = this.isGrounded;
    this.velocityY += this.gravity * dt;
    this.y += this.velocityY * dt;

    const PLAYER_HALF_WIDTH = 18;
    if (this.x < PLAYER_HALF_WIDTH) this.x = PLAYER_HALF_WIDTH;
    if (this.x > worldWidth - PLAYER_HALF_WIDTH) {
      this.x = worldWidth - PLAYER_HALF_WIDTH;
    }

    if (this.y >= groundY) {
      this.y = groundY;
      if (!wasGrounded && this.velocityY > 5) {
        this.rig.scale.set(this.facing * 1.12, 0.9);
      }
      this.velocityY = 0;
      this.isGrounded = true;
    }

    // Smoothly return squash/stretch to neutral
    this.rig.scale.x += (this.facing - this.rig.scale.x) * 0.22 * dt;
    this.rig.scale.y += (1.0 - this.rig.scale.y) * 0.18 * dt;

    // Ground shadow scales based on height above promenade
    const heightAbove = Math.max(0, groundY - this.y);
    const shadowScale = Math.max(0.45, 1 - heightAbove / 260);
    this.shadow.scale.set(shadowScale, shadowScale);
    this.shadow.y = heightAbove;

    const isMoving = this.velocityX !== 0;
    const speedFactor = Math.abs(this.velocityX) / this.speed;

    if (isMoving && this.isGrounded) {
      const walkT = t * 10.5;
      this.leftLeg.rotation = Math.sin(walkT) * 0.48;
      this.rightLeg.rotation = -Math.sin(walkT) * 0.48;
      this.leftArm.rotation = -Math.sin(walkT) * 0.36;
      this.rightArm.rotation = Math.sin(walkT) * 0.36;
      this.rig.y = -Math.abs(Math.sin(walkT)) * 4;
      this.rig.rotation = this.facing * 0.045;
    } else if (!this.isGrounded) {
      this.leftLeg.rotation = 0.25;
      this.rightLeg.rotation = -0.35;
      this.leftArm.rotation = -0.4;
      this.rightArm.rotation = 0.3;
      this.rig.y = 0;
      this.rig.rotation = this.facing * 0.03;
    } else {
      // Gentle breathing idle
      this.leftLeg.rotation *= 0.8;
      this.rightLeg.rotation *= 0.8;
      this.leftArm.rotation *= 0.8;
      this.rightArm.rotation *= 0.8;
      this.rig.y = Math.sin(t * 2.4) * 1.5;
      this.rig.rotation *= 0.8;
    }

    this.updateScarf(dt, isMoving ? speedFactor : 0.15);

    if (isMoving) {
      this.showNameTag = false;
    }
    const targetAlpha = this.showNameTag ? 1 : 0;
    this.nameTag.alpha += (targetAlpha - this.nameTag.alpha) * 0.1;
    this.nameTag.y = Math.sin(t * 2.6) * 3;
  }
}
