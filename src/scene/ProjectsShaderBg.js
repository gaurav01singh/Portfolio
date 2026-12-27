import { Application, Filter, Graphics, Sprite, Texture } from "pixi.js";

/**
 * ProjectsShaderBg
 * Lightweight PixiJS v8 GLSL fragment shader backdrop for the full-bleed
 * Projects section and the reusable Project Detail Page.
 * Reuses the Filter.from pattern from src/utils/RoomShaders.js.
 */
export class ProjectsShaderBg {
  constructor(hostEl, { accentHex = 0xf5a962, intensity = 0.85 } = {}) {
    this.hostEl = hostEl;
    this.accentHex = accentHex;
    this.intensity = intensity;

    this.app = null;
    this.filter = null;
    this.quad = null;
    this.resizeObserver = null;
    this.isInitialized = false;
    this.isPaused = false;
    this.time = 0;
    this.scrollTarget = 0;
    this.scrollCurrent = 0;

    this.targetAccent = this.hexToRgb(accentHex);
    this.currentAccent = [...this.targetAccent];

    this.width = 1280;
    this.height = 720;

    this.handleResize = this.handleResize.bind(this);
  }

  hexToRgb(hex) {
    let num = hex;
    if (typeof hex === "string") {
      const clean = hex.replace("#", "");
      num = parseInt(clean, 16);
    }
    if (Number.isNaN(num) || typeof num !== "number") {
      num = 0xf5a962;
    }
    return [
      ((num >> 16) & 0xff) / 255,
      ((num >> 8) & 0xff) / 255,
      (num & 0xff) / 255,
    ];
  }

  setAccent(hex) {
    this.accentHex = hex;
    this.targetAccent = this.hexToRgb(hex);
  }

  setScroll(normalizedScroll) {
    this.scrollTarget = Math.max(-2, Math.min(2, normalizedScroll || 0));
  }

  async init() {
    if (!this.hostEl || this.isInitialized) return;

    const prefersReduced =
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReduced) {
      this.hostEl.classList.add("shader-fallback");
      return;
    }

    this.width = Math.max(320, this.hostEl.clientWidth || window.innerWidth);
    this.height = Math.max(240, this.hostEl.clientHeight || window.innerHeight);

