// GSAP lazy loader for desktop magnetic buttons (externalized from the Layout inline script,
// strict-CSP plan). initMagneticButtons is a global from the main bundle; unchanged.
// Load GSAP for desktop magnetic button spring physics after initial paint or on first mouse movement
(function() {
  if (typeof window === "undefined") return;
  if (window.innerWidth >= 768) {
    var gsapLoaded = false;
    function loadGsap() {
      if (gsapLoaded) return;
      gsapLoaded = true;
      var s = document.createElement("script");
      s.src = "/js/gsap.min.js";
      s.defer = true;
      s.onload = function() {
        if (typeof initMagneticButtons === "function") initMagneticButtons();
      };
      document.head.appendChild(s);
    }
    ["mousemove", "pointerdown", "scroll"].forEach(function(evt) {
      window.addEventListener(evt, loadGsap, { once: true, passive: true });
    });
    if ("requestIdleCallback" in window) {
      window.requestIdleCallback(loadGsap, { timeout: 4000 });
    } else {
      setTimeout(loadGsap, 2000);
    }
  }
})();
