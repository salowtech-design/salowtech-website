// Footer brand-mark reveal (externalized from the Footer inline script, strict-CSP plan).
(function () {
  if (typeof window === "undefined") return;
  var mark = document.getElementById("mark");
  if (!mark) return;
  if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    mark.classList.add("is-revealed");
    return;
  }
  if (!("IntersectionObserver" in window)) {
    mark.classList.add("is-revealed");
    return;
  }
  var io = new IntersectionObserver(
    function (entries) {
      for (var k = 0; k < entries.length; k++) {
        if (entries[k].isIntersecting) {
          mark.classList.add("is-revealed");
        } else if (entries[k].boundingClientRect.bottom <= 0 || entries[k].boundingClientRect.top >= window.innerHeight) {
          mark.classList.remove("is-revealed");
        }
      }
    },
    { rootMargin: "0px", threshold: 0 }
  );
  io.observe(mark);
})();