    try {
      const app = new Application();
      await app.init({
        width: this.width,
        height: this.height,
        background: "#101526",
        antialias: false,
        autoDensity: true,
        resolution: Math.min(window.devicePixelRatio || 1, 1.5),
      });

      this.app = app;
      this.isInitialized = true;
      app.canvas.classList.add("projects-shader-canvas");
      this.hostEl.appendChild(app.canvas);

      const fragment = `
        in vec2 vTextureCoord;
        out vec4 finalColor;
        uniform sampler2D uTexture;
        uniform float uTime;
        uniform float uScroll;
        uniform float uIntensity;
        uniform vec2 uResolution;
        uniform vec3 uAccent;

        float hash(vec2 p) {
          return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
        }

        float noise(vec2 p) {
          vec2 i = floor(p);
          vec2 f = fract(p);
          vec2 u = f * f * (3.0 - 2.0 * f);
          return mix(
            mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
            mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
            u.y
          );
        }

        float fbm(vec2 p) {
          float value = 0.0;
          float amp = 0.5;
          for (int i = 0; i < 4; i++) {
            value += amp * noise(p);
            p *= 2.03;
            amp *= 0.5;
          }
          return value;
        }

        void main(void) {
          vec2 uv = vTextureCoord;
          float aspect = uResolution.x / max(1.0, uResolution.y);
          vec2 p = vec2((uv.x - 0.5) * aspect, uv.y - 0.5);

          // Base Atmospheric Dusk indigo gradient
          vec3 baseTop = vec3(0.055, 0.075, 0.135);
          vec3 baseMid = vec3(0.088, 0.106, 0.195);
          vec3 baseBot = vec3(0.058, 0.07, 0.125);
          vec3 col = mix(baseTop, baseMid, smoothstep(0.0, 0.55, uv.y));
          col = mix(col, baseBot, smoothstep(0.55, 1.0, uv.y));

          // Flowing twilight nebula clouds
          float drift = uTime * 0.07;
          vec2 q = p * 1.85 + vec2(drift, -uScroll * 0.35 - drift * 0.45);
          float n1 = fbm(q);
          float n2 = fbm(q * 1.45 - vec2(drift * 1.15, drift * 0.6));
          float nebula = smoothstep(0.32, 0.85, n1 * 0.62 + n2 * 0.48);

          vec3 warmPlum = vec3(0.28, 0.18, 0.36);
          col += mix(warmPlum, uAccent * 0.72, 0.58) * nebula * 0.24 * uIntensity;

          // Subtle diagonal gaming energy sweep
          float sweepPos = mod(uTime * 0.11, 2.4) - 1.2;
          float diag = (uv.x * 0.7 + uv.y * 0.5) - 0.6;
          float sweep = exp(-pow((diag - sweepPos) * 5.2, 2.0));
          col += uAccent * sweep * 0.065 * uIntensity;

          // Crisp subtle architectural tech grid
          vec2 gridUv = p * 10.5 + vec2(0.0, -uScroll * 1.2);
          vec2 g = abs(fract(gridUv - 0.5) - 0.5) / fwidth(gridUv);
          float line = 1.0 - min(min(g.x, g.y), 1.0);
          float gridMask = smoothstep(0.92, 0.2, length(p * vec2(0.75, 1.05)));
          col += mix(vec3(0.45, 0.42, 0.62), uAccent, 0.45) * line * 0.095 * gridMask * uIntensity;

          // Gentle corner accent halos
          float tl = exp(-length(uv - vec2(0.04, 0.08)) * 3.1);
          float br = exp(-length(uv - vec2(0.96, 0.92)) * 2.8);
          col += uAccent * (tl * 0.11 + br * 0.09) * uIntensity;

          // Faint ambient twinkling dust / starlight
          vec2 starCell = floor(uv * vec2(aspect * 28.0, 28.0));
          float sRand = hash(starCell);
          if (sRand > 0.93) {
            vec2 f = fract(uv * vec2(aspect * 28.0, 28.0)) - 0.5;
            float d = length(f);
            float twinkle = 0.5 + 0.5 * sin(uTime * (1.2 + sRand * 2.0) + sRand * 40.0);
            float spark = smoothstep(0.16, 0.0, d) * twinkle;
            col += mix(vec3(1.0, 0.94, 0.85), uAccent, 0.35) * spark * 0.26 * uIntensity;
          }

          // Soft vignette for crisp card/text contrast
          float vig = 1.0 - dot(uv - 0.5, uv - 0.5) * 0.58;
          col *= max(0.55, vig);

          finalColor = vec4(col, 1.0);
        }
      `;

      this.filter = Filter.from({
        gl: { fragment },
        resources: {
          shaderUniforms: {
            uTime: { value: 0.0, type: "f32" },
            uScroll: { value: 0.0, type: "f32" },
            uIntensity: { value: this.intensity, type: "f32" },
            uResolution: {
              value: new Float32Array([this.width, this.height]),
              type: "vec2<f32>",
            },
            uAccent: {
              value: new Float32Array(this.currentAccent),
              type: "vec3<f32>",
            },
          },
        },
      });

      const sprite = new Sprite(Texture.WHITE);
      sprite.width = this.width;
      sprite.height = this.height;
      sprite.filters = [this.filter];
      this.quad = sprite;
      app.stage.addChild(sprite);

      // Backup base rect so area stays solid while filter initializes
      const base = new Graphics();
      base.rect(0, 0, this.width, this.height).fill(0x101526);
      app.stage.addChildAt(base, 0);
      this.baseRect = base;

      this.resizeObserver = window.ResizeObserver
        ? new window.ResizeObserver(() => this.handleResize())
        : null;
      if (this.resizeObserver) {
        this.resizeObserver.observe(this.hostEl);
      } else {
        window.addEventListener("resize", this.handleResize);
      }

      app.ticker.add((ticker) => {
        if (this.isPaused) return;
        this.update(ticker.deltaTime);
      });
    } catch (err) {
      console.warn("ProjectsShaderBg WebGL fallback:", err);
      this.hostEl.classList.add("shader-fallback");
    }
  }

  handleResize() {
    if (!this.app || !this.hostEl) return;
    const nextW = Math.max(320, this.hostEl.clientWidth || window.innerWidth);
    const nextH = Math.max(240, this.hostEl.clientHeight || window.innerHeight);
    if (Math.abs(nextW - this.width) < 4 && Math.abs(nextH - this.height) < 4) {
      return;
    }
    this.width = nextW;
    this.height = nextH;
    this.app.renderer.resize(this.width, this.height);

    if (this.quad) {
      this.quad.width = this.width;
      this.quad.height = this.height;
    }
    if (this.baseRect) {
      this.baseRect.clear().rect(0, 0, this.width, this.height).fill(0x101526);
    }
    if (this.filter && this.filter.resources.shaderUniforms) {
      this.filter.resources.shaderUniforms.uniforms.uResolution[0] = this.width;
      this.filter.resources.shaderUniforms.uniforms.uResolution[1] =
        this.height;
    }
  }

  update(delta) {
    if (!this.filter || !this.filter.resources.shaderUniforms) return;
    const dt = (delta || 1) * 0.0166;
    this.time += dt;
    this.scrollCurrent += (this.scrollTarget - this.scrollCurrent) * 0.08;

    // Smoothly ease accent color transition between projects
    for (let i = 0; i < 3; i++) {
      this.currentAccent[i] +=
        (this.targetAccent[i] - this.currentAccent[i]) * 0.06;
    }

    const u = this.filter.resources.shaderUniforms.uniforms;
    u.uTime = this.time;
    u.uScroll = this.scrollCurrent;
    u.uAccent[0] = this.currentAccent[0];
    u.uAccent[1] = this.currentAccent[1];
    u.uAccent[2] = this.currentAccent[2];
  }

  pause() {
    this.isPaused = true;
    if (this.app && this.app.ticker) {
      this.app.ticker.stop();
    }
  }

  resume() {
    this.isPaused = false;
    if (this.app && this.app.ticker) {
      this.app.ticker.start();
    }
  }

  destroy() {
    window.removeEventListener("resize", this.handleResize);
    if (this.resizeObserver) {
      this.resizeObserver.disconnect();
      this.resizeObserver = null;
    }
    if (this.app) {
      this.app.destroy(true, { children: true });
      this.app = null;
    }
    this.isInitialized = false;
  }
}
