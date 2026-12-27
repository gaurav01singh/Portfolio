import { Application } from "pixi.js";
import { World } from "./World";
import { Camera } from "../utils/Camera";
import { assetManager } from "../assets/AssetManager";
import { PORTFOLIO } from "../data/portfolio";

const DESIGN_WIDTH = 1920;
const DESIGN_HEIGHT = 1080;

/**
 * WorldOverlay
 * Lazily initializes and manages the fullscreen interactive PixiJS town &
 * rooms overlay so the scroll-first portfolio loads instantly.
 */
export class WorldOverlay {
  constructor({ onOpen, onClose } = {}) {
    this.onOpen = onOpen;
    this.onClose = onClose;

    this.overlayEl = document.getElementById("world-overlay");
    this.loadingScreen = document.getElementById("loading-screen");
    this.loadingStatus = document.getElementById("loading-status");
    this.loadingPercent = document.getElementById("loading-percent");
    this.progressFill = document.getElementById("progress-fill");
    this.pixiContainer = document.getElementById("pixi-container");
    this.mobileControls = document.getElementById("mobile-controls");
    this.rotateOverlay = document.getElementById("rotate-device-overlay");
    this.rotateDismissBtn = document.getElementById("rotate-dismiss-btn");
    this.backBtn = document.getElementById("world-back-btn");
    this.resumeBtn = document.getElementById("world-resume-btn");

    this.app = null;
    this.world = null;
    this.camera = null;
    this.isInitialized = false;
    this.isInitializing = false;
    this.isOpen = false;
    this.isRotateDismissed = false;
    this.currentPercent = 0;

    this.handleResize = this.handleResize.bind(this);
    this.handleOrientationChange = this.handleOrientationChange.bind(this);

    this.bindChrome();
  }

