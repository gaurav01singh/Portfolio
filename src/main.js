import { PortfolioPage } from "./ui/PortfolioPage";
import { ProjectDetailPage } from "./ui/ProjectDetailPage";
import { HeroSkyline } from "./scene/HeroSkyline";
import { WorldOverlay } from "./world/WorldOverlay";

(() => {
  const portfolioRoot = document.getElementById("portfolio-root");
  const detailRoot = document.getElementById("project-detail-root");

  let heroSkyline = null;
  let activeProjectId = null;
  let lastPortfolioScrollY = 0;

  const worldOverlay = new WorldOverlay({
    onOpen: () => {
      if (heroSkyline) heroSkyline.pause();
      if (portfolioPage) portfolioPage.pauseShaders();
      if (detailPage) detailPage.pauseShader();
    },
    onClose: () => {
      if (activeProjectId) {
        detailPage.resumeShader();
      } else {
        if (heroSkyline) heroSkyline.resume();
        portfolioPage.resumeShaders();
      }
    },
  });

  const openProjectRoute = (id) => {
    if (!id) return;
    if (!activeProjectId) {
      lastPortfolioScrollY = window.scrollY;
    }
    const targetHash = `#/project/${encodeURIComponent(id)}`;
    if (window.location.hash !== targetHash) {
      window.location.hash = targetHash;
    } else {
      syncRoute();
    }
  };

  const backToPortfolio = () => {
    if (window.location.hash.startsWith("#/project/")) {
      window.location.hash = "#projects";
    } else {
      syncRoute();
    }
  };

  const portfolioPage = new PortfolioPage(portfolioRoot, {
    onExploreWorld: () => worldOverlay.open(),
    onOpenProject: (id) => openProjectRoute(id),
  });

  const detailPage = new ProjectDetailPage(detailRoot, {
    onBack: () => backToPortfolio(),
    onExploreWorld: () => worldOverlay.open(),
    onNavigateProject: (id) => openProjectRoute(id),
  });

  portfolioPage.render();

  const heroHost = document.getElementById("hero-canvas-host");
  if (heroHost) {
    heroSkyline = new HeroSkyline(heroHost);
    heroSkyline.init().catch((err) => {
      console.warn("Hero skyline initialization fallback:", err);
    });
  }

  const syncRoute = () => {
    const hash = window.location.hash || "";
    const match = hash.match(/^#\/project\/([^/?#]+)/);

    if (match) {
      const id = decodeURIComponent(match[1]);

      if (worldOverlay.isOpen) {
        worldOverlay.close();
      }

      const mounted = detailPage.mount(id);
      if (mounted) {
        activeProjectId = id;
        if (heroSkyline) heroSkyline.pause();
        portfolioPage.pauseShaders();
        if (portfolioRoot) portfolioRoot.hidden = true;
        if (detailRoot) detailRoot.hidden = false;
        window.scrollTo({ top: 0, behavior: "instant" });
        return;
      }
    }

    // Main portfolio route
    if (activeProjectId) {
      activeProjectId = null;
      detailPage.unmount();
      if (detailRoot) detailRoot.hidden = true;
      if (portfolioRoot) portfolioRoot.hidden = false;
      if (heroSkyline) heroSkyline.resume();
      portfolioPage.resumeShaders();

      if (hash === "#projects") {
        const projectsEl = document.getElementById("projects");
        if (projectsEl) {
          projectsEl.scrollIntoView({ behavior: "instant" });
        }
      } else {
        window.scrollTo({ top: lastPortfolioScrollY, behavior: "instant" });
      }
    }
  };

  window.addEventListener("hashchange", syncRoute);

  // Hybrid button inside in-world ProjectModal opens full dedicated page
  window.addEventListener("open-project-detail", (e) => {
    const id = e?.detail?.id;
    if (!id) return;
    if (worldOverlay.isOpen) {
      worldOverlay.close();
    }
    openProjectRoute(id);
  });

  // Support direct deep links like /#/project/procedural-modular-dungeon-generator
  if (window.location.hash.startsWith("#/project/")) {
    syncRoute();
  }
})();
