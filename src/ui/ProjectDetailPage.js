import { PORTFOLIO } from "../data/portfolio";
import { ProjectsShaderBg } from "../scene/ProjectsShaderBg";

/**
 * ProjectDetailPage
 * Cinematic, game-launcher inspired reusable project page populated dynamically
 * from src/data/portfolio.js. Features a parallax key-art hero fused with the
 * live tinted GLSL background shader, chamfered HUD panels, interactive cursor
 * glow, Video / Screenshots theatre stage, numbered mission brief, loadout
 * specs panel, lightbox zoom, and Stage-Select Prev/Next navigation.
 */
export class ProjectDetailPage {
  constructor(rootEl, { onBack, onExploreWorld, onNavigateProject } = {}) {
    this.rootEl = rootEl;
    this.onBack = onBack;
    this.onExploreWorld = onExploreWorld;
    this.onNavigateProject = onNavigateProject;

    this.shaderBg = null;
    this.currentProject = null;
    this.currentIndex = 0;
    this.activeMediaTab = "screenshots";
    this.currentImageIndex = 0;
    this.isLightboxOpen = false;

    this.handleKeyDown = this.handleKeyDown.bind(this);
    this.handlePointerMove = this.handlePointerMove.bind(this);
    this.handleScroll = this.handleScroll.bind(this);
  }

