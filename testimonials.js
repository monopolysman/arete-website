/* Client testimonials. Reads testimonials.json: [{"quote": "...", "who": "Vendor, Belgravia"}].
   Only add words a client has sent us and agreed we may publish. While the list is empty the section simply invites a Google review. */
(function () {
  "use strict";
  var s = document.getElementById("testimonials"); if (!s) return;
  fetch("testimonials.json", { cache: "no-cache" }).then(function (r) { return r.ok ? r.json() : []; }).then(function (list) {
    if (!list.length) return;
    var g = s.querySelector(".quotes");
    list.forEach(function (t) {
      var f = document.createElement("figure"), q = document.createElement("blockquote"), c = document.createElement("figcaption");
      q.textContent = t.quote; c.textContent = t.who; f.append(q, c); g.append(f);
    });
    g.hidden = false;
    s.querySelector("h2").textContent = "What our clients say";
    s.querySelector(".head p").textContent = "Shared with permission. We leave out names to protect our clients' privacy.";
  }).catch(function () {});
})();
