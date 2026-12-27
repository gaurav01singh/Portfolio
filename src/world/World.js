import { Container, Graphics, Text } from "pixi.js";
import { Player } from "../player/Player";
import { House } from "./House";
import { Building } from "./Building";
import { Tree } from "./Tree";
import { Ground } from "./Ground";
import { buildingDefs } from "../data/buildings";
import { PortfolioBuilding } from "./PortfolioBuilding";
import { Skyline } from "./Skyline";
import { RoomManager } from "./RoomManager";
import { AboutRoom } from "../rooms/AboutRoom";
import { SkillsRoom } from "../rooms/SkillsRoom";
import { ExperienceRoom } from "../rooms/ExperienceRoom";
import { ProjectsRoom } from "../rooms/ProjectsRoom";
import { EducationRoom } from "../rooms/EducationRoom";
import { ContactRoom } from "../rooms/ContactRoom";

export class World extends Container {
  constructor(app) {
    super();

    this.app = app;
    this.worldWidth = 4600;
    this.worldHeight = app.screen.height;
    this.isActive = true;

    this.create();
  }

  create() {
    this.groundY = this.app.screen.height - 120;

    this.farLayer = new Container();
    this.midLayer = new Container();
    this.gameLayer = new Container();

    this.skyline = new Skyline(
      this.app.screen.width,
      this.app.screen.height,
      this.groundY,
    );
    this.farLayer.addChild(this.skyline);

    // Ground
    this.ground = new Ground(this.groundY);
    this.gameLayer.addChild(this.ground);

    this.layers = [
      { container: this.farLayer, speed: 0.2 },
      { container: this.midLayer, speed: 0.5 },
      { container: this.gameLayer, speed: 1.0 },
    ];

    this.addChild(this.farLayer, this.midLayer, this.gameLayer);

    // Background Far Buildings
    this.farBuildings = new Container();
    let x1 = -300;
    while (x1 < 6000) {
      const b = new Building();
      b.alpha = 0.45;
      b.scale.set(0.9);
      b.position.set(x1, this.groundY);
      this.farBuildings.addChild(b);
      x1 += 60 + Math.random() * 40;
    }
    this.farLayer.addChild(this.farBuildings);

    // Mid Layer Buildings
    this.nearBuildings = new Container();
    let x = -300;
    while (x < 6000) {
      const b = new Building();
      b.position.set(x, this.groundY);
      this.nearBuildings.addChild(b);
      x += 70 + Math.random() * 60;
    }
    this.midLayer.addChild(this.nearBuildings);

    // Mid Layer Trees
    for (let i = 0; i < 35; i++) {
      const tree = new Tree(0.8 + Math.random() * 0.7);
      tree.position.set(i * 150 + Math.random() * 40, this.groundY);
      this.midLayer.addChild(tree);
    }

    // Spawn House
    this.house = new House();
    this.house.position.set(120, this.groundY);
    this.gameLayer.addChild(this.house);

    // Instantiate Single Room Manager
    this.roomManager = new RoomManager(this.app, this);

    // Buildings Collection
    this.portfolioBuildings = [];

    buildingDefs.forEach((def) => {
      const building = new PortfolioBuilding(def);
      building.position.set(def.x, this.groundY);

      this.gameLayer.addChild(building);
      this.portfolioBuildings.push(building);

      building.on("open-room", (id) => {
        this.openRoomById(id);
      });
    });

    // Player
    this.player = new Player();
    this.player.position.set(300, this.groundY);
    this.gameLayer.addChild(this.player);

    // Proximity Prompt UI (Above nearby building / player)
    this.promptContainer = new Container();
    this.promptContainer.visible = false;
    this.promptContainer.alpha = 0;

    const promptBg = new Graphics()
      .roundRect(-145, -20, 290, 40, 20)
      .fill({ color: 0x101526, alpha: 0.92 })
      .stroke({ width: 1.8, color: 0xf5a962, alpha: 0.9 });

    this.promptText = new Text({
      text: "Press [E] or Click to Enter",
      style: {
        fontFamily: "JetBrains Mono, Outfit, sans-serif",
        fontSize: 12,
        fontWeight: "700",
        letterSpacing: 0.8,
        fill: 0xf4ede4,
      },
    });
    this.promptText.anchor.set(0.5);

    this.promptContainer.addChild(promptBg, this.promptText);
    this.promptContainer.eventMode = "static";
    this.promptContainer.cursor = "pointer";
    this.promptContainer.on("pointertap", (e) => {
      if (e?.stopPropagation) e.stopPropagation();
      const target = this.nearbyBuilding || this.getNearestBuilding(240);
      if (target && !this.roomManager.currentRoom) {
        this.openRoomById(target.data.id);
      }
    });
    this.gameLayer.addChild(this.promptContainer);

    // Keyboard interaction for 'E' / 'Enter' to open nearby room
    window.addEventListener("keydown", (e) => {
      if (!this.isActive) return;
      if (
        e.code === "KeyE" ||
        e.key === "e" ||
        e.key === "E" ||
        e.code === "Enter"
      ) {
        if (!this.roomManager.currentRoom) {
          const target = this.nearbyBuilding || this.getNearestBuilding(240);
          if (target) {
            this.openRoomById(target.data.id);
          }
        }
      }
    });

    // Sky poetic greeting banner (centered in the upper twilight sky)
    this.skyMessages = {
      about: {
        title: "Wanna know me?",
        sub: "Step inside the observatory",
        color: 0x6cc4a1,
      },
      skills: {
        title: "Curious what I build with?",
        sub: "Explore the mountain pass",
        color: 0xfacc15,
      },
      experience: {
        title: "Where I've been so far.",
        sub: "Walk the coastal timeline",
        color: 0xff8c7a,
      },
      projects: {
        title: "Wanna see what I've made?",
        sub: "Enter the game lab",
        color: 0x38bdf8,
      },
      education: {
        title: "Where the story began.",
        sub: "Open the archive",
        color: 0xc084fc,
      },
      contact: {
        title: "Say hello, grab a coffee?",
        sub: "Meet on the rooftop",
        color: 0xff8fab,
      },
    };
    this.activeSkyId = null;
    this.skyBanner = new Container();
    this.skyBanner.alpha = 0;
    this.skyBanner.visible = false;
    this.skyBanner.position.set(this.app.screen.width / 2, 168);

    // Subtle soft atmospheric halo behind sky text for effortless legibility
    this.skyGlow = new Graphics();
    this.skyGlow.ellipse(0, 20, 340, 74).fill({ color: 0x0b0f1f, alpha: 0.34 });

    // Subtle soft atmospheric halo behind sky text for effortless legibility
    this.skyGlow = new Graphics();
    this.skyGlow.ellipse(0, 20, 340, 74).fill({ color: 0x0b0f1f, alpha: 0.34 });

    this.skyTitleText = new Text({
      text: "",
      style: {
        fontFamily: "Fraunces, Outfit, Georgia, serif",
        fontSize: 48,
        fontWeight: "600",
        fill: 0xf4ede4,
        letterSpacing: 0.5,
        align: "center",
        dropShadow: {
          color: 0x070a14,
          alpha: 0.75,
          blur: 16,
          distance: 4,
        },
      },
    });
    this.skyTitleText.anchor.set(0.5);

    this.skySubText = new Text({
      text: "",
      style: {
        fontFamily: "Plus Jakarta Sans, system-ui, sans-serif",
        fontSize: 17,
        fontWeight: "600",
        fill: 0xf5a962,
        letterSpacing: 1.0,
        align: "center",
        dropShadow: {
          color: 0x070a14,
          alpha: 0.7,
          blur: 10,
          distance: 2,
        },
      },
    });
    this.skySubText.anchor.set(0.5);
    this.skySubText.position.set(0, 56);

    this.skyUnderline = new Graphics();
    this.skyBanner.addChild(
      this.skyGlow,
      this.skyTitleText,
      this.skyUnderline,
      this.skySubText,
    );
    this.app.stage.addChild(this.skyBanner);

    // Add minimal bottom-center keycap HUD
    this.createHUD();
  }

