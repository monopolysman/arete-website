/* Arete & Co photo fallback. Listing photos are served by Rex; if one cannot load (for example while
   Rex is offline) show a house-style panel instead of the browser's broken-image icon.
   Runs only when a photo fails, so real photographs return by themselves. Load before the listing scripts. */
(function () {
  "use strict";
  var HOST = "cdns.rexsoftware.com";
  function panel(big) {
    var s = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 600" width="900" height="600"><rect width="900" height="600" fill="#ede7dd"/>' +
      (big ? '<g text-anchor="middle" font-family="Georgia,serif" fill="#401c22"><text x="450" y="292" font-size="46" letter-spacing="6">ARETE &amp;amp; Co</text>' +
        '<path d="M410 326h80" stroke="#c2b8a3" stroke-width="2"/><text x="450" y="376" font-size="27">Photographs available on request</text></g>' : "") + "</svg>";
    return "data:image/svg+xml," + encodeURIComponent(s.replace("&amp;amp;", "&amp;"));
  }
  function collapse() { // property page: one panel, not a gallery of identical ones
    var track = document.getElementById("pptrack");
    if (!track) return;
    [].slice.call(track.children, 1).forEach(function (i) { i.remove(); });
    document.querySelectorAll(".pp-nav,.pp-count,.pp-thumbs,.pp-staged,.pp-imgnote").forEach(function (e) { e.style.display = "none"; });
  }
  document.addEventListener("error", function (e) {
    var i = e.target;
    if (!i || i.tagName !== "IMG" || i.src.indexOf(HOST) < 0) return;
    var thumb = i.closest(".pp-thumbs"), track = i.closest("#pptrack");
    if (track && i === track.firstElementChild) {
      var next = track.children[1];
      if (!next) collapse();
      else { var t = new Image(); t.onerror = collapse; t.src = next.src; }
    }
    i.alt = thumb ? "" : i.closest(".pp-fp") ? "Floorplan available on request" : "Photographs available on request";
    if (i.closest(".pp-fp")) { var p = document.createElement("p"); p.textContent = "Floorplan available on request."; i.replaceWith(p); return; }
    var note = i.closest(".ls-ph") && i.parentNode.querySelector("span:not(.ls-tag)"); // "Virtually staged" label
    if (note) note.style.display = "none";
    i.src = panel(!thumb);
  }, true);
})();
