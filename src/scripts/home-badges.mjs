// Enterprise services badge animations (externalized from the section inline script, strict-CSP plan).
(() => {
  function initBadges() {
    document.querySelectorAll(".am-home-enterprise-card .ua-badge").forEach((el) => {
      if (el.uaBadgeReady) return;
      el.uaBadgeReady = true;
      const runTime = parseFloat(el.dataset.uaRun) || 1200;
      let isRunning = false;
      const start = parseFloat(el.dataset.uaStart) || 0;
      const period = Math.max(1000, parseFloat(el.dataset.uaPeriod) || 6500);
      const lead = parseFloat(el.dataset.uaLead) || 1000;
      let isVisible = true;
      let timerId = null;

      const tick = () => {
        if (!isVisible) return;
        const now = performance.now();
        const target = lead + start;
        const cycle = Math.max(0, Math.ceil((now + 50 - target) / period));
        timerId = setTimeout(
          () => {
            if (isVisible && !isRunning) {
              isRunning = true;
              el.classList.add("is-playing");
              setTimeout(() => {
                el.classList.remove("is-playing");
                isRunning = false;
              }, runTime);
            }
            if (isVisible) tick();
          },
          target + cycle * period - performance.now()
        );
      };

      if ("IntersectionObserver" in window) {
        isVisible = false;
        new IntersectionObserver(
          (entries) => {
            const prev = isVisible;
            isVisible = entries.some((e) => e.isIntersecting);
            if (isVisible && !prev) {
              tick();
            } else if (!isVisible && timerId) {
              clearTimeout(timerId);
              timerId = null;
            }
          },
          { threshold: 0.2 }
        ).observe(el);
      } else {
        tick();
      }
    });
  }

  function initSpotlight() {
    const bg = document.querySelector(".am-home-enterprise-background");
    if (!bg || bg.dataset.spotlightReady) return;
    bg.dataset.spotlightReady = "true";
    bg.addEventListener("mousemove", (e) => {
      const rect = bg.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      bg.style.setProperty("--mouse-x", `${x}px`);
      bg.style.setProperty("--mouse-y", `${y}px`);
    });
    bg.addEventListener("mouseleave", () => {
      bg.style.setProperty("--mouse-x", `50%`);
      bg.style.setProperty("--mouse-y", `50%`);
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => {
      initBadges();
      initSpotlight();
    });
  } else {
    initBadges();
    initSpotlight();
  }
})();