  createHUD() {
    // Minimal diegetic bottom-center keycap bar (keeps top sky & Fast Travel unobstructed)
    this.hud = new Container();

    const items = [
      { key: "A / D", action: "Walk" },
      { key: "Space", action: "Jump" },
      { key: "E", action: "Enter" },
      { key: "Esc", action: "Exit" },
    ];

    const row = new Container();
    let x = 18;

    items.forEach((item) => {
      const kTxt = new Text({
        text: item.key,
        style: {
          fontFamily: "JetBrains Mono, monospace",
          fontSize: 11.5,
          fontWeight: "700",
          fill: 0x101526,
        },
      });
      const keyW = Math.max(28, kTxt.width + 14);
      const keyBg = new Graphics().roundRect(x, 8, keyW, 24, 6).fill(0xf5a962);
      kTxt.anchor.set(0.5);
      kTxt.position.set(x + keyW / 2, 20);

      const aTxt = new Text({
        text: item.action,
        style: {
          fontFamily: "Plus Jakarta Sans, system-ui, sans-serif",
          fontSize: 12.5,
          fontWeight: "600",
          fill: 0xf4ede4,
        },
      });
      aTxt.anchor.set(0, 0.5);
      aTxt.position.set(x + keyW + 8, 20);

      row.addChild(keyBg, kTxt, aTxt);
      x += keyW + 8 + aTxt.width + 20;
    });

    const totalW = x - 2;
    const hudBg = new Graphics()
      .roundRect(0, 0, totalW, 40, 20)
      .fill({ color: 0x101526, alpha: 0.88 })
      .stroke({ width: 1.2, color: 0xf5a962, alpha: 0.42 });

    this.hud.addChild(hudBg, row);
    this.hud.position.set(
      (this.app.screen.width - totalW) / 2,
      this.app.screen.height - 60,
    );
    this.app.stage.addChild(this.hud);
  }

