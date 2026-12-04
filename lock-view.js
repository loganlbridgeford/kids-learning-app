const LOCK = "width=device-width, initial-scale=1, minimum-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover";

let snapping = false;

function viewportMeta() {
  let meta = document.querySelector('meta[name="viewport"]');
  if (!meta) {
    meta = document.createElement("meta");
    meta.setAttribute("name", "viewport");
    document.head.appendChild(meta);
  }
  return meta;
}

function snapZoom() {
  const view = window.visualViewport;
  if (snapping || !view || view.scale <= 1.01) return;
  snapping = true;
  const meta = viewportMeta();
  meta.setAttribute("content", "width=device-width, initial-scale=1");
  window.scrollTo(0, 0);
  requestAnimationFrame(() => {
    meta.setAttribute("content", LOCK);
    window.scrollTo(0, 0);
    snapping = false;
  });
}

function blockGesture(event) {
  event.preventDefault();
}

let lastTouchEnd = 0;
function blockDoubleTap(event) {
  const now = Date.now();
  if (now - lastTouchEnd < 400) event.preventDefault();
  lastTouchEnd = now;
}

function blockPinch(event) {
  if (event.touches.length > 1) event.preventDefault();
}

const style = document.createElement("style");
style.textContent = "* { touch-action: none; }";
document.head.appendChild(style);
viewportMeta().setAttribute("content", LOCK);

document.addEventListener("gesturestart", blockGesture, { passive: false });
document.addEventListener("gesturechange", blockGesture, { passive: false });
document.addEventListener("gestureend", blockGesture, { passive: false });
document.addEventListener("touchmove", blockPinch, { passive: false });
document.addEventListener("touchend", blockDoubleTap, { passive: false });

snapZoom();
if (window.visualViewport) {
  window.visualViewport.addEventListener("resize", snapZoom);
  window.visualViewport.addEventListener("scroll", snapZoom);
}
window.addEventListener("pageshow", snapZoom);
