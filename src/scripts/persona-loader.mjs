// Homepage personas lazy loader (externalized from the index.astro inline script,
// strict-CSP plan). The assets manifest arrives via the CSP-free #persona-assets JSON
// data block instead of define:vars interpolation. Behavior unchanged.
(function () {
  const dataEl = document.getElementById('persona-assets');
  if (!dataEl) return;
  let assets;
  try { assets = JSON.parse(dataEl.textContent); } catch { return; }

  const mql = window.matchMedia("(max-width: 767px)");
  let mobileLoaded = false;
  let desktopLoaded = false;
  let isLoaded = false;

  function loadScript(src) {
    const s = document.createElement("script");
    s.src = src;
    s.async = false;
    document.body.appendChild(s);
  }

  function updateScripts() {
    if (!isLoaded) return;
    if (mql.matches) {
      if (!mobileLoaded) {
        mobileLoaded = true;
        loadScript(assets["personas-mobile"]);
      }
    } else {
      if (!desktopLoaded) {
        desktopLoaded = true;
        loadScript(assets["personas-desktop"]);
      }
    }
  }

  function triggerPersonasLoad() {
    if (isLoaded) return;
    isLoaded = true;
    updateScripts();
  }

  // Load personas only when nearing the personas section (~200px) or on user interaction
  const personasSection = document.querySelector(".am-personas-wrapper") || document.querySelector("[data-section='strategy']");
  if ("IntersectionObserver" in window && personasSection) {
    const obs = new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting) {
        triggerPersonasLoad();
        obs.disconnect();
      }
    }, { rootMargin: "200px 0px 200px 0px" });
    obs.observe(personasSection);
  }

  // The observer loads this before the section is visible. Do not parse WebGL/canvas
  // modules on the first unrelated scroll gesture at the top of the page.
  if (!('IntersectionObserver' in window) || !personasSection) triggerPersonasLoad();

  if (mql.addEventListener) {
    mql.addEventListener("change", updateScripts);
  } else if (mql.addListener) {
    mql.addListener(updateScripts);
  }
})();
