/* Arete & Co: cookie-free analytics (Plausible). No cookies, nothing stored on the visitor's device.
   Also records which sections people actually read: a section counts once it has been at least
   40% on screen for 3 seconds, sent once per page view as the goal "Read: <section name>". */
(function () {
  "use strict";
  var me = document.currentScript;
  window.plausible = window.plausible || function () { (plausible.q = plausible.q || []).push(arguments); };
  plausible.init = plausible.init || function (i) { plausible.o = i || {}; };
  plausible.init({ hashBasedRouting: !!(me && me.dataset.hash === "1") });
  var s = document.createElement("script");
  s.async = true;
  s.src = "https://plausible.io/js/pa-cZFG09Te_LVFnPmT1E_cd.js";
  document.head.appendChild(s);

  if (!("IntersectionObserver" in window)) return;
  var NAMES = {
    property: "Property", "private-collection": "Private Collection", "asset-management": "Asset management",
    "track-record": "Track record", yachting: "Yachting", aviation: "Aviation", team: "The team", members: "Membership",
    "private-list": "Private list", enquire: "Enquire"
  };
  var seen = {}, timers = {};
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      var id = en.target.id;
      if (seen[id]) return;
      if (en.isIntersecting && (en.intersectionRatio >= 0.4 || en.intersectionRect.height >= window.innerHeight * 0.6)) {
        if (!timers[id]) timers[id] = setTimeout(function () {
          seen[id] = true;
          plausible("Read: " + NAMES[id]);
          io.unobserve(en.target);
        }, 3000);
      } else if (timers[id]) { clearTimeout(timers[id]); timers[id] = null; }
    });
  }, { threshold: [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.8, 1] });
  Object.keys(NAMES).forEach(function (id) {
    var el = document.getElementById(id);
    if (el) io.observe(el);
  });
})();
