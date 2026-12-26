/* Arete & Co personal pages: /alex/, /ahmad/, /ramy/, /sasha/ and any broker added later.
   Each page is built by tools/build_people.py and sets <body data-broker="slug">.
   This script lists the homes that broker is marketing, from listings.json (built from Rex)
   and agents.json (who looks after each listing). Roads and districts only, never house or flat numbers.
   The enquiry form goes to the same Zapier hook as the rest of the site, so every enquiry lands in Rex. */
(function () {
  "use strict";
  var slug = document.body.getAttribute("data-broker");
  var grid = document.getElementById("mg-grid");
  if (!slug) return;
  var first = document.body.getAttribute("data-first") || "us";
  var all = [], kind = "sale";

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

  var tabs = document.getElementById("mg-tabs");
  function render() {
    var rows = all.filter(function (h) { return h.kind === kind; }).sort(function (a, b) { return amount(b.price) - amount(a.price); });
    grid.innerHTML = rows.map(function (h) {
      return '<article class="ls-card"><a class="ls-open" href="/property.html?id=' + encodeURIComponent(h.id) + '">' +
        '<span class="ls-ph"><img src="' + esc((h.images || [])[0]) + '" alt="" loading="lazy" decoding="async"><span class="ls-tag">' + (h.kind === "sale" ? "For sale" : "To let") + "</span></span>" +
        '<span class="ls-body"><span class="pc-area">' + esc(h.area) + " · " + esc(h.district) + "</span>" +
        "<h3>" + esc(h.road) + "</h3>" +
        '<span class="pc-price">' + esc(h.price) + "</span>" +
        '<ul class="pc-facts">' + facts(h) + "</ul></span></a></article>";
    }).join("");
  }

  if (grid) Promise.all([
    fetch("/listings.json", { cache: "no-cache" }).then(function (r) { return r.ok ? r.json() : []; }),
    fetch("/agents.json", { cache: "no-cache" }).then(function (r) { return r.ok ? r.json() : {}; })
  ]).then(function (res) {
    var A = res[1] || {}, map = A.listings || {}, def = A["default"] || "alex";
    all = (Array.isArray(res[0]) ? res[0] : []).filter(function (h) { return (map[String(h.id)] || def) === slug; });
    var n = { sale: 0, let: 0 };
    all.forEach(function (h) { n[h.kind] = (n[h.kind] || 0) + 1; });
    var empty = document.getElementById("mg-empty");
    if (!all.length) { empty.hidden = false; tabs.hidden = true; return; }
    document.getElementById("mg-count").textContent = plural(all.length, "home") + " currently offered";
    tabs.querySelectorAll("button").forEach(function (b) {
      var k = b.dataset.kind;
      b.querySelector("span").textContent = n[k] || 0;
      if (!n[k]) b.hidden = true;
      b.addEventListener("click", function () {
        kind = k;
        tabs.querySelectorAll("button").forEach(function (x) { x.setAttribute("aria-pressed", x === b); });
        render();
      });
    });
    if (!n.sale) tabs.querySelector('[data-kind="let"]').click(); else render();
    if (n.sale && n.let) tabs.hidden = false; else tabs.hidden = true;
  }).catch(function () { document.getElementById("mg-empty").hidden = false; });

  // Enquiry form: same route into Rex as the main contact form, marked for this broker.
  var f = document.getElementById("mg-form"), st = document.getElementById("mg-status");
  if (f) f.addEventListener("submit", function (e) {
    e.preventDefault();
    var d = Object.fromEntries(new FormData(f));
    if (!d.name.trim() || !/^\S+@\S+\.\S+$/.test(d.email.trim())) { st.textContent = "Please add your name and a valid email address so " + first + " can reply."; return; }
    var who = document.body.getAttribute("data-name") || "";
    var body = new URLSearchParams({
      type: "contact", name: d.name.trim(), email: d.email.trim(), phone: (d.tel || "").trim(), topic: d.topic,
      message: "For " + who + " (via their page).\n\n" + (d.msg || ""), broker: who, company: d.company || "",
      site: "areteandco.com", page: location.origin + location.pathname
    });
    var btn = f.querySelector("button[type=submit]"); btn.disabled = true; st.textContent = "Sending…";
    fetch("https://hooks.zapier.com/hooks/catch/29611551/uiifdNYJye65wx3M/", { method: "POST", mode: "no-cors", body: body })
      .then(function () {
        st.textContent = "Thank you, " + d.name.trim().split(/\s+/)[0] + ". " + first + " has your message and will reply to you personally.";
        f.reset(); btn.disabled = false;
        if (window.plausible) window.plausible("Broker page enquiry sent", { props: { broker: who, topic: d.topic } });
      })
      .catch(function () { btn.disabled = false; st.textContent = "That did not send. Please try again, or use the email link above."; });
  });
  document.querySelectorAll("[data-ping]").forEach(function (a) {
    a.addEventListener("click", function () { if (window.plausible) window.plausible("Broker page contact", { props: { broker: document.body.getAttribute("data-name"), via: a.dataset.ping } }); });
  });
  if (window.plausible) window.plausible("Broker page", { props: { broker: document.body.getAttribute("data-name") } });
})();