  openRoomById(id) {
    switch (id) {
      case "about":
        this.roomManager.open(new AboutRoom(this.app));
        break;

      case "skills":
        this.roomManager.open(new SkillsRoom(this.app));
        break;

      case "experience":
        this.roomManager.open(new ExperienceRoom(this.app));
        break;

      case "projects":
        this.roomManager.open(new ProjectsRoom(this.app));
        break;

      case "education":
        this.roomManager.open(new EducationRoom(this.app));
        break;

      case "contact":
        this.roomManager.open(new ContactRoom(this.app));
        break;

      default:
        console.warn("Unknown room id:", id);
    }
  }

  teleportToBuilding(id, autoOpen = false) {
    // If a room is currently active, close it
    if (this.roomManager && this.roomManager.currentRoom) {
      this.roomManager.close();
    }

    const building = this.portfolioBuildings.find((b) => b.data.id === id);
    if (!building) return;

    // Teleport player directly in front of the building
    this.player.x = building.x;
    this.player.y = this.groundY;
    this.player.vx = 0;
    this.player.vy = 0;

    // Trigger proximity check immediately
    this.checkProximity(1);

    // If autoOpen is true, open the room after a brief smooth transition
    if (autoOpen) {
      setTimeout(() => {
        if (!this.roomManager.currentRoom) {
          this.openRoomById(id);
        }
      }, 180);
    }
  }

  ensureOverlaysOnTop() {
    if (!this.parent) return;
    const worldIdx = this.parent.getChildIndex(this);
    if (this.skyBanner && this.skyBanner.parent === this.parent) {
      if (this.parent.getChildIndex(this.skyBanner) < worldIdx) {
        this.parent.setChildIndex(
          this.skyBanner,
          Math.min(this.parent.children.length - 1, worldIdx + 1),
        );
      }
    }
    if (this.hud && this.hud.parent === this.parent) {
      if (this.parent.getChildIndex(this.hud) < worldIdx) {
        this.parent.setChildIndex(
          this.hud,
          Math.min(this.parent.children.length - 1, worldIdx + 1),
        );
      }
    }
  }

  update(delta) {
    this.ensureOverlaysOnTop();
    this.player.update(delta, this.groundY, this.worldWidth);
    this.skyline.update(delta);

    // Update smoke puffs & building animations
    this.portfolioBuildings.forEach((b) => {
      if (typeof b.update === "function") {
        b.update(delta);
      }
    });

    // Check proximity to portfolio buildings
    this.checkProximity(delta);
  }

