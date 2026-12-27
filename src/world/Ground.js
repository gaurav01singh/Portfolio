import { Container, FillGradient, Graphics } from "pixi.js";
import { PoleLight } from "./PoleLight";

/**
 * Ground (Atmospheric Dusk Edition)
 * Warm twilight sidewalk curb, subtle slate-indigo road with golden lane dashes,
 * and wrought-iron amber streetlamps casting soft pools of light.
 */
export class Ground extends Container {
  constructor(groundY) {
    super();

    this.worldWidth = 6000;
    this.groundY = groundY;

    this.build();
  }

  build() {
    const g = new Graphics();

    // Raised sidewalk promenade
    g.rect(-300, this.groundY - 4, this.worldWidth + 600, 22).fill(0x23263d);

    // Subtle warm dusk catchlight along the sidewalk edge
    g.rect(-300, this.groundY - 4, this.worldWidth + 600, 2).fill({
      color: 0xf5a962,
      alpha: 0.28,
    });

    // Sidewalk slab joints
    for (let x = -280; x < this.worldWidth + 280; x += 64) {
      g.moveTo(x, this.groundY - 3)
        .lineTo(x - 6, this.groundY + 18)
        .stroke({
          width: 1,
          color: 0x131626,
          alpha: 0.65,
        });
    }

    // Curb drop shadow
    g.rect(-300, this.groundY + 18, this.worldWidth + 600, 6).fill({
      color: 0x090b16,
      alpha: 0.55,
    });

    // Main twilight avenue asphalt with soft vertical depth
    const roadGrad = new FillGradient({
      type: "linear",
      start: { x: 0, y: 0 },
      end: { x: 0, y: 1 },
    });
    roadGrad.addColorStop(0, "#171a2d");
    roadGrad.addColorStop(0.55, "#121526");
    roadGrad.addColorStop(1, "#0d101f");

    g.rect(-300, this.groundY + 24, this.worldWidth + 600, 360).fill(roadGrad);

    // Warm amber lane markings
    for (let x = -200; x < this.worldWidth + 200; x += 84) {
      g.roundRect(x, this.groundY + 62, 38, 4, 2).fill({
        color: 0xf5a962,
        alpha: 0.42,
      });
    }

    // Foreground low curb edge
    g.rect(-300, this.groundY + 106, this.worldWidth + 600, 2).fill({
      color: 0x2c304a,
      alpha: 0.55,
    });

    this.addChild(g);

    // Cozy dusk streetlamps evenly spaced along the promenade
    for (let x = 260; x < this.worldWidth; x += 480) {
      const pole = new PoleLight(265 + ((x / 480) % 2) * 18);
      pole.position.set(x, this.groundY);
      this.addChild(pole);
    }
  }
}
