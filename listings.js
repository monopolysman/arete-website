/* Arete & Co "For sale & to let": homes we are marketing on the portals.
   Reads listings.json, built from Rex by tools/build_listings.py. Roads and districts only,
   never house or flat numbers. No cookies, no browser storage. */
(function () {
  "use strict";
  var section = document.getElementById("listings");
  var grid = document.getElementById("ls-grid");
  if (!section || !grid) return;
  var PAGE = 6;
  var all = [], kind = "sale", shown = PAGE;

  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function plural(n, w) { return n ? n + " " + w + (n > 1 ? "s" : "") : ""; }
  function facts(h) {
    return [plural(h.beds, "bedroom"), plural(h.baths, "bathroom"), h.sqft ? h.sqft.toLocaleString("en-GB") + " sq ft" : "", h.tenure || ""]
      .filter(Boolean).map(function (f) { return "<li>" + esc(f) + "</li>"; }).join("");
  }
  function amount(p) {
    var m = String(p || "").replace(/,/g, "").match(/\d+(\.\d+)?/);
    var v = m ? +m[0] : 0;
    if (/AED/.test(p)) v = v / 5; // rough sterling value, only used to put homes in price order
    return /a week/.test(p) ? v * 52 / 12 : v;
  }

  function render() {
    var area = document.getElementById("ls-area").value;
    var rows = all.filter(function (h) { return h.kind === kind && (!area || h.area === area); })
      .sort(function (a, b) { return amount(b.price) - amount(a.price); });
    document.getElementById("ls-count").textContent = rows.length + (rows.length === 1 ? " home" : " homes");
    grid.innerHTML = rows.length ? rows.slice(0, shown).map(function (h) {
      return '<article class="ls-card"><a class="ls-open" href="/property.html?id=' + encodeURIComponent(h.id) + '">' +
        '<span class="ls-ph"><img src="' + esc(h.images[0]) + '" alt="" loading="lazy" decoding="async"><span class="ls-tag">' + (h.kind === "sale" ? "For sale" : "To let") + "</span>" +
        (h.imageNote ? '<span style="position:absolute;right:10px;bottom:10px;background:rgba(46,19,24,.78);color:#fff;font-size:11px;letter-spacing:.04em;padding:3px 9px;border-radius:999px">Virtually staged</span>' : "") + "</span>" +
        '<span class="ls-body"><span class="pc-area">' + esc(h.area) + " · " + esc(h.district) + "</span>" +
        "<h3>" + esc(h.road) + "</h3>" +
        '<span class="pc-price">' + esc(h.price) + "</span>" +
        '<ul class="pc-facts">' + facts(h) + "</ul></span></a></article>";
    }).join("") : '<p class="ls-empty">Nothing to show here just now. Ask us about a private search or the Private Collection.</p>';
    var more = document.getElementById("ls-more");
    more.hidden = rows.length <= shown;
    more.style.display = more.hidden ? "none" : ""; // .btn's display would otherwise override [hidden]
    more.textContent = "Show all " + rows.length;
  }

  // Detail dialog
  var dlg = document.getElementById("ls-dialog");
  function open(id) {
    var h = all.filter(function (x) { return String(x.id) === String(id); })[0];
    if (!h || !dlg) return;
    dlg.querySelector(".ls-gal").innerHTML = h.images.map(function (u, i) { return '<img src="' + esc(u) + '" alt="' + esc(h.road) + ", photograph " + (i + 1) + '" loading="lazy" decoding="async">'; }).join("");
    var avail = h.available ? "<li>Available " + esc(new Date(h.available + "T12:00:00").toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })) + "</li>" : "";
    dlg.querySelector(".ls-d-body").innerHTML =
      '<span class="kicker">' + (h.kind === "sale" ? "For sale" : "To let") + " · " + esc(h.area) + ", " + esc(h.district) + "</span>" +
      '<h3 id="ls-d-h">' + esc(h.road) + "</h3>" +
      '<p class="pc-price">' + esc(h.price) + "</p>" +
      '<ul class="pc-facts">' + facts(h) + avail + "</ul>" +
      '<p class="ls-desc">' + esc(h.description || h.heading) + "</p>" +
      h.floorplans.map(function (u) { return '<img class="ls-fp" src="' + esc(u) + '" alt="Floorplan, ' + esc(h.road) + '" loading="lazy">'; }).join("") +
      '<a class="btn dark ls-ask" href="#enquire" data-topic="' + (h.kind === "sale" ? "Buying a property" : "Renting a home") + '" data-about="' + esc(h.road + ", " + h.area + " (" + h.price + ")") + '">Arrange a viewing</a>';
    dlg.querySelector(".ls-gal").scrollLeft = 0;
    if (dlg.showModal) dlg.showModal(); else dlg.setAttribute("open", "");
    if (window.plausible) window.plausible("Listing opened", { props: { listing: h.road } });
  }
  function close() { if (dlg) { dlg.close ? dlg.close() : dlg.removeAttribute("open"); } }
  function step(d) { var g = dlg.querySelector(".ls-gal"); g.scrollBy({ left: d * g.clientWidth, behavior: "smooth" }); }
  if (dlg) {
    dlg.querySelector(".pc-close").addEventListener("click", close);
    dlg.addEventListener("click", function (e) { if (e.target === dlg) close(); });
    dlg.querySelector(".ls-prev").addEventListener("click", function () { step(-1); });
    dlg.querySelector(".ls-next").addEventListener("click", function () { step(1); });
    dlg.addEventListener("keydown", function (e) { if (e.key === "ArrowLeft") step(-1); if (e.key === "ArrowRight") step(1); });
    dlg.addEventListener("click", function (e) {
      var a = e.target.closest(".ls-ask");
      if (!a) return;
      close();
      var t = document.getElementById("topic"); if (t) t.value = a.dataset.topic;
      var m = document.querySelector("#enqForm [name=msg]");
      if (m && !m.value) m.value = "I'd like to arrange a viewing of " + a.dataset.about + ".";
    });
  }
  grid.addEventListener("click", function (e) { var b = e.target.closest(".ls-open"); if (b) open(b.dataset.id); });

  section.querySelectorAll(".ls-kind button").forEach(function (b) {
    b.addEventListener("click", function () {
      kind = b.dataset.kind; shown = PAGE;
      section.querySelectorAll(".ls-kind button").forEach(function (x) { x.setAttribute("aria-pressed", x === b); });
      render();
    });
  });
  document.getElementById("ls-area").addEventListener("change", function () { shown = PAGE; render(); });
  document.getElementById("ls-more").addEventListener("click", function () { shown = 1e6; render(); });

  fetch("listings.json", { cache: "no-cache" })
    .then(function (r) { return r.ok ? r.json() : []; })
    .then(function (list) {
      all = Array.isArray(list) ? list : [];
      if (!all.length) return; // stays hidden until there is something to show
      var areas = all.map(function (h) { return h.area; }).filter(function (a, i, s) { return s.indexOf(a) === i; }).sort();
      document.getElementById("ls-area").insertAdjacentHTML("beforeend", areas.map(function (a) { return "<option>" + esc(a) + "</option>"; }).join(""));
      if (!all.some(function (h) { return h.kind === "sale"; })) section.querySelector('[data-kind="let"]').click();
      else render();
      section.hidden = false;
      document.querySelectorAll("[data-ls-link]").forEach(function (l) { l.hidden = false; });
    })
    .catch(function () {});
})();
