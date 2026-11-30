// Service video showcase players: branded overlay with click/keyboard-to-play.
// Externalized from the component's former per-page inline script (strict-CSP plan,
// docs/STRICT-CSP-PLAN.md). Behavior is unchanged; each section carries the id.
(function () {
  document.querySelectorAll('section[data-purpose="video-showcase-section"]').forEach(function (root) {
    var id = root.id;
    if (!id) return;
    var video = document.getElementById(id + "-video");
    var overlay = document.getElementById(id + "-overlay");
    if (!video || !overlay) return;

    function playVideo() {
      overlay.style.opacity = "0";
      overlay.style.pointerEvents = "none";
      video.play().catch(function () {});
    }

    overlay.addEventListener("click", playVideo);
    overlay.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        playVideo();
      }
    });

    video.addEventListener("ended", function () {
      overlay.style.opacity = "1";
      overlay.style.pointerEvents = "auto";
    });
    video.addEventListener("pause", function () {
      if (video.currentTime === 0 || video.ended) {
        overlay.style.opacity = "1";
        overlay.style.pointerEvents = "auto";
      }
    });

    if ("IntersectionObserver" in window) {
      var io = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (!entry.isIntersecting && !video.paused) {
              video.pause();
            }
          });
        },
        { threshold: 0.1 }
      );
      io.observe(video);
    }
  });
})();