  getNearestBuilding(maxDist = 240) {
    if (this.nearbyBuilding) return this.nearbyBuilding;
    let closest = null;
    let minDist = maxDist;
    for (const building of this.portfolioBuildings) {
      const dist = Math.abs(this.player.x - building.x);
      if (dist < minDist) {
        closest = building;
        minDist = dist;
      }
    }
    return closest;
  }

  checkProximity(delta) {
    const enterBtn =
      typeof document !== "undefined"
        ? document.getElementById("touch-enter")
        : null;

    if (this.roomManager.currentRoom) {
      this.promptContainer.visible = false;
      this.nearbyBuilding = null;
      if (this.hud) this.hud.visible = false;
      if (this.skyBanner) {
        this.skyBanner.visible = false;
        this.skyBanner.alpha = 0;
        this.activeSkyId = null;
      }
      if (enterBtn) {
        enterBtn.classList.remove("can-enter");
        enterBtn.classList.add("is-exit");
        const span = enterBtn.querySelector("span");
        if (span && span.textContent !== "EXIT") {
          span.textContent = "EXIT";
        }
      }
      return;
    }

    if (this.hud) this.hud.visible = true;

    if (enterBtn) {
      enterBtn.classList.remove("is-exit");
    }

    let closest = null;
    let minDist = 220; // Generous proximity radius for mobile touch controls & walking

    for (const building of this.portfolioBuildings) {
      const threshold = Math.max(185, (building.data.w || 240) * 0.75);
      const dist = Math.abs(this.player.x - building.x);
      if (dist < threshold && dist < minDist) {
        closest = building;
        minDist = dist;
      }
    }

    this.nearbyBuilding = closest;

    if (closest) {
      const label = closest.data.label
        ? closest.data.label.charAt(0) +
          closest.data.label.slice(1).toLowerCase()
        : "room";
      this.promptText.text = `Press E or tap to enter ${label}`;
      this.promptContainer.position.set(
        closest.x,
        this.groundY - closest.data.h - 60,
      );
      this.promptContainer.visible = true;
      this.promptContainer.alpha +=
        (1.0 - this.promptContainer.alpha) * 0.15 * delta;

      // Subtle bobbing animation
      const t = performance.now() * 0.005;
      this.promptContainer.y =
        this.groundY - closest.data.h - 60 + Math.sin(t) * 3;

      // Update floating sky greeting message for the reached building
      if (this.skyBanner && this.skyMessages) {
        const msg = this.skyMessages[closest.data.id];
        if (msg) {
          if (this.activeSkyId !== closest.data.id) {
            this.activeSkyId = closest.data.id;
            this.skyTitleText.text = msg.title;
            this.skySubText.text = msg.sub;
            this.skySubText.style.fill = msg.color;
            this.skyUnderline
              .clear()
              .roundRect(-40, 32, 80, 2.5, 2)
              .fill({ color: msg.color, alpha: 0.9 });
            this.skyBanner.y = 186;
          }
          this.skyBanner.visible = true;
          this.skyBanner.alpha += (1.0 - this.skyBanner.alpha) * 0.08 * delta;
          const targetY = 166 + Math.sin(t * 0.35) * 4;
          this.skyBanner.y += (targetY - this.skyBanner.y) * 0.08 * delta;
        }
      }

      if (enterBtn) {
        enterBtn.classList.add("can-enter");
        const span = enterBtn.querySelector("span");
        if (span && span.textContent !== "ENTER") {
          span.textContent = "ENTER";
        }
      }
    } else {
      this.promptContainer.alpha -= 0.2 * delta;
      if (this.promptContainer.alpha <= 0.05) {
        this.promptContainer.visible = false;
      }
      if (this.skyBanner) {
        this.skyBanner.alpha -= 0.09 * delta;
        this.skyBanner.y += (176 - this.skyBanner.y) * 0.06 * delta;
        if (this.skyBanner.alpha <= 0.02) {
          this.skyBanner.alpha = 0;
          this.skyBanner.visible = false;
          this.activeSkyId = null;
        }
      }
      if (enterBtn) {
        enterBtn.classList.remove("can-enter");
        const span = enterBtn.querySelector("span");
        if (span && span.textContent !== "ENTER") {
          span.textContent = "ENTER";
        }
      }
    }
  }
}
