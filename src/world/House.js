import { Assets, Container, Graphics, Sprite, Text } from "pixi.js";

export class House extends Container {
  constructor() {
    super();

    this.build();
  }

  async build() {
    // Soft warm welcome glow around the starting house
    const glow = new Graphics();
    glow.ellipse(-15, 2, 110, 22).fill({ color: 0xf5a962, alpha: 0.14 });
    this.addChild(glow);

    let texture = null;
    try {
      texture = Assets.get("home") || Assets.get("./assets/home.png");
    } catch {
      // Fallback
    }

    if (!texture) {
      try {
        texture = await Assets.load("./assets/home.png");
      } catch (err) {
        console.warn("Failed to load house texture, fallback to graphics", err);
      }
    }

    if (texture) {
      const homeSprite = new Sprite(texture);
      homeSprite.scale = 0.08;
      homeSprite.position.set(-230, -300);
      this.addChild(homeSprite);
    } else {
      const house = new Graphics();
      house
        .roundRect(-90, -150, 180, 150, 10)
        .fill(0x28233f)
        .stroke({ width: 2, color: 0xf5a962 });
      house
        .moveTo(-102, -150)
        .lineTo(0, -216)
        .lineTo(102, -150)
        .closePath()
        .fill(0xe8946b);
      house.roundRect(20, -84, 44, 84, 6).fill(0x131626);
      this.addChild(house);
    }

    // Sleek dusk HOME plaque
    const plate = new Graphics()
      .roundRect(-62, -172, 94, 34, 17)
      .fill({ color: 0x101526, alpha: 0.88 })
      .stroke({ width: 1.5, color: 0xf5a962, alpha: 0.65 });

    const label = new Text({
      text: "HOME",
      style: {
        fontFamily: "JetBrains Mono, Outfit, sans-serif",
        fontSize: 13,
        fill: 0xf4ede4,
        fontWeight: "700",
        letterSpacing: 2,
      },
    });

    label.anchor.set(0.5);
    label.position.set(-15, -155);

    this.addChild(plate, label);
  }
}

