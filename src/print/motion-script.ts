/**
 * Runs before the page is drawn, so the first frame already knows whether to move.
 * Motion is on until the visitor pauses it. The choice is remembered.
 */
export const MOTION_SCRIPT = `(function () {
  var choice;
  try { choice = localStorage.getItem("motion"); } catch (e) {}
  document.documentElement.dataset.motion = choice === "off" ? "off" : "on";
})()`;
