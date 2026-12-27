import { Container, Graphics } from "pixi.js";

/**
 * PoleLight (Atmospheric Dusk Edition)
 * Sleek wrought-iron streetlamp with layered warm amber halo and ground pool.
 */
export class PoleLight extends Container {
  constructor(height = 280) {
    super();

    this.poleHeight = height;
    this.build();
  }

  build() {
    const iron = 0x252438;
    const ironLight = 0x3b3854;
    const lampX = 28;
    const lampY = -this.poleHeight + 30;

    // Warm ground pool glow
    const glowGround = new Graphics();
    glowGround.ellipse(lampX, 8, 92, 18).fill({
      color: 0xf5a962,
      alpha: 0.14,
    });
    glowGround.ellipse(lampX, 8, 52, 10).fill({
      color: 0xfbe3b5,
      alpha: 0.24,
    });
    this.addChild(glowGround);

    // Soft downward light cone
    const cone = new Graphics();
    cone
      .moveTo(lampX - 10, lampY + 4)
      .lineTo(lampX + 10, lampY + 4)
      .lineTo(lampX + 76, 10)
      .lineTo(lampX - 56, 10)
      .closePath()
      .fill({ color: 0xf5a962, alpha: 0.055 });
    this.addChild(cone);

    // Multi-layered amber lantern halo
    const glow = new Graphics();
    glow.circle(lampX, lampY, 68).fill({ color: 0xf5a962, alpha: 0.09 });
    glow.circle(lampX, lampY, 42).fill({ color: 0xfbe3b5, alpha: 0.18 });
    glow.circle(lampX, lampY, 20).fill({ color: 0xffe8c2, alpha: 0.36 });
    this.addChild(glow);

    // Wrought-iron post & curved arm
    const pole = new Graphics();

    // Base shadow
    pole.ellipse(0, 2, 16, 4).fill({ color: 0x090b16, alpha: 0.45 });

    // Flared base
    pole.roundRect(-10, -14, 20, 14, 5).fill(iron);
    pole.roundRect(-7, -26, 14, 14, 4).fill(iron);

    // Main slim shaft
    pole
      .roundRect(-3.5, -this.poleHeight, 7, this.poleHeight - 10, 3.5)
      .fill(iron);

    // Subtle rim highlight catching sky
    pole
      .rect(-2, -this.poleHeight + 4, 1.5, this.poleHeight - 24)
      .fill({ color: ironLight, alpha: 0.65 });

    // Curved gooseneck arm
    pole
      .moveTo(0, -this.poleHeight + 16)
      .bezierCurveTo(
        10,
        -this.poleHeight + 4,
        24,
        -this.poleHeight + 10,
        lampX,
        lampY - 6,
      )
      .stroke({ width: 5, color: iron, cap: "round" });

    // Lantern cap
    pole
      .moveTo(lampX - 12, lampY - 2)
      .lineTo(lampX, lampY - 12)
      .lineTo(lampX + 12, lampY - 2)
      .closePath()
      .fill(iron);

    // Warm glass lantern bulb
    pole.roundRect(lampX - 7, lampY - 2, 14, 10, 4).fill(0xffe4b3);
    pole.circle(lampX, lampY + 3, 4).fill(0xfff7e6);

    // Tiny rim base on lantern
    pole.roundRect(lampX - 9, lampY + 7, 18, 3, 1.5).fill(iron);

    this.addChild(pole);
  }
}
