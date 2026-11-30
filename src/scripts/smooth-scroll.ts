/** One animation clock for Lenis. Keep motion values identical to the supplied site. */
declare global {
  interface Window { Lenis: new (options: Record<string, unknown>) => any; lenis: any; }
}
const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
let frame = 0;
let requested = false;
function tick(time: number) {
  window.lenis?.raf(time);
  frame = requestAnimationFrame(tick);
}
function stop() {
  cancelAnimationFrame(frame);
  frame = 0;
}
function start() {
  requested = true;
  if (motion.matches || window.lenis || !window.Lenis) return;
  window.lenis = new window.Lenis({
    lerp: 0.085, wheelMultiplier: 0.95, touchMultiplier: 1.0,
    smoothWheel: true, syncTouch: false, duration: 1.2,
    easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    orientation: "vertical", gestureOrientation: "vertical", infinite: false, autoRaf: false
  });
  if (!document.hidden) frame = requestAnimationFrame(tick);
}
for (const event of ["wheel", "touchstart", "pointerdown", "keydown", "scroll"]) {
  window.addEventListener(event, start, { once: true, passive: true });
}
window.addEventListener("DOMContentLoaded", () => { if (requested) start(); }, { once: true });
document.addEventListener("visibilitychange", () => {
  stop();
  if (!document.hidden && window.lenis) frame = requestAnimationFrame(tick);
});
motion.addEventListener("change", () => {
  if (motion.matches) { stop(); window.lenis?.destroy(); window.lenis = null; }
  else if (requested) start();
});
export {};
