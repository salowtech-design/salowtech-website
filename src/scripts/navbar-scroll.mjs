// Site-header scroll state (externalized from the Navbar inline script, strict-CSP plan).
(() => {
  const header = document.getElementById("site-header");
  if (!header) return;

  let isScrolled = false;
  function checkScroll() {
    const y = window.pageYOffset || document.documentElement.scrollTop || 0;
    const shouldBeScrolled = isScrolled ? y > 15 : y > 30;
    if (shouldBeScrolled !== isScrolled) {
      isScrolled = shouldBeScrolled;
      header.classList.toggle("is-scrolled", isScrolled);
      header.classList.toggle("navbar-scrolled", isScrolled);
    }
  }

  window.addEventListener("scroll", checkScroll, { passive: true });
  checkScroll();
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", checkScroll);
  }
})();
