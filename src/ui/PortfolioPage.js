import { PORTFOLIO } from "../data/portfolio";
import { ProjectsShaderBg } from "../scene/ProjectsShaderBg";

/**
 * PortfolioPage
 * Renders the scroll-first Atmospheric Dusk web portfolio directly from
 * src/data/portfolio.js as a single source of truth.
 */
export class PortfolioPage {
  constructor(rootEl, { onExploreWorld, onOpenProject } = {}) {
    this.rootEl = rootEl;
    this.onExploreWorld = onExploreWorld;
    this.onOpenProject = onOpenProject;
    this.activeFilter = "ALL";
    this.quoteIndex = 0;
    this.toastTimer = null;
    this.projectsShader = null;
    this.experienceShader = null;
    this.projectObserver = null;
    this.experienceObserver = null;
    this.projectScrollHandler = null;
    this.activeStationIndex = -1;
  }

  toCssHex(color) {
    if (!color) return "#f5a962";
    if (typeof color === "number") {
      return `#${color.toString(16).padStart(6, "0")}`;
    }
    return color;
  }

  escapeHtml(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  render() {
    if (!this.rootEl) return;

    const { about, skills, experience, education, projects, contact, resume } =
      PORTFOLIO;
    const currentJob = experience.jobs[0];

    this.rootEl.innerHTML = `
      <!-- Subtle warm twilight grain overlay -->
      <div class="dusk-grain" aria-hidden="true"></div>

      <!-- Sticky Minimal Header -->
      <header class="site-header" id="site-header">
        <div class="site-header-inner">
          <a href="#top" class="brand-mark" aria-label="Gaurav Kumar Singh — Home">
            <span class="brand-lantern" aria-hidden="true"></span>
            <span class="brand-text">Gaurav Kumar Singh</span>
          </a>

          <nav class="header-nav" aria-label="Primary navigation">
            <a href="#projects">Projects</a>
            <a href="#experience">Experience</a>
            <a href="#about">About</a>
            <a href="#skills">Skills</a>
            <a href="#education">Education</a>
            <a href="#contact">Contact</a>
          </nav>

          <div class="header-actions">
            <button type="button" class="btn-explore-pill js-explore-world">
              <span class="explore-spark" aria-hidden="true"></span>
              <span>Explore World</span>
            </button>
            <button
              type="button"
              class="mobile-nav-toggle"
              id="mobile-nav-toggle"
              aria-label="Toggle navigation menu"
              aria-expanded="false"
              aria-controls="mobile-drawer"
            >
              <span></span><span></span>
            </button>
          </div>
        </div>

        <div class="mobile-drawer" id="mobile-drawer" hidden>
          <a href="#projects">Projects</a>
          <a href="#experience">Experience</a>
          <a href="#about">About</a>
          <a href="#skills">Skills</a>
          <a href="#education">Education</a>
          <a href="#contact">Contact</a>
          ${resume ? `<a href="${this.escapeHtml(resume)}" target="_blank" rel="noopener noreferrer">Resume &nearr;</a>` : ""}
          <button type="button" class="btn-primary btn-full js-explore-world">
            Explore Interactive World
          </button>
        </div>
      </header>

      <main id="top">
        <!-- HERO with Live PixiJS Dusk Skyline Backdrop -->
        <section class="hero-section" aria-label="Introduction">
          <div class="hero-canvas-host" id="hero-canvas-host" aria-hidden="true"></div>
          <div class="hero-scrim" aria-hidden="true"></div>

          <div class="hero-inner container">
            <div class="hero-status-pill">
              <span class="status-dot" aria-hidden="true"></span>
              <span>${this.escapeHtml(currentJob.role)} @ ${this.escapeHtml(currentJob.company)}</span>
            </div>

            <h1 class="hero-title">${this.escapeHtml(about.fullName)}</h1>
            <p class="hero-subtitle">${this.escapeHtml(about.role)}</p>
            <p class="hero-summary">${this.escapeHtml(about.summary)}</p>

            <div class="hero-ctas">
              <a href="#projects" class="btn-primary">
                <span>View Projects</span>
                <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <path d="M5 12h14"></path>
                  <path d="m12 5 7 7-7 7"></path>
                </svg>
              </a>
              <button type="button" class="btn-secondary js-explore-world">
                <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <polygon points="5 3 19 12 5 21 5 3"></polygon>
                </svg>
                <span>Explore World</span>
              </button>
              ${
                resume
                  ? `
                <a
                  href="${this.escapeHtml(resume)}"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="btn-secondary btn-resume"
                >
                  <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
                    <polyline points="14 2 14 8 20 8"></polyline>
                    <line x1="16" y1="13" x2="8" y2="13"></line>
                    <line x1="16" y1="17" x2="8" y2="17"></line>
                  </svg>
                  <span>Resume</span>
                </a>
              `
                  : ""
              }
            </div>
          </div>

          <a href="#projects" class="hero-scroll-cue" aria-label="Scroll to selected projects">
            <span class="scroll-cue-line" aria-hidden="true"></span>
            <span>Scroll</span>
          </a>
        </section>

        <!-- SELECTED PROJECTS (Full-Bleed Edge-to-Edge + Live GLSL Shader) -->
        <section class="portfolio-section projects-fullbleed-section" id="projects">
          <div class="projects-shader-host" id="projects-shader-host" aria-hidden="true"></div>
          <div class="projects-section-scrim" aria-hidden="true"></div>

          <div class="projects-fullbleed-inner">
            <div class="section-head projects-fullbleed-head reveal">
              <div>
                <p class="section-eyebrow">Selected work</p>
                <h2 class="section-title">${this.escapeHtml(projects.title)}</h2>
              </div>
              <div class="filter-bar" role="tablist" aria-label="Filter projects by stack">
                <button type="button" class="filter-pill is-active" data-filter="ALL" role="tab" aria-selected="true">
                  All (${projects.list.length})
                </button>
                <button type="button" class="filter-pill" data-filter="UNITY" role="tab" aria-selected="false">
                  Unity
                </button>
                <button type="button" class="filter-pill" data-filter="MERN" role="tab" aria-selected="false">
                  MERN
                </button>
              </div>
            </div>

            <div class="projects-fullbleed-grid" id="projects-grid"></div>
          </div>
        </section>

        <!-- EXPERIENCE (Center Metro Line + Live GLSL Shader + Cursor-Loaded Stations) -->
        <section class="portfolio-section metro-section" id="experience">
          <div class="experience-shader-host" id="experience-shader-host" aria-hidden="true"></div>
          <div class="projects-section-scrim" aria-hidden="true"></div>

          <div class="metro-inner">
            <div class="section-head metro-head reveal">
              <div>
                <p class="section-eyebrow">Career journey</p>
                <h2 class="section-title">${this.escapeHtml(experience.title)}</h2>
              </div>
              <p class="metro-hint" id="metro-hint">
                <span class="metro-hint-dot" aria-hidden="true"></span>
                <span>Hover or select a station stop to board details</span>
              </p>
            </div>

            <div class="metro-timeline" id="metro-timeline">
              <!-- Center Vertical Metro Track & Animated 3D Train -->
              <div class="metro-rail" aria-hidden="true">
                <div class="metro-rail-ties"></div>
                <div class="metro-rail-fill" id="metro-rail-fill"></div>
                <div class="metro-train" id="metro-train">
                  <div class="train-sprite-wrap">
                    <img
                      src="./assets/metro-train.jpg"
                      alt=""
                      class="train-3d-sprite"
                      decoding="async"
                    />
                  </div>
                  <div class="train-beam"></div>
                  <div class="train-dock-glow"></div>
                </div>
              </div>

              <ol class="metro-stops" id="metro-stops">
                ${experience.jobs
                  .map((job, idx) => {
                    const side = idx % 2 === 0 ? "is-left" : "is-right";
                    const accent = this.toCssHex(job.color);
                    return `
                  <li
                    class="metro-stop ${side} ${idx % 2 === 0 ? "enter-from-left" : "enter-from-right"}"
                    data-station-index="${idx}"
                    data-station-accent="${this.escapeHtml(accent)}"
                    style="--station-accent: ${this.escapeHtml(accent)}"
                  >
                    <button
                      type="button"
                      class="metro-station-node"
                      aria-label="Inspect ${this.escapeHtml(job.role)} at ${this.escapeHtml(job.company)}"
                      aria-expanded="false"
                    >
                      <span class="node-pulse" aria-hidden="true"></span>
                      <span class="node-core" aria-hidden="true"></span>
                      <span class="node-code">${String(idx + 1).padStart(2, "0")}</span>
                    </button>

                    <article class="metro-card game-chamfer" tabindex="0" role="button" aria-expanded="false">
                      <span class="hud-corner tl" aria-hidden="true"></span>
                      <span class="hud-corner tr" aria-hidden="true"></span>
                      <span class="hud-corner bl" aria-hidden="true"></span>
                      <span class="hud-corner br" aria-hidden="true"></span>

                      <div class="metro-card-head">
                        <div class="timeline-meta-row">
                          <span class="meta-period">${this.escapeHtml(job.period)}</span>
                          <span class="meta-status ${idx === 0 ? "is-current" : ""}">${this.escapeHtml(job.status)}</span>
                        </div>
                        <h3 class="timeline-role">${this.escapeHtml(job.role)}</h3>
                        <p class="timeline-company">${this.escapeHtml(job.company)} <span class="company-sep">&bull;</span> ${this.escapeHtml(job.tech)}</p>
                        <span class="metro-expand-cue" aria-hidden="true">
                          <span class="cue-text">Inspect stop</span>
                          <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2">
                            <path d="m6 9 6 6 6-6"></path>
                          </svg>
                        </span>
                      </div>

                      <div class="metro-card-drawer">
                        <div class="metro-card-drawer-inner">
                          <ul class="metro-bullets">
                            ${job.bullets.map((b) => `<li>${this.escapeHtml(b)}</li>`).join("")}
                          </ul>
                          <div class="chip-row">
                            ${job.stack.map((s) => `<span class="soft-chip">${this.escapeHtml(s)}</span>`).join("")}
                          </div>
                        </div>
                      </div>
                    </article>
                  </li>
                `;
                  })
                  .join("")}
              </ol>
            </div>
          </div>
        </section>

        <!-- ABOUT -->
        <section class="portfolio-section" id="about">
          <div class="container">
            <div class="section-head reveal">
              <div>
                <p class="section-eyebrow">Studio notes</p>
                <h2 class="section-title">${this.escapeHtml(about.title)}</h2>
              </div>
            </div>

            <div class="about-grid">
              <div class="about-prose reveal">
                ${about.html}
              </div>

              <aside class="about-card reveal" style="--delay: 90ms">
                <dl class="quick-facts">
                  <div>
                    <dt>Location</dt>
                    <dd>${this.escapeHtml(about.location)}</dd>
                  </div>
                  <div>
                    <dt>Current Role</dt>
                    <dd>${this.escapeHtml(currentJob.role)}</dd>
                  </div>
                  <div>
                    <dt>Studio</dt>
                    <dd>${this.escapeHtml(currentJob.company)}</dd>
                  </div>
                  <div>
                    <dt>Degree</dt>
                    <dd>B.Tech CSE (2025)</dd>
                  </div>
                </dl>

                <div class="quote-box">
                  <p class="quote-label">From the Studio</p>
                  <blockquote id="studio-quote">&ldquo;${this.escapeHtml(about.quotes[0])}&rdquo;</blockquote>
                  <button type="button" class="quote-next-btn" id="quote-next-btn">
                    Next note &rarr;
                  </button>
                </div>
              </aside>
            </div>
          </div>
        </section>

        <!-- SKILLS -->
        <section class="portfolio-section section-tinted" id="skills">
          <div class="container">
            <div class="section-head reveal">
              <div>
                <p class="section-eyebrow">Toolkit</p>
                <h2 class="section-title">${this.escapeHtml(skills.title)}</h2>
              </div>
              <p class="section-hint">Select or hover a skill to inspect how I use it.</p>
            </div>

            <div class="skill-detail-bar reveal" id="skill-detail-bar" aria-live="polite">
              <span class="skill-detail-name" id="skill-detail-name">${this.escapeHtml(skills.groups[0].nodes[0].name)}</span>
              <span class="skill-detail-desc" id="skill-detail-desc">${this.escapeHtml(skills.groups[0].nodes[0].desc)}</span>
            </div>

            <div class="skills-grid">
              ${skills.groups
                .map(
                  (group, gIdx) => `
                <div class="skill-group-card reveal" style="--delay: ${gIdx * 55}ms">
                  <h3 class="skill-group-title">${this.escapeHtml(group.category)}</h3>
                  <div class="skill-chip-list">
                    ${group.nodes
                      .map(
                        (node, nIdx) => `
                      <button
                        type="button"
                        class="skill-node-btn ${gIdx === 0 && nIdx === 0 ? "is-selected" : ""}"
                        data-skill-name="${this.escapeHtml(node.name)}"
                        data-skill-desc="${this.escapeHtml(node.desc)}"
                      >
                        ${this.escapeHtml(node.name)}
                      </button>
                    `,
                      )
                      .join("")}
                  </div>
                </div>
              `,
                )
                .join("")}
            </div>
          </div>
        </section>

        <!-- EDUCATION & CERTIFICATES -->
        <section class="portfolio-section" id="education">
          <div class="container">
            <div class="section-head reveal">
              <div>
                <p class="section-eyebrow">Foundations</p>
                <h2 class="section-title">Education &amp; Certificates</h2>
              </div>
            </div>

            <div class="edu-grid">
              <article class="edu-card edu-degree-card reveal">
                <div class="edu-card-meta">
                  <span class="meta-period">${this.escapeHtml(education.degree.period)}</span>
                  <span class="meta-score">${this.escapeHtml(education.degree.score)}</span>
                </div>
                <h3 class="edu-title">${this.escapeHtml(education.degree.title)}</h3>
                <p class="edu-institution">${this.escapeHtml(education.degree.university)}</p>
                <p class="edu-desc">${this.escapeHtml(education.degree.desc)}</p>

                <h4 class="edu-subhead">Relevant Coursework</h4>
                <div class="coursework-grid">
                  ${education.coursework
                    .map(
                      (c) => `
                    <div class="coursework-pill" title="${this.escapeHtml(c.desc)}">
                      <span class="cw-tag">${this.escapeHtml(c.tag)}</span>
                      <span class="cw-name">${this.escapeHtml(c.name)}</span>
                    </div>
                  `,
                    )
                    .join("")}
                </div>
              </article>

              <div class="certs-column">
                ${education.certificates
                  .map(
                    (cert, idx) => `
                  <article class="edu-card cert-card reveal" style="--delay: ${(idx + 1) * 70}ms">
                    <div class="edu-card-meta">
                      <span class="cert-eyebrow">Certificate</span>
                      <span class="meta-period">${this.escapeHtml(cert.period)}</span>
                    </div>
                    <h3 class="cert-title">${this.escapeHtml(cert.title)}</h3>
                    <p class="edu-institution">${this.escapeHtml(cert.issuer)}</p>
                    <p class="edu-desc">${this.escapeHtml(cert.desc)}</p>
                  </article>
                `,
                  )
                  .join("")}
              </div>
            </div>
          </div>
        </section>

        <!-- CONTACT -->
        <section class="portfolio-section contact-section" id="contact">
          <div class="container">
            <div class="contact-card reveal">
              <div class="contact-glow" aria-hidden="true"></div>
              <div class="contact-content">
                <p class="section-eyebrow">Get in touch</p>
                <h2 class="contact-title">${this.escapeHtml(contact.title)}</h2>
                <p class="contact-lead">
                  Reach out about Unity games, interactive PixiJS experiences, or full-stack builds &mdash; always happy to talk shop.
                </p>

                <div class="contact-actions">
                  <button type="button" class="btn-primary" id="copy-email-btn" data-email="${this.escapeHtml(contact.email)}">
                    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                      <rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect>
                      <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>
                    </svg>
                    <span>Copy ${this.escapeHtml(contact.email)}</span>
                  </button>
                  <a href="mailto:${this.escapeHtml(contact.email)}" class="btn-secondary">
                    Send Email
                  </a>
                  ${
                    resume
                      ? `
                    <a
                      href="${this.escapeHtml(resume)}"
                      target="_blank"
                      rel="noopener noreferrer"
                      class="btn-secondary btn-resume"
                    >
                      <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
                        <polyline points="14 2 14 8 20 8"></polyline>
                        <line x1="16" y1="13" x2="8" y2="13"></line>
                        <line x1="16" y1="17" x2="8" y2="17"></line>
                      </svg>
                      <span>View Resume</span>
                    </a>
                  `
                      : ""
                  }
                </div>

                <div class="contact-details-row">
                  <div class="contact-detail">
                    <span class="detail-label">Phone</span>
                    <a href="tel:${this.escapeHtml(contact.phone.replace(/\s+/g, ""))}">${this.escapeHtml(contact.phone)}</a>
                  </div>
                  <div class="contact-detail">
                    <span class="detail-label">Location</span>
                    <span>${this.escapeHtml(contact.location)}</span>
                  </div>
                  ${contact.socials
                    .map(
                      (s) => `
                    <div class="contact-detail">
                      <span class="detail-label">${this.escapeHtml(s.name)}</span>
                      <a href="${this.escapeHtml(s.url)}" target="_blank" rel="noopener noreferrer">${this.escapeHtml(s.handle)} &nearr;</a>
                    </div>
                  `,
                    )
                    .join("")}
                </div>
              </div>

              <div class="contact-world-callout">
                <p class="callout-label">Want the scenic route?</p>
                <button type="button" class="callout-link js-explore-world">
                  Or walk around the interactive world &rarr;
                </button>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer class="site-footer">
        <div class="container footer-inner">
          <span>&copy; ${new Date().getFullYear()} ${this.escapeHtml(about.fullName)}</span>
          <span class="footer-note">Built with PixiJS &amp; Vite</span>
        </div>
      </footer>

      <div class="dusk-toast" id="dusk-toast" role="status" aria-live="polite"></div>
    `;

    this.renderProjects();
    this.initProjectsShader();
    this.initExperienceMetro();
    this.bindEvents();
    this.setupScrollReveal();
  }

  initProjectsShader() {
    const host = this.rootEl.querySelector("#projects-shader-host");
    const section = this.rootEl.querySelector("#projects");
    if (!host || !section) return;

    this.projectsShader = new ProjectsShaderBg(host, {
      accentHex: 0xf5a962,
      intensity: 0.9,
    });
    this.projectsShader.init();

    // Update shader scroll drift smoothly while browsing Projects
    const onScroll = () => {
      if (!this.projectsShader) return;
      const rect = section.getBoundingClientRect();
      const progress =
        (window.innerHeight - rect.top) /
        Math.max(1, window.innerHeight + rect.height);
      this.projectsShader.setScroll(progress);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    // Pause shader GPU work when scrolled far away from Projects
    if (window.IntersectionObserver) {
      const visObserver = new window.IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (!this.projectsShader) return;
            if (entry.isIntersecting) {
              this.projectsShader.resume();
            } else {
              this.projectsShader.pause();
            }
          });
        },
        { rootMargin: "120px 0px" },
      );
      visObserver.observe(section);
    }
  }

  initExperienceMetro() {
    const host = this.rootEl.querySelector("#experience-shader-host");
    const section = this.rootEl.querySelector("#experience");
    const timeline = this.rootEl.querySelector("#metro-timeline");
    const train = this.rootEl.querySelector("#metro-train");
    const railFill = this.rootEl.querySelector("#metro-rail-fill");
    const stops = this.rootEl.querySelectorAll(".metro-stop");
    if (!section || !timeline || !stops.length) return;

    // 1. Live tinted GLSL shader backdrop behind Experience
    if (host) {
      this.experienceShader = new ProjectsShaderBg(host, {
        accentHex: 0x3ecf8e,
        intensity: 0.85,
      });
      this.experienceShader.init();

      if (window.IntersectionObserver) {
        const shaderObs = new window.IntersectionObserver(
          (entries) => {
            entries.forEach((entry) => {
              if (!this.experienceShader) return;
              if (entry.isIntersecting) {
                this.experienceShader.resume();
              } else {
                this.experienceShader.pause();
              }
            });
          },
          { rootMargin: "120px 0px" },
        );
        shaderObs.observe(section);
      }
    }

    // 2. Real smooth cruise-and-brake physics loop for the 3D metro train
    const metroState = {
      y: 74,
      targetY: 74,
      vel: 0,
      lastTime: performance.now(),
      arrived: true,
      rafId: null,
      isVisible: true,
    };

    const setTrainPosition = (y) => {
      if (!train) return;
      train.style.transform = `translate3d(-50%, ${y - 68}px, 0)`;
      if (railFill) {
        const tlHeight = Math.max(1, timeline.offsetHeight || 600);
        const pct = Math.max(0, Math.min(100, (y / tlHeight) * 100));
        railFill.style.height = `${pct}%`;
      }
    };

    const tickMetro = (now) => {
      if (!metroState.isVisible) {
        metroState.rafId = null;
        return;
      }

      const dt = Math.min(
        0.05,
        Math.max(0.001, (now - metroState.lastTime) / 1000),
      );
      metroState.lastTime = now;

      const dist = metroState.targetY - metroState.y;
      const absDist = Math.abs(dist);

      if (absDist < 0.8 && Math.abs(metroState.vel) < 6) {
        metroState.y = metroState.targetY;
        metroState.vel = 0;
        if (!metroState.arrived) {
          metroState.arrived = true;
          if (train) {
            train.classList.remove("is-moving", "is-reversing");
            train.classList.add("is-arrived");
          }
        }
      } else {
        metroState.arrived = false;
        const dir = dist >= 0 ? 1 : -1;
        // Slow, realistic commuter metro pacing (px/s) with gentle braking curve
        const maxSpeed = 240;
        const brakeRadius = 150;
        const desiredSpeed =
          absDist < brakeRadius
            ? maxSpeed * Math.max(0.14, absDist / brakeRadius)
            : maxSpeed;
        const targetVel = dir * desiredSpeed;
        // Smooth inertia so start-up & arrival feel weighted like a real train
        const accel = absDist < brakeRadius ? 4.2 : 2.8;
        metroState.vel +=
          (targetVel - metroState.vel) * Math.min(1, accel * dt);
        metroState.y += metroState.vel * dt;

        // Avoid overshooting the destination platform
        if (
          (dir > 0 && metroState.y > metroState.targetY) ||
          (dir < 0 && metroState.y < metroState.targetY)
        ) {
          metroState.y = metroState.targetY;
          metroState.vel *= 0.25;
        }

        if (train) {
          train.classList.add("is-moving");
          train.classList.remove("is-arrived");
          train.classList.toggle("is-reversing", dir < 0);
        }
      }

      setTrainPosition(metroState.y);
      metroState.rafId = window.requestAnimationFrame(tickMetro);
    };

    const ensureMetroLoop = () => {
      if (metroState.rafId == null && metroState.isVisible) {
        metroState.lastTime = performance.now();
        metroState.rafId = window.requestAnimationFrame(tickMetro);
      }
    };

    const moveTrainToStop = (stopEl) => {
      if (!stopEl || !train) return;
      const node = stopEl.querySelector(".metro-station-node");
      if (!node) return;
      const tlRect = timeline.getBoundingClientRect();
      const nodeRect = node.getBoundingClientRect();
      metroState.targetY = nodeRect.top - tlRect.top + nodeRect.height / 2;
      ensureMetroLoop();
    };

    // Pause physics loop when section is off-screen
    if (window.IntersectionObserver) {
      const loopObs = new window.IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            metroState.isVisible = entry.isIntersecting;
            if (entry.isIntersecting) {
              ensureMetroLoop();
            }
          });
        },
        { rootMargin: "220px 0px" },
      );
      loopObs.observe(section);
    }

    const setActiveStation = (idx) => {
      if (this.activeStationIndex === idx) return;
      this.activeStationIndex = idx;

      stops.forEach((stop, i) => {
        const active = i === idx;
        stop.classList.toggle("is-active", active);
        const card = stop.querySelector(".metro-card");
        const nodeBtn = stop.querySelector(".metro-station-node");
        if (card) card.setAttribute("aria-expanded", String(active));
        if (nodeBtn) nodeBtn.setAttribute("aria-expanded", String(active));
      });

      if (idx >= 0 && stops[idx]) {
        const activeStop = stops[idx];
        const accent = activeStop.getAttribute("data-station-accent");
        if (accent && this.experienceShader) {
          this.experienceShader.setAccent(accent);
        }
        if (accent) {
          timeline.style.setProperty("--metro-accent", accent);
        }
        // Recalculate target once drawer expands so the train parks precisely at the stop
        moveTrainToStop(activeStop);
        setTimeout(() => {
          if (this.activeStationIndex === idx) moveTrainToStop(activeStop);
        }, 320);
      }
    };

    // 3. Hover / Focus / Click reveals experience only where cursor is
    stops.forEach((stop, idx) => {
      const card = stop.querySelector(".metro-card");
      const nodeBtn = stop.querySelector(".metro-station-node");

      stop.addEventListener("pointerenter", () => setActiveStation(idx));
      if (card) {
        card.addEventListener("focus", () => setActiveStation(idx));
        card.addEventListener("click", () => {
          setActiveStation(this.activeStationIndex === idx ? -1 : idx);
        });
        card.addEventListener("keydown", (e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            setActiveStation(this.activeStationIndex === idx ? -1 : idx);
          }
        });
      }
      if (nodeBtn) {
        nodeBtn.addEventListener("click", (e) => {
          e.stopPropagation();
          setActiveStation(this.activeStationIndex === idx ? -1 : idx);
        });
      }
    });

    // Clear active station when pointer leaves entire timeline
    timeline.addEventListener("pointerleave", () => {
      setActiveStation(-1);
    });

    // 4. Scroll-driven gentle metro travel when no station is hovered
    const onScroll = () => {
      const rect = section.getBoundingClientRect();
      const progress = Math.max(
        0,
        Math.min(
          1,
          (window.innerHeight * 0.55 - rect.top) / Math.max(1, rect.height),
        ),
      );

      if (this.experienceShader) {
        this.experienceShader.setScroll(progress);
      }

      if (this.activeStationIndex === -1 && train) {
        const tlHeight = timeline.offsetHeight || 600;
        metroState.targetY = Math.max(
          74,
          Math.min(tlHeight - 74, progress * tlHeight),
        );
        ensureMetroLoop();
      }
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    setTrainPosition(metroState.y);
    onScroll();
    ensureMetroLoop();

    // 5. Hysteresis-based layout-geometry entrance (immune to transform feedback loops)
    const prefersReduced =
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReduced) {
      stops.forEach((s) => s.classList.add("is-locked"));
    } else {
      const updateStopsLock = () => {
        const tlRect = timeline.getBoundingClientRect();
        const vh = window.innerHeight || 800;

        stops.forEach((stop) => {
          const layoutTop = tlRect.top + stop.offsetTop;
          const layoutBottom = layoutTop + stop.offsetHeight;
          const isLocked = stop.classList.contains("is-locked");

          if (!isLocked) {
            if (layoutTop < vh - 70 && layoutBottom > 40) {
              stop.classList.add("is-locked");
            }
          } else if (layoutBottom < -60 || layoutTop > vh + 60) {
            stop.classList.remove("is-locked");
          }
        });
      };

      window.addEventListener("scroll", updateStopsLock, { passive: true });
      window.addEventListener("resize", updateStopsLock, { passive: true });
      updateStopsLock();
    }
  }

  pauseShaders() {
    if (this.projectsShader) this.projectsShader.pause();
    if (this.experienceShader) this.experienceShader.pause();
  }

  resumeShaders() {
    if (this.projectsShader) this.projectsShader.resume();
    if (this.experienceShader) this.experienceShader.resume();
  }

  getEntranceDirection(idx, total) {
    // Last card when odd count (e.g. 5th card) rises dramatically from bottom
    if (idx === total - 1 && total % 2 === 1 && total > 1) {
      return "enter-from-bottom";
    }
    return idx % 2 === 0 ? "enter-from-left" : "enter-from-right";
  }

  renderProjects() {
    const grid = this.rootEl.querySelector("#projects-grid");
    if (!grid) return;

    if (this.projectObserver) {
      this.projectObserver.disconnect();
      this.projectObserver = null;
    }
    if (this.projectScrollHandler) {
      window.removeEventListener("scroll", this.projectScrollHandler);
      window.removeEventListener("resize", this.projectScrollHandler);
      this.projectScrollHandler = null;
    }

    const all = PORTFOLIO.projects.list;
    const filtered =
      this.activeFilter === "ALL"
        ? all
        : all.filter(
            (p) => (p.engine || "").toUpperCase() === this.activeFilter,
          );

    // Put the flagship Dungeon Generator first when showing All or Unity
    const ordered = [...filtered].sort((a, b) => {
      const aFeatured = a.id === "procedural-modular-dungeon-generator" ? 0 : 1;
      const bFeatured = b.id === "procedural-modular-dungeon-generator" ? 0 : 1;
      return aFeatured - bFeatured;
    });

    grid.innerHTML = ordered
      .map((proj, idx) => {
        const isLastWide =
          idx === ordered.length - 1 &&
          ordered.length % 2 === 1 &&
          ordered.length > 1;
        const dirClass = this.getEntranceDirection(idx, ordered.length);
        const accent = this.toCssHex(proj.color);
        const summary = proj.bullets?.[0] || "";
        const imgCount = Array.isArray(proj.images) ? proj.images.length : 1;
        const hasVideo = Boolean(
          proj.video ||
          (proj.link &&
            (proj.link.includes("youtu.be") ||
              proj.link.includes("youtube.com"))),
        );
        const maxChips = isLastWide ? 6 : 4;

        return `
          <article
            class="project-card game-card ${isLastWide ? "is-wide" : ""} ${dirClass}"
            data-project-id="${this.escapeHtml(proj.id)}"
            style="--card-accent: ${this.escapeHtml(accent)}"
            tabindex="0"
            role="link"
            aria-label="Open ${this.escapeHtml(proj.title)} full project page"
          >
            <span class="hud-corner tl" aria-hidden="true"></span>
            <span class="hud-corner tr" aria-hidden="true"></span>
            <span class="hud-corner bl" aria-hidden="true"></span>
            <span class="hud-corner br" aria-hidden="true"></span>

            <div class="project-media">
              <img src="${this.escapeHtml(proj.thumbnail)}" alt="${this.escapeHtml(proj.title)} preview" loading="lazy" decoding="async" />
              <div class="project-media-scrim" aria-hidden="true"></div>
              <span class="project-index-badge">${String(idx + 1).padStart(2, "0")}</span>
              <div class="project-media-badges">
                ${hasVideo ? `<span class="project-video-tag"><svg viewBox="0 0 24 24" width="11" height="11" fill="currentColor" aria-hidden="true"><polygon points="6 4 20 12 6 20 6 4"></polygon></svg> Video</span>` : ""}
                <span class="project-shot-count">${imgCount} ${imgCount === 1 ? "shot" : "shots"}</span>
              </div>
            </div>
            <div class="project-body">
              <div class="project-meta">
                <span class="project-engine-badge">${this.escapeHtml(proj.engine)}</span>
                <span class="project-type-text">${this.escapeHtml(proj.type)}</span>
              </div>
              <h3 class="project-title">${this.escapeHtml(proj.title)}</h3>
              <p class="project-summary">${this.escapeHtml(summary)}</p>
              <div class="chip-row">
                ${proj.stack
                  .slice(0, maxChips)
                  .map(
                    (s) =>
                      `<span class="soft-chip">${this.escapeHtml(s)}</span>`,
                  )
                  .join("")}
              </div>
              <span class="project-card-cta">
                <span>Open project page</span>
                <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true">
                  <path d="M5 12h14"></path>
                  <path d="m12 5 7 7-7 7"></path>
                </svg>
              </span>
            </div>
          </article>
        `;
      })
      .join("");

    const cards = grid.querySelectorAll(".project-card");
    cards.forEach((card) => {
      const openCard = () => {
        const id = card.getAttribute("data-project-id");
        if (!id) return;
        if (typeof this.onOpenProject === "function") {
          this.onOpenProject(id);
        } else {
          window.location.hash = `#/project/${encodeURIComponent(id)}`;
        }
      };

      card.addEventListener("click", openCard);
      card.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          openCard();
        }
      });
    });

    const prefersReduced =
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReduced) {
      cards.forEach((c) => c.classList.add("is-locked"));
      return;
    }

    // Hysteresis-based layout-geometry check using offsetTop (ignores CSS transform)
    // Prevents the infinite re-trigger loop when cards animate in from off-axis offsets.
    const updateCardsLock = () => {
      const gridRect = grid.getBoundingClientRect();
      const vh = window.innerHeight || 800;

      cards.forEach((card) => {
        const layoutTop = gridRect.top + card.offsetTop;
        const layoutBottom = layoutTop + card.offsetHeight;
        const isLocked = card.classList.contains("is-locked");

        if (!isLocked) {
          if (layoutTop < vh - 70 && layoutBottom > 40) {
            card.classList.add("is-locked");
          }
        } else if (layoutBottom < -60 || layoutTop > vh + 60) {
          // Only reset once the card is fully outside the viewport
          card.classList.remove("is-locked");
        }
      });
    };

    this.projectScrollHandler = updateCardsLock;
    window.addEventListener("scroll", updateCardsLock, { passive: true });
    window.addEventListener("resize", updateCardsLock, { passive: true });
    updateCardsLock();
  }

  bindEvents() {
    // Sticky header glass transition on scroll
    const header = this.rootEl.querySelector("#site-header");
    const onScroll = () => {
      if (!header) return;
      header.classList.toggle("is-scrolled", window.scrollY > 36);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    // Mobile drawer toggle
    const navToggle = this.rootEl.querySelector("#mobile-nav-toggle");
    const drawer = this.rootEl.querySelector("#mobile-drawer");
    if (navToggle && drawer) {
      const closeDrawer = () => {
        drawer.hidden = true;
        navToggle.setAttribute("aria-expanded", "false");
        navToggle.classList.remove("is-open");
      };

      navToggle.addEventListener("click", () => {
        const willOpen = drawer.hidden;
        drawer.hidden = !willOpen;
        navToggle.setAttribute("aria-expanded", String(willOpen));
        navToggle.classList.toggle("is-open", willOpen);
      });

      drawer.querySelectorAll("a, button").forEach((el) => {
        el.addEventListener("click", closeDrawer);
      });
    }

    // Explore World buttons
    this.rootEl.querySelectorAll(".js-explore-world").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (typeof this.onExploreWorld === "function") {
          this.onExploreWorld();
        }
      });
    });

    // Project filter pills
    const filterBtns = this.rootEl.querySelectorAll(".filter-pill");
    filterBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        this.activeFilter = btn.getAttribute("data-filter") || "ALL";
        filterBtns.forEach((b) => {
          const active = b === btn;
          b.classList.toggle("is-active", active);
          b.setAttribute("aria-selected", String(active));
        });
        this.renderProjects();
      });
    });

    // Quote switcher
    const quoteBtn = this.rootEl.querySelector("#quote-next-btn");
    const quoteEl = this.rootEl.querySelector("#studio-quote");
    if (quoteBtn && quoteEl && PORTFOLIO.about.quotes.length > 1) {
      quoteBtn.addEventListener("click", () => {
        this.quoteIndex = (this.quoteIndex + 1) % PORTFOLIO.about.quotes.length;
        quoteEl.style.opacity = "0";
        setTimeout(() => {
          quoteEl.innerHTML = `&ldquo;${this.escapeHtml(PORTFOLIO.about.quotes[this.quoteIndex])}&rdquo;`;
          quoteEl.style.opacity = "1";
        }, 160);
      });
    }

    // Skill node interactive detail bar
    const skillNameEl = this.rootEl.querySelector("#skill-detail-name");
    const skillDescEl = this.rootEl.querySelector("#skill-detail-desc");
    const skillButtons = this.rootEl.querySelectorAll(".skill-node-btn");

    const activateSkill = (btn) => {
      skillButtons.forEach((b) => b.classList.remove("is-selected"));
      btn.classList.add("is-selected");
      if (skillNameEl) {
        skillNameEl.textContent = btn.getAttribute("data-skill-name") || "";
      }
      if (skillDescEl) {
        skillDescEl.textContent = btn.getAttribute("data-skill-desc") || "";
      }
    };

    skillButtons.forEach((btn) => {
      btn.addEventListener("click", () => activateSkill(btn));
      btn.addEventListener("mouseenter", () => activateSkill(btn));
      btn.addEventListener("focus", () => activateSkill(btn));
    });

    // Copy email button
    const copyBtn = this.rootEl.querySelector("#copy-email-btn");
    if (copyBtn) {
      copyBtn.addEventListener("click", async () => {
        const email = copyBtn.getAttribute("data-email") || "";
        try {
          if (navigator.clipboard && navigator.clipboard.writeText) {
            await navigator.clipboard.writeText(email);
          } else {
            const tmp = document.createElement("textarea");
            tmp.value = email;
            tmp.style.position = "fixed";
            tmp.style.opacity = "0";
            document.body.appendChild(tmp);
            tmp.select();
            document.execCommand("copy");
            document.body.removeChild(tmp);
          }
          this.showToast(`Copied ${email}`);
        } catch {
          this.showToast(`Email: ${email}`);
        }
      });
    }
  }

  setupScrollReveal() {
    const items = this.rootEl.querySelectorAll(".reveal");
    if (!items.length) return;

    const prefersReduced =
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReduced || !window.IntersectionObserver) {
      items.forEach((el) => el.classList.add("is-visible"));
      return;
    }

    const observer = new window.IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -36px 0px" },
    );

    items.forEach((el) => observer.observe(el));
  }

  showToast(message) {
    const toast = this.rootEl.querySelector("#dusk-toast");
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add("is-visible");
    if (this.toastTimer) clearTimeout(this.toastTimer);
    this.toastTimer = setTimeout(() => {
      toast.classList.remove("is-visible");
    }, 2400);
  }
}
