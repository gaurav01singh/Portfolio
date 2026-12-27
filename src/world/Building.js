import { Container, Graphics } from "pixi.js";

/**
 * Building (Atmospheric Dusk Edition)
 * Harmonized mid-ground silhouettes with soft warm amber windows and subtle
 * atmospheric shading (no thick black comic borders).
 */
export class Building extends Container {
  constructor() {
    super();

    this.create();
  }

  create() {
    const g = new Graphics();

    const width = 76 + Math.random() * 88;
    const height = 165 + Math.random() * 235;

    const palette = [0x1f2038, 0x25203e, 0x1e253b, 0x2b2442];
    const color = palette[Math.floor(Math.random() * palette.length)];
    const shadow = this.shade(color, -0.26);
    const rim = this.shade(color, 0.14);

    // Main silhouette
    g.roundRect(-width / 2, -height, width, height, 6).fill(color);

    // Soft side shadow plane
    g.rect(width * 0.18, -height, width * 0.32, height).fill({
      color: shadow,
      alpha: 0.72,
    });

    // Subtle twilight roof edge highlight
    g.rect(-width / 2 + 2, -height + 1, width - 4, 3).fill({
      color: 0xf5a962,
      alpha: 0.12,
    });

    // Roof variations
    const roof = Math.floor(Math.random() * 4);
    switch (roof) {
      case 0:
        g.roundRect(-width / 2 - 2, -height - 7, width + 4, 7, 3).fill(rim);
        break;
      case 1:
        g.moveTo(-width / 2, -height)
          .lineTo(0, -height - 24)
          .lineTo(width / 2, -height)
          .closePath()
          .fill(shadow);
        break;
      case 2:
        g.roundRect(-14, -height - 22, 28, 22, 4).fill(rim);
        break;
      case 3:
        g.roundRect(-width / 2 + 6, -height - 8, width * 0.44, 8, 3).fill(rim);
        break;
    }

    // Subtle antenna with warm coral aviation beacon
    if (Math.random() > 0.6) {
      g.rect(-1, -height - 38, 2, 38).fill(rim);
      g.circle(0, -height - 40, 3.5).fill({ color: 0xe87d72, alpha: 0.8 });
    }

    // Glowing warm dusk windows
    const cols = Math.floor((width - 18) / 20);
    const rows = Math.floor((height - 36) / 24);

    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        if (Math.random() < 0.22) continue;

        const wx = -width / 2 + 12 + x * 20;
        const wy = -height + 16 + y * 24;
        const roll = Math.random();

        if (roll > 0.42) {
          const wColor =
            roll > 0.84 ? 0xfbe3b5 : roll > 0.65 ? 0xf5a962 : 0xe8946b;
          g.roundRect(wx, wy, 9, 12, 2).fill({
            color: wColor,
            alpha: 0.35 + Math.random() * 0.45,
          });
        } else {
          g.roundRect(wx, wy, 9, 12, 2).fill({
            color: 0x14172a,
            alpha: 0.55,
          });
        }
      }
    }

    this.addChild(g);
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
}