  escapeHtml(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  toCssHex(color) {
    if (!color) return "#f5a962";
    if (typeof color === "number") {
      return `#${color.toString(16).padStart(6, "0")}`;
    }
    return color;
  }

  extractYouTubeId(url) {
    if (!url || typeof url !== "string") return null;
    const match = url.match(
      /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/,
    );
    return match ? match[1] : null;
  }

  getVideoInfo(project) {
    const raw = project.video || "";
    if (raw) {
      const ytId = this.extractYouTubeId(raw);
      if (ytId) {
        return {
          type: "youtube",
          id: ytId,
          embedUrl: `https://www.youtube-nocookie.com/embed/${ytId}?rel=0&modestbranding=1`,
          url: raw,
        };
      }
      if (/\.(mp4|webm|ogg)(\?.*)?$/i.test(raw)) {
        return { type: "file", url: raw };
      }
    }

    if (project.link) {
      const ytId = this.extractYouTubeId(project.link);
      if (ytId) {
        return {
          type: "youtube",
          id: ytId,
          embedUrl: `https://www.youtube-nocookie.com/embed/${ytId}?rel=0&modestbranding=1`,
          url: project.link,
        };
      }
    }

    return null;
  }

  getActionLabel(link) {
    if (!link) return "View Project";
    if (link.includes("youtu.be") || link.includes("youtube.com")) {
      return "Watch Trailer";
    }
    if (link.includes("drive.google.com")) {
      return "Download Build";
    }
    return "Play / Launch Live";
  }

  mount(projectId) {
    const list = PORTFOLIO.projects.list;
    const idx = list.findIndex((p) => p.id === projectId);
    if (idx === -1) return false;

    this.currentProject = list[idx];
    this.currentIndex = idx;
    this.currentImageIndex = 0;

    const videoInfo = this.getVideoInfo(this.currentProject);
    this.activeMediaTab = videoInfo ? "video" : "screenshots";

    this.render();
    this.initShader();
    window.addEventListener("keydown", this.handleKeyDown);
    window.addEventListener("pointermove", this.handlePointerMove, {
      passive: true,
    });
    window.addEventListener("scroll", this.handleScroll, { passive: true });
    this.handleScroll();
    return true;
  }

  render() {
    if (!this.rootEl || !this.currentProject) return;

    const list = PORTFOLIO.projects.list;
    const project = this.currentProject;
    const accent = this.toCssHex(project.color);
    const total = list.length;
    const prevProject = list[(this.currentIndex - 1 + total) % total];
    const nextProject = list[(this.currentIndex + 1) % total];

    const images =
      Array.isArray(project.images) && project.images.length > 0
        ? project.images
        : [
            {
              url: project.thumbnail,
              title: project.title,
              desc: "",
            },
          ];

    const videoInfo = this.getVideoInfo(project);
    const activeImg = images[this.currentImageIndex] || images[0];
    const heroArt = images[0]?.url || project.thumbnail;
    const statusLabel = videoInfo ? "TRAILER READY" : "PLAYABLE SHOWCASE";

    this.rootEl.style.setProperty("--detail-accent", accent);
    this.rootEl.innerHTML = `
      <div class="detail-shader-host" id="detail-shader-host" aria-hidden="true"></div>
      <div class="detail-scrim" aria-hidden="true"></div>

      <!-- Sticky Floating Game HUD Top Bar -->
      <header class="detail-hud">
        <div class="detail-hud-inner">
          <button type="button" class="detail-back-btn" id="detail-back-btn">
            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M19 12H5"></path>
              <path d="m12 19-7-7 7-7"></path>
            </svg>
            <span>Back to Projects</span>
          </button>

          <div class="detail-hud-counter" aria-label="Stage indicator">
            <span class="detail-counter-dot" aria-hidden="true"></span>
            <span class="detail-stage-label">STAGE ${String(this.currentIndex + 1).padStart(2, "0")} / ${String(total).padStart(2, "0")}</span>
            <span class="detail-progress-pips" aria-hidden="true">
              ${list
                .map(
                  (_, i) =>
                    `<span class="hud-pip ${i === this.currentIndex ? "is-current" : ""}"></span>`,
                )
                .join("")}
            </span>
          </div>

          <button type="button" class="btn-explore-pill js-detail-explore-world">
            <span class="explore-spark" aria-hidden="true"></span>
            <span>Explore World</span>
          </button>
        </div>
        <div class="detail-scroll-progress" id="detail-scroll-progress" aria-hidden="true"></div>
      </header>

      <!-- Cinematic Full-Width Key-Art Hero Banner -->
      <section class="game-hero-banner detail-anim detail-anim-1">
        <div class="game-hero-art" id="game-hero-art" aria-hidden="true">
          <img src="${this.escapeHtml(heroArt)}" alt="" />
        </div>
        <div class="game-hero-vignette" aria-hidden="true"></div>
        <div class="game-hero-gridline" aria-hidden="true"></div>

        <div class="game-hero-content">
          <div class="game-hero-left">
            <div class="game-status-strip">
              <span class="game-live-dot" aria-hidden="true"></span>
              <span>${this.escapeHtml(statusLabel)}</span>
              <span class="strip-divider" aria-hidden="true"></span>
              <span>${this.escapeHtml(project.engine)}</span>
              <span class="strip-divider" aria-hidden="true"></span>
              <span>${this.escapeHtml(project.type)}</span>
            </div>

            <h1 class="game-hero-title">${this.escapeHtml(project.title)}</h1>
            <p class="game-hero-lead">${this.escapeHtml(project.bullets?.[0] || "")}</p>

            <div class="game-hero-actions">
              <button type="button" class="game-btn-primary" id="hero-jump-media">
                <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true">
                  <polygon points="5 3 19 12 5 21 5 3"></polygon>
                </svg>
                <span>${videoInfo ? "Watch Demo" : "Explore Gallery"}</span>
              </button>
              ${
                project.link
                  ? `
                <a
                  href="${this.escapeHtml(project.link)}"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="game-btn-ghost"
                >
                  <span>${this.escapeHtml(this.getActionLabel(project.link))}</span>
                  <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true">
                    <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path>
                    <polyline points="15 3 21 3 21 9"></polyline>
                    <line x1="10" y1="14" x2="21" y2="3"></line>
                  </svg>
                </a>
              `
                  : ""
              }
            </div>
          </div>

          <div class="game-hero-telemetry">
            <div class="telemetry-row">
              <span class="telemetry-key">Engine</span>
              <span class="telemetry-val">${this.escapeHtml(project.engine)}</span>
            </div>
            <div class="telemetry-row">
              <span class="telemetry-key">Genre</span>
              <span class="telemetry-val">${this.escapeHtml(project.type)}</span>
            </div>
            <div class="telemetry-row">
              <span class="telemetry-key">Captures</span>
              <span class="telemetry-val">${String(images.length).padStart(2, "0")} Shots${videoInfo ? " + Video" : ""}</span>
            </div>
            <div class="telemetry-row">
              <span class="telemetry-key">Modules</span>
              <span class="telemetry-val">${String((project.stack || []).length).padStart(2, "0")} Tech</span>
            </div>
          </div>
        </div>
      </section>

      <main class="detail-main">
        <!-- Theatre Media Stage -->
        <section class="detail-stage-section detail-anim detail-anim-2" id="detail-media-stage">
          <div class="stage-header-bar">
            <div class="stage-section-label">
              <span class="label-tick" aria-hidden="true"></span>
              <span>Media Showcase</span>
            </div>
            ${
              videoInfo
                ? `
              <div class="detail-media-tabs" role="tablist" aria-label="Media view">
                <button
                  type="button"
                  class="detail-media-tab ${this.activeMediaTab === "video" ? "is-active" : ""}"
                  data-tab="video"
                  role="tab"
                  aria-selected="${this.activeMediaTab === "video"}"
                >
                  <svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor" aria-hidden="true">
                    <polygon points="5 3 19 12 5 21 5 3"></polygon>
                  </svg>
                  <span>Trailer</span>
                </button>
                <button
                  type="button"
                  class="detail-media-tab ${this.activeMediaTab === "screenshots" ? "is-active" : ""}"
                  data-tab="screenshots"
                  role="tab"
                  aria-selected="${this.activeMediaTab === "screenshots"}"
                >
                  <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                    <rect x="3" y="3" width="18" height="18" rx="2"></rect>
                    <circle cx="8.5" cy="8.5" r="1.5"></circle>
                    <path d="m21 15-5-5L5 21"></path>
                  </svg>
                  <span>Screenshots (${images.length})</span>
                </button>
              </div>
            `
                : ""
            }
          </div>

          <div class="detail-stage-frame game-chamfer">
            <div class="detail-scanline" aria-hidden="true"></div>
            <span class="frame-reticle tl" aria-hidden="true"></span>
            <span class="frame-reticle tr" aria-hidden="true"></span>
            <span class="frame-reticle bl" aria-hidden="true"></span>
            <span class="frame-reticle br" aria-hidden="true"></span>

            ${
              videoInfo && this.activeMediaTab === "video"
                ? videoInfo.type === "youtube"
                  ? `
                <div class="detail-video-wrap">
                  <iframe
                    src="${this.escapeHtml(videoInfo.embedUrl)}"
                    title="${this.escapeHtml(project.title)} Demo Video"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowfullscreen
                    loading="lazy"
                  ></iframe>
                </div>
              `
                  : `
                <div class="detail-video-wrap">
                  <video src="${this.escapeHtml(videoInfo.url)}" controls playsinline preload="metadata"></video>
                </div>
              `
                : `
              <div class="detail-gallery-viewport" id="detail-gallery-viewport">
                <img
                  id="detail-main-img"
                  src="${this.escapeHtml(activeImg.url)}"
                  alt="${this.escapeHtml(activeImg.title || project.title)}"
                />
                <span class="detail-shot-counter" id="detail-shot-counter">
                  CAM ${String(this.currentImageIndex + 1).padStart(2, "0")} / ${String(images.length).padStart(2, "0")}
                </span>
                ${
                  images.length > 1
                    ? `
                  <button type="button" class="detail-nav-arrow prev" id="detail-prev-img" aria-label="Previous screenshot">
                    <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.4">
                      <path d="M15 18l-6-6 6-6"></path>
                    </svg>
                  </button>
                  <button type="button" class="detail-nav-arrow next" id="detail-next-img" aria-label="Next screenshot">
                    <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.4">
                      <path d="M9 18l6-6-6-6"></path>
                    </svg>
                  </button>
                `
                    : ""
                }
                <button type="button" class="detail-zoom-btn" id="detail-zoom-btn" aria-label="Expand screenshot fullscreen">
                  <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.2">
                    <polyline points="15 3 21 3 21 9"></polyline>
                    <polyline points="9 21 3 21 3 15"></polyline>
                    <line x1="21" y1="3" x2="14" y2="10"></line>
                    <line x1="3" y1="21" x2="10" y2="14"></line>
                  </svg>
                  <span>Fullscreen</span>
                </button>
              </div>
              <div class="detail-caption-bar">
                <div class="caption-index" id="detail-caption-index">${String(this.currentImageIndex + 1).padStart(2, "0")}</div>
                <div>
                  <h2 id="detail-img-title">${this.escapeHtml(activeImg.title || project.title)}</h2>
                  <p id="detail-img-desc">${this.escapeHtml(activeImg.desc || "")}</p>
                </div>
              </div>
              ${
                images.length > 1
                  ? `
                <div class="detail-thumbs-row" role="tablist" aria-label="Screenshot thumbnails">
                  ${images
                    .map(
                      (img, i) => `
                    <button
                      type="button"
                      class="detail-thumb-btn ${i === this.currentImageIndex ? "is-active" : ""}"
                      data-thumb-index="${i}"
                      aria-label="View screenshot ${i + 1}"
                    >
                      <img src="${this.escapeHtml(img.url)}" alt="${this.escapeHtml(img.title || `Shot ${i + 1}`)}" loading="lazy" />
                      <span>${String(i + 1).padStart(2, "0")}</span>
                    </button>
                  `,
                    )
                    .join("")}
                </div>
              `
                  : ""
              }
            `
            }
          </div>
        </section>

        <!-- Game-Launcher Dossier Grid -->
        <section class="detail-dossier-grid">
          <article class="detail-panel game-chamfer pointer-glow detail-anim detail-anim-3">
            <div class="stage-section-label">
              <span class="label-tick" aria-hidden="true"></span>
              <span>Mission Brief</span>
            </div>
            <h2 class="detail-panel-title">Key Mechanics &amp; Engineering</h2>
            <ol class="objective-list">
              ${(project.bullets || [])
                .map(
                  (b, i) => `
                <li class="objective-item" style="--b-delay: ${i * 80}ms">
                  <span class="objective-num">${String(i + 1).padStart(2, "0")}</span>
                  <span class="objective-text">${this.escapeHtml(b)}</span>
                </li>
              `,
                )
                .join("")}
            </ol>
          </article>

          <aside class="detail-panel game-chamfer pointer-glow detail-panel-side detail-anim detail-anim-4">
            <div class="stage-section-label">
              <span class="label-tick" aria-hidden="true"></span>
              <span>Loadout</span>
            </div>
            <h2 class="detail-panel-title">Tech Stack</h2>
            <div class="loadout-grid">
              ${(project.stack || [])
                .map(
                  (tech, i) => `
                <div class="loadout-tile" style="--c-delay: ${i * 45}ms">
                  <span class="loadout-dot" aria-hidden="true"></span>
                  <span>${this.escapeHtml(tech)}</span>
                </div>
              `,
                )
                .join("")}
            </div>

            ${
              project.link
                ? `
              <div class="detail-cta-wrap">
                <a
                  href="${this.escapeHtml(project.link)}"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="game-btn-primary game-btn-full"
                >
                  <span>${this.escapeHtml(this.getActionLabel(project.link))}</span>
                  <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true">
                    <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path>
                    <polyline points="15 3 21 3 21 9"></polyline>
                    <line x1="10" y1="14" x2="21" y2="3"></line>
                  </svg>
                </a>
              </div>
            `
                : ""
            }
          </aside>
        </section>

        <!-- Stage Select Prev / Next Footer -->
        <nav class="detail-pagination detail-anim detail-anim-5" aria-label="Adjacent projects">
          <button type="button" class="detail-page-link game-chamfer prev" data-nav-id="${this.escapeHtml(prevProject.id)}">
            <img src="${this.escapeHtml(prevProject.thumbnail)}" alt="" aria-hidden="true" loading="lazy" />
            <div class="detail-page-link-overlay" aria-hidden="true"></div>
            <div class="detail-page-link-text">
              <span class="nav-dir">&larr; Prev Stage</span>
              <span class="nav-title">${this.escapeHtml(prevProject.title)}</span>
            </div>
          </button>

          <button type="button" class="detail-page-link game-chamfer next" data-nav-id="${this.escapeHtml(nextProject.id)}">
            <img src="${this.escapeHtml(nextProject.thumbnail)}" alt="" aria-hidden="true" loading="lazy" />
            <div class="detail-page-link-overlay" aria-hidden="true"></div>
            <div class="detail-page-link-text">
              <span class="nav-dir">Next Stage &rarr;</span>
              <span class="nav-title">${this.escapeHtml(nextProject.title)}</span>
            </div>
          </button>
        </nav>
      </main>

      <!-- Lightbox Overlay -->
      <div class="detail-lightbox" id="detail-lightbox" aria-hidden="true" role="dialog" aria-modal="true" aria-label="Expanded screenshot viewer">
        <button type="button" class="detail-lightbox-close" id="detail-lightbox-close" aria-label="Close expanded screenshot">
          <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true">
            <line x1="18" y1="6" x2="6" y2="18"></line>
            <line x1="6" y1="6" x2="18" y2="18"></line>
          </svg>
        </button>
        <img id="detail-lightbox-img" src="" alt="Expanded project screenshot" />
      </div>
    `;

    this.bindEvents();
  }

  handleScroll() {
    const bar = this.rootEl?.querySelector("#detail-scroll-progress");
    if (!bar) return;
    const maxScroll = Math.max(
      1,
      document.documentElement.scrollHeight - window.innerHeight,
    );
    const pct = Math.min(1, Math.max(0, window.scrollY / maxScroll));
    bar.style.transform = `scaleX(${pct})`;
  }

  handlePointerMove(e) {
    // Subtle key-art parallax shift
    const heroArt = this.rootEl?.querySelector("#game-hero-art");
    if (heroArt) {
      const nx = (e.clientX / Math.max(1, window.innerWidth) - 0.5) * -18;
      const ny = (e.clientY / Math.max(1, window.innerHeight) - 0.5) * -10;
      heroArt.style.transform = `translate3d(${nx}px, ${ny}px, 0) scale(1.06)`;
    }

    // Subtle cursor spotlight on chamfered dossier panels
    this.rootEl?.querySelectorAll(".pointer-glow").forEach((panel) => {
      const rect = panel.getBoundingClientRect();
      panel.style.setProperty("--mx", `${e.clientX - rect.left}px`);
      panel.style.setProperty("--my", `${e.clientY - rect.top}px`);
    });
  }

  initShader() {
    const host = this.rootEl.querySelector("#detail-shader-host");
    if (!host || !this.currentProject) return;

    if (this.shaderBg) {
      this.shaderBg.destroy();
      this.shaderBg = null;
    }

    this.shaderBg = new ProjectsShaderBg(host, {
      accentHex: this.currentProject.color ?? 0xf5a962,
      intensity: 1.05,
    });
    this.shaderBg.init();
  }

  updateGalleryImage(index) {
    if (!this.currentProject) return;
    const images = this.currentProject.images || [];
    if (!images.length) return;

    this.currentImageIndex =
      ((index % images.length) + images.length) % images.length;
    const current = images[this.currentImageIndex];

    const imgEl = this.rootEl.querySelector("#detail-main-img");
    const counterEl = this.rootEl.querySelector("#detail-shot-counter");
    const capIdxEl = this.rootEl.querySelector("#detail-caption-index");
    const titleEl = this.rootEl.querySelector("#detail-img-title");
    const descEl = this.rootEl.querySelector("#detail-img-desc");

    if (imgEl) {
      imgEl.style.opacity = "0.2";
      imgEl.style.transform = "scale(0.985)";
      setTimeout(() => {
        imgEl.src = current.url;
        imgEl.alt = current.title || this.currentProject.title;
        imgEl.style.opacity = "1";
        imgEl.style.transform = "scale(1)";
      }, 90);
    }

    if (counterEl) {
      counterEl.textContent = `CAM ${String(this.currentImageIndex + 1).padStart(2, "0")} / ${String(images.length).padStart(2, "0")}`;
    }
    if (capIdxEl) {
      capIdxEl.textContent = String(this.currentImageIndex + 1).padStart(
        2,
        "0",
      );
    }
    if (titleEl) {
      titleEl.textContent = current.title || this.currentProject.title;
    }
    if (descEl) {
      descEl.textContent = current.desc || "";
    }

    this.rootEl.querySelectorAll(".detail-thumb-btn").forEach((btn, i) => {
      btn.classList.toggle("is-active", i === this.currentImageIndex);
    });

    if (this.isLightboxOpen) {
      const lbImg = this.rootEl.querySelector("#detail-lightbox-img");
      if (lbImg) lbImg.src = current.url;
    }
  }

  openLightbox() {
    if (!this.currentProject) return;
    const images = this.currentProject.images || [];
    const current = images[this.currentImageIndex];
    if (!current) return;

    const lb = this.rootEl.querySelector("#detail-lightbox");
    const lbImg = this.rootEl.querySelector("#detail-lightbox-img");
    if (!lb || !lbImg) return;

    lbImg.src = current.url;
    lbImg.alt = current.title || this.currentProject.title;
    lb.classList.add("is-open");
    lb.setAttribute("aria-hidden", "false");
    this.isLightboxOpen = true;
  }

  closeLightbox() {
    const lb = this.rootEl.querySelector("#detail-lightbox");
    if (!lb) return;
    lb.classList.remove("is-open");
    lb.setAttribute("aria-hidden", "true");
    this.isLightboxOpen = false;
  }

  bindEvents() {
    const backBtn = this.rootEl.querySelector("#detail-back-btn");
    if (backBtn) {
      backBtn.addEventListener("click", () => {
        if (typeof this.onBack === "function") {
          this.onBack();
        }
      });
    }

    const jumpMediaBtn = this.rootEl.querySelector("#hero-jump-media");
    if (jumpMediaBtn) {
      jumpMediaBtn.addEventListener("click", () => {
        const stage = this.rootEl.querySelector("#detail-media-stage");
        if (stage) {
          stage.scrollIntoView({ behavior: "smooth", block: "start" });
        }
      });
    }

    this.rootEl.querySelectorAll(".js-detail-explore-world").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (typeof this.onExploreWorld === "function") {
          this.onExploreWorld();
        }
      });
    });

    // Trailer / Screenshots tab switch
    this.rootEl.querySelectorAll(".detail-media-tab").forEach((tab) => {
      tab.addEventListener("click", () => {
        const nextTab = tab.getAttribute("data-tab");
        if (!nextTab || nextTab === this.activeMediaTab) return;
        this.activeMediaTab = nextTab;
        const shader = this.shaderBg;
        this.shaderBg = null;
        this.render();
        this.shaderBg = shader;
        const host = this.rootEl.querySelector("#detail-shader-host");
        if (shader && shader.app && shader.app.canvas && host) {
          host.appendChild(shader.app.canvas);
        }
      });
    });

    const prevImgBtn = this.rootEl.querySelector("#detail-prev-img");
    const nextImgBtn = this.rootEl.querySelector("#detail-next-img");
    if (prevImgBtn) {
      prevImgBtn.addEventListener("click", () =>
        this.updateGalleryImage(this.currentImageIndex - 1),
      );
    }
    if (nextImgBtn) {
      nextImgBtn.addEventListener("click", () =>
        this.updateGalleryImage(this.currentImageIndex + 1),
      );
    }
    this.rootEl.querySelectorAll(".detail-thumb-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const idx = parseInt(btn.getAttribute("data-thumb-index") || "0", 10);
        this.updateGalleryImage(idx);
      });
    });

    const zoomBtn = this.rootEl.querySelector("#detail-zoom-btn");
    const mainImg = this.rootEl.querySelector("#detail-main-img");
    const lb = this.rootEl.querySelector("#detail-lightbox");
    const lbClose = this.rootEl.querySelector("#detail-lightbox-close");
    if (zoomBtn) zoomBtn.addEventListener("click", () => this.openLightbox());
    if (mainImg) mainImg.addEventListener("click", () => this.openLightbox());
    if (lbClose) lbClose.addEventListener("click", () => this.closeLightbox());
    if (lb) {
      lb.addEventListener("click", (e) => {
        if (e.target === lb) this.closeLightbox();
      });
    }

    this.rootEl.querySelectorAll(".detail-page-link").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.getAttribute("data-nav-id");
        if (id && typeof this.onNavigateProject === "function") {
          this.onNavigateProject(id);
        }
      });
    });
  }

  handleKeyDown(e) {
    if (this.isLightboxOpen) {
      if (e.key === "Escape") {
        this.closeLightbox();
        return;
      }
      if (e.key === "ArrowLeft") {
        this.updateGalleryImage(this.currentImageIndex - 1);
      } else if (e.key === "ArrowRight") {
        this.updateGalleryImage(this.currentImageIndex + 1);
      }
      return;
    }

    if (e.key === "Escape" && typeof this.onBack === "function") {
      this.onBack();
    } else if (this.activeMediaTab === "screenshots") {
      if (e.key === "ArrowLeft") {
        this.updateGalleryImage(this.currentImageIndex - 1);
      } else if (e.key === "ArrowRight") {
        this.updateGalleryImage(this.currentImageIndex + 1);
      }
    }
  }

  pauseShader() {
    if (this.shaderBg) this.shaderBg.pause();
  }

  resumeShader() {
    if (this.shaderBg) this.shaderBg.resume();
  }

  unmount() {
    window.removeEventListener("keydown", this.handleKeyDown);
    window.removeEventListener("pointermove", this.handlePointerMove);
    window.removeEventListener("scroll", this.handleScroll);
    if (this.shaderBg) {
      this.shaderBg.destroy();
      this.shaderBg = null;
    }
    this.isLightboxOpen = false;
    if (this.rootEl) {
      this.rootEl.innerHTML = "";
    }
  }
}
