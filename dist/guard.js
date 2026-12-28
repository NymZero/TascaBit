(() => {
  // Fallback for static hosts without frame-ancestors support.
  if (window.self !== window.top) {
    document.documentElement.hidden = true;
    document.documentElement.inert = true;
    return;
  }
  const start = document.currentScript.dataset.start;
  if (start && /^\.\/index\.html\?icona=(arcade-cabinet-v1|joystick|gamepad|cabinato|heart)$/.test(start)
      && (navigator.standalone || window.matchMedia('(display-mode: standalone)').matches)) {
    location.replace(start);
  }
})();
