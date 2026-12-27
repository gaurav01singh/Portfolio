import { Container, Graphics } from "pixi.js";

/**
 * Tree (Atmospheric Dusk Edition)
 * Muted twilight sage-teal foliage with soft warm sunset rim highlights.
 */
export class Tree extends Container {
  constructor(scale = 1) {
    super();

    this.scale.set(scale);
    this.build();
  }

  shade(hex, amount) {
    const r = (hex >> 16) & 255;
    const g = (hex >> 8) & 255;
    const b = hex & 255;

    const mix = (c) => {
      const target = amount < 0 ? 0 : 255;
      return Math.round(c + (target - c) * Math.abs(amount));
    };

    return (mix(r) << 16) | (mix(g) << 8) | mix(b);
  }

  build() {
    const trunkColor = 0x3b2d38;
    const trunkShadow = this.shade(trunkColor, -0.32);

    const trunk = new Graphics();
    trunk.roundRect(-7, -82, 14, 82, 5).fill(trunkColor);
    trunk.rect(1, -82, 6, 82).fill(trunkShadow);

    // Subtle roots
    trunk
      .moveTo(-7, 0)
      .lineTo(-16, 4)
      .lineTo(-4, 2)
      .closePath()
      .fill(trunkColor);
    trunk.moveTo(7, 0).lineTo(16, 4).lineTo(4, 2).closePath().fill(trunkShadow);

    this.addChild(trunk);

    // Soft twilight foliage clusters
    const leaves = new Graphics();
    const colors = [0x223e4a, 0x294c52, 0x305858, 0x3d6760];

    const blobs = [
      { x: 0, y: -122, r: 32 },
      { x: -24, y: -105, r: 28 },
      { x: 24, y: -105, r: 28 },
      { x: -14, y: -84, r: 25 },
      { x: 14, y: -84, r: 25 },
      { x: 0, y: -96, r: 36 },
      { x: -38, y: -92, r: 18 },
      { x: 38, y: -92, r: 18 },
    ];

    blobs.forEach((blob) => {
      const color = colors[Math.floor(Math.random() * colors.length)];
      leaves.circle(blob.x, blob.y, blob.r).fill(color);

      // Soft lower shadow crescent
      leaves
        .circle(blob.x + blob.r * 0.24, blob.y + blob.r * 0.22, blob.r * 0.65)
        .fill({
          color: this.shade(color, -0.35),
          alpha: 0.42,
        });

      // Subtle warm sunset catchlight on top-left crown
      leaves
        .circle(blob.x - blob.r * 0.25, blob.y - blob.r * 0.3, blob.r * 0.36)
        .fill({
          color: 0xf5a962,
          alpha: 0.1,
        });
    });

    this.addChild(leaves);

    // Subtle twilight grass tufts
    const grass = new Graphics();
    for (let i = -18; i <= 18; i += 6) {
      grass
        .moveTo(i, 0)
        .lineTo(i + 2, -6)
        .lineTo(i + 4, 0)
        .stroke({
          width: 1.8,
          color: 0x3b665c,
          alpha: 0.75,
        });
    }
    this.addChild(grass);
  }
}
