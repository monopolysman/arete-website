/* Arete & Co photo fallback. Listing photos are served by Rex (Residential Land rentals: by the landlord); if one cannot load (for example while
   Rex is offline) show our own copy from /photos, or a house-style panel where we hold no copy.
   Used only when Rex fails, so the full Rex galleries return by themselves. Folder names are roads only. Load before the listing scripts. */
(function () {
  "use strict";
  var HOST = /cdns\.rexsoftware\.com|rl-assets-prod\.azureedge\.net/; // Rex, and Residential Land (rentals)
  // Rex listing id: [folder in /photos, number of photos]
  var LOCAL = {
    858445: ["bayswater-road", 5], 859791: ["bayswater-road", 5],
    862831: ["allen-street", 5], 861598: ["allen-street", 5], 859591: ["allen-street", 5],
    858474: ["west-heath-road", 6], 858475: ["queens-gate", 6], 858473: ["wilderton-road", 5],
    858472: ["clarges-street", 3], 858471: ["waterfront-drive", 4],
    858447: ["hans-crescent", 4], 859682: ["hans-crescent", 4]
  };
  function local(id) {
    var l = LOCAL[id], out = [];
    for (var n = 1; l && n <= l[1]; n++) out.push("/photos/" + l[0] + "/" + n + ".jpg");
    return out;
  }
  // Property page: resolves to our copies when Rex cannot serve this home's first photo, otherwise null
  window.areteLocalPhotos = function (h) {
    var ours = local(h.id), first = (h.images || [])[0];
    if (!ours.length || !first) return Promise.resolve(null);
    return new Promise(function (done) {
      var t = new Image(), timer = setTimeout(function () { done(ours); }, 5000);
      t.onload = function () { clearTimeout(timer); done(null); };
      t.onerror = function () { clearTimeout(timer); done(ours); };
      t.src = first;
    });
  };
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
    if (!i || i.tagName !== "IMG" || !HOST.test(i.src)) return;
    var ours = i.closest(".ls-ph") ? local((i.src.match(/\/listings\/(\d+)\//) || [])[1]) : [];
    if (ours.length) { i.src = ours[0]; return; }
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