  bindChrome() {
    if (this.resumeBtn && PORTFOLIO.resume) {
      this.resumeBtn.href = PORTFOLIO.resume;
    }

    if (this.backBtn) {
      this.backBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        this.close();
      });
    }

    if (this.rotateDismissBtn) {
      this.rotateDismissBtn.addEventListener("click", () => {
        this.isRotateDismissed = true;
        if (this.rotateOverlay) {
          this.rotateOverlay.classList.remove("active");
        }
      });
    }
  }

  updateProgress({ percent, status }) {
    this.currentPercent = Math.max(this.currentPercent, percent);
    if (this.progressFill) {
      this.progressFill.style.width = `${this.currentPercent}%`;
    }
    if (this.loadingPercent) {
      this.loadingPercent.textContent = `${this.currentPercent < 10 ? "0" : ""}${this.currentPercent}%`;
    }
    if (this.loadingStatus && status) {
      this.loadingStatus.textContent = status;
    }
  }

  checkMobileControls() {
    if (!this.mobileControls || !this.isOpen) return;
    const isTouchDevice =
      "ontouchstart" in window ||
      navigator.maxTouchPoints > 0 ||
      (window.matchMedia && window.matchMedia("(pointer: coarse)").matches) ||
      window.innerWidth <= 1024;

    this.mobileControls.classList.toggle("active", isTouchDevice);
  }

  checkOrientationPrompt() {
    if (!this.rotateOverlay) return;
    if (!this.isOpen) {
      this.rotateOverlay.classList.remove("active");
      return;
    }

    const isMobileDevice =
      "ontouchstart" in window ||
      navigator.maxTouchPoints > 0 ||
      (window.matchMedia && window.matchMedia("(pointer: coarse)").matches) ||
      window.innerWidth <= 850;

    const isPortrait = window.innerHeight > window.innerWidth;

    if (isMobileDevice && isPortrait && !this.isRotateDismissed) {
      this.rotateOverlay.classList.add("active");
    } else {
      this.rotateOverlay.classList.remove("active");
    }
  }

  resizeCanvas() {
    if (!this.app || !this.app.canvas) return;
    const screenW = window.innerWidth;
    const screenH = window.innerHeight;
    const targetAspect = DESIGN_WIDTH / DESIGN_HEIGHT;
    const windowAspect = screenW / screenH;

    let canvasW;
    let canvasH;
    if (windowAspect > targetAspect) {
      canvasH = screenH;
      canvasW = canvasH * targetAspect;
    } else {
      canvasW = screenW;
      canvasH = canvasW / targetAspect;
    }

    this.app.canvas.style.width = `${Math.floor(canvasW)}px`;
    this.app.canvas.style.height = `${Math.floor(canvasH)}px`;
  }

  handleResize() {
    if (!this.isOpen) return;
    this.resizeCanvas();
    this.checkMobileControls();
    this.checkOrientationPrompt();
  }

  handleOrientationChange() {
    if (!this.isOpen) return;
    setTimeout(() => {
      this.resizeCanvas();
      this.checkMobileControls();
      this.checkOrientationPrompt();
    }, 150);
  }

  async open() {
    if (!this.overlayEl || this.isOpen || this.isInitializing) return;

    this.isOpen = true;
    this.overlayEl.classList.add("is-open");
    this.overlayEl.setAttribute("aria-hidden", "false");
    document.body.classList.add("world-mode-active");

    if (typeof this.onOpen === "function") {
      this.onOpen();
    }

    window.addEventListener("resize", this.handleResize);
    window.addEventListener("orientationchange", this.handleOrientationChange);
    if (window.screen && window.screen.orientation) {
      window.screen.orientation.addEventListener(
        "change",
        this.handleOrientationChange,
      );
    }

    if (!this.isInitialized) {
      await this.initWorld();
    } else {
      this.setWorldActive(true);
      this.resizeCanvas();
      this.checkMobileControls();
      this.checkOrientationPrompt();
    }
  }

  close() {
    if (!this.overlayEl || !this.isOpen) return;

    // Close any open room cleanly before exiting world mode
    if (
      this.world &&
      this.world.roomManager &&
      this.world.roomManager.currentRoom
    ) {
      this.world.roomManager.close();
    }

    this.isOpen = false;
    this.setWorldActive(false);

    this.overlayEl.classList.remove("is-open");
    this.overlayEl.setAttribute("aria-hidden", "true");
    document.body.classList.remove("world-mode-active");

    if (this.mobileControls) {
      this.mobileControls.classList.remove("active");
    }
    if (this.rotateOverlay) {
      this.rotateOverlay.classList.remove("active");
    }

    window.removeEventListener("resize", this.handleResize);
    window.removeEventListener(
      "orientationchange",
      this.handleOrientationChange,
    );
    if (window.screen && window.screen.orientation) {
      window.screen.orientation.removeEventListener(
        "change",
        this.handleOrientationChange,
      );
    }

    if (typeof this.onClose === "function") {
      this.onClose();
    }
  }

  setWorldActive(active) {
    if (this.world) {
      this.world.isActive = active;
      if (this.world.player) {
        this.world.player.isWorldActive = active;
        if (!active) {
          this.world.player.keys = {};
        }
      }
      if (this.world.roomManager) {
        this.world.roomManager.isActive = active;
      }
    }
    if (this.app && this.app.ticker) {
      if (active) {
        this.app.ticker.start();
      } else {
        this.app.ticker.stop();
      }
    }
  }

  async initWorld() {
    this.isInitializing = true;

    if (this.loadingScreen) {
      this.loadingScreen.style.display = "flex";
      this.loadingScreen.classList.remove("fade-out");
    }

    try {
      this.updateProgress({
        percent: 12,
        status: "Opening interactive world...",
      });

      const app = new Application();
      await app.init({
        width: DESIGN_WIDTH,
        height: DESIGN_HEIGHT,
        background: "#101526",
        antialias: true,
        autoDensity: true,
        resolution: Math.min(window.devicePixelRatio || 1, 2),
      });

      this.app = app;

      if (this.pixiContainer) {
        this.pixiContainer.appendChild(app.canvas);
      }

      this.resizeCanvas();

      this.updateProgress({
        percent: 28,
        status: "Loading world assets & textures...",
      });

      await assetManager.loadAll(({ percent, status }) => {
        this.updateProgress({ percent, status });
      });

      this.updateProgress({
        percent: 88,
        status: "Preparing town & rooms...",
      });

      const world = new World(app);
      app.stage.addChild(world);
      // Ensure screen-space overlays (sky greeting & bottom keycap HUD) render above the opaque skyline
      if (world.skyBanner) app.stage.addChild(world.skyBanner);
      if (world.hud) app.stage.addChild(world.hud);
      this.world = world;

      const camera = new Camera(app, world);
      camera.follow(world.player);
      this.camera = camera;

      app.ticker.add((ticker) => {
        world.update(ticker.deltaTime);
        camera.update(ticker.deltaTime);
      });

      this.bindTouchControls();
      this.bindTeleportNav();

      this.isInitialized = true;
      this.setWorldActive(this.isOpen);

      this.updateProgress({
        percent: 100,
        status: "Ready — step inside.",
      });

      if (this.pixiContainer) {
        this.pixiContainer.classList.add("ready");
      }

      if (this.isOpen) {
        this.checkMobileControls();
        this.checkOrientationPrompt();
      }

      setTimeout(() => {
        if (this.loadingScreen) {
          this.loadingScreen.classList.add("fade-out");
          setTimeout(() => {
            if (this.loadingScreen) {
              this.loadingScreen.style.display = "none";
            }
          }, 550);
        }
      }, 260);
    } catch (error) {
      console.error("World initialization error:", error);
      this.updateProgress({
        percent: 100,
        status: "Ready",
      });
      if (this.loadingScreen) {
        this.loadingScreen.style.display = "none";
      }
    } finally {
      this.isInitializing = false;
    }
  }

  bindTouchControls() {
    const touchLeft = document.getElementById("touch-left");
    const touchRight = document.getElementById("touch-right");
    const touchJump = document.getElementById("touch-jump");
    const touchEnter = document.getElementById("touch-enter");

    const bindTouchButton = (btn, onDown, onUp) => {
      if (!btn) return;
      const startHandler = (e) => {
        if (e.cancelable) e.preventDefault();
        e.stopPropagation();
        onDown();
      };
      const endHandler = (e) => {
        if (e.cancelable) e.preventDefault();
        e.stopPropagation();
        onUp();
      };

      btn.addEventListener("pointerdown", startHandler);
      btn.addEventListener("pointerup", endHandler);
      btn.addEventListener("pointercancel", endHandler);
      btn.addEventListener("pointerleave", endHandler);
      btn.addEventListener("touchstart", startHandler, { passive: false });
      btn.addEventListener("touchend", endHandler, { passive: false });
      btn.addEventListener("touchcancel", endHandler, { passive: false });
    };

    if (!this.world || !this.world.player) return;

    bindTouchButton(
      touchLeft,
      () => {
        this.world.player.keys["ArrowLeft"] = true;
        this.world.player.keys["KeyA"] = true;
      },
      () => {
        this.world.player.keys["ArrowLeft"] = false;
        this.world.player.keys["KeyA"] = false;
      },
    );

    bindTouchButton(
      touchRight,
      () => {
        this.world.player.keys["ArrowRight"] = true;
        this.world.player.keys["KeyD"] = true;
      },
      () => {
        this.world.player.keys["ArrowRight"] = false;
        this.world.player.keys["KeyD"] = false;
      },
    );

    bindTouchButton(
      touchJump,
      () => {
        this.world.player.keys["Space"] = true;
        this.world.player.keys["KeyW"] = true;
      },
      () => {
        this.world.player.keys["Space"] = false;
        this.world.player.keys["KeyW"] = false;
      },
    );

    if (touchEnter) {
      let lastEnterTapTime = 0;

      const handleEnter = (e) => {
        if (e.cancelable) e.preventDefault();
        e.stopPropagation();

        const now = Date.now();
        if (now - lastEnterTapTime < 450) return;
        lastEnterTapTime = now;

        if (this.world.roomManager && this.world.roomManager.currentRoom) {
          this.world.roomManager.close();
          return;
        }

        const targetBuilding =
          this.world.nearbyBuilding ||
          (this.world.getNearestBuilding
            ? this.world.getNearestBuilding(240)
            : null);

        if (targetBuilding) {
          this.world.openRoomById(targetBuilding.data.id);
        } else {
          touchEnter.classList.add("shake-hint");
          setTimeout(() => {
            touchEnter.classList.remove("shake-hint");
          }, 350);
        }
      };

      touchEnter.addEventListener("pointerdown", handleEnter);
      touchEnter.addEventListener("touchstart", handleEnter, {
        passive: false,
      });
      touchEnter.addEventListener("click", handleEnter);
    }
  }

  bindTeleportNav() {
    const teleportBtns = document.querySelectorAll(".teleport-btn");
    teleportBtns.forEach((btn) => {
      const handleTeleport = (e) => {
        if (e.cancelable) e.preventDefault();
        e.stopPropagation();
        const targetId = btn.getAttribute("data-target");
        if (targetId && this.world) {
          this.world.teleportToBuilding(targetId, true);
        }
      };

      btn.addEventListener("click", handleTeleport);
      btn.addEventListener("touchend", handleTeleport, { passive: false });
    });
  }
}
