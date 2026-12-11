/* Arete & Co Private Collection: off-market homes shown without photographs or addresses.
   Reads offmarket.json. Brochure requests go to Arete's Zapier hook (type=brochure), which
   creates a Rex lead and emails Alex. No cookies, no browser storage. */
(function () {
  "use strict";
  var HOOK = "https://hooks.zapier.com/hooks/catch/29611551/uiifdNYJye65wx3M/";
  var root = document.getElementById("pc-grid");
  var section = document.getElementById("private-collection");
  if (!root || !section) return;

  var S = 'fill="none" stroke="currentColor" stroke-width="1.1" stroke-linecap="round" stroke-linejoin="round"';
  var DRAW = {
    // A detached Edwardian-style mansion: central portico, pediment, two wings.
    mansion:
      '<svg viewBox="0 0 320 180" ' + S + ' aria-hidden="true">' +
      '<path d="M10 164 H310" opacity=".5"/>' +
      '<path d="M40 164 V84 H112 V164 M208 164 V84 H280 V164"/>' +
      '<path d="M34 84 H118 M202 84 H286 M40 84 L76 62 L112 84 M208 84 L244 62 L280 84"/>' +
      '<path d="M112 164 V70 H208 V164"/><path d="M106 70 H214 L160 36 Z"/><path d="M146 58 h28" opacity=".6"/>' +
      '<path d="M130 164 V96 M146 164 V96 M174 164 V96 M190 164 V96 M124 96 H196"/>' +
      '<path d="M152 164 V124 a8 8 0 0 1 16 0 V164"/>' +
      '<path d="M54 100 h18 v20 h-18 Z M80 100 h18 v20 h-18 Z M54 134 h18 v22 h-18 Z M80 134 h18 v22 h-18 Z"/>' +
      '<path d="M222 100 h18 v20 h-18 Z M248 100 h18 v20 h-18 Z M222 134 h18 v22 h-18 Z M248 134 h18 v22 h-18 Z"/>' +
      '<path d="M118 78 h84" opacity=".5"/><path d="M60 164 v-4 h200 v4" opacity=".4"/></svg>',
    // A Georgian Mayfair townhouse: four storeys, fanlight door, railings.
    townhouse:
      '<svg viewBox="0 0 320 180" ' + S + ' aria-hidden="true">' +
      '<path d="M10 164 H310" opacity=".5"/>' +
      '<path d="M108 164 V30 H212 V164"/><path d="M102 30 H218 M104 44 H216" />' +
      '<path d="M122 52 h18 v24 h-18 Z M151 52 h18 v24 h-18 Z M180 52 h18 v24 h-18 Z"/>' +
      '<path d="M122 86 h18 v28 h-18 Z M151 86 h18 v28 h-18 Z M180 86 h18 v28 h-18 Z"/>' +
      '<path d="M116 118 H204" opacity=".6"/>' +
      '<path d="M122 128 h18 v24 h-18 Z M180 128 h18 v24 h-18 Z"/>' +
      '<path d="M151 164 V136 a9 9 0 0 1 18 0 V164 M151 136 h18" />' +
      '<path d="M84 164 V150 H108 M212 150 H236 V164 M88 150 v14 M96 150 v14 M104 150 v14 M216 150 v14 M224 150 v14 M232 150 v14" opacity=".55"/>' +
      '<path d="M60 164 V60 H108 M212 60 H260 V164" opacity=".3"/></svg>',
    // A red-brick Mayfair mansion block: bays, gables and dormers.
    block:
      '<svg viewBox="0 0 320 180" ' + S + ' aria-hidden="true">' +
      '<path d="M10 164 H310" opacity=".5"/>' +
      '<path d="M70 164 V48 H250 V164"/><path d="M64 48 H256"/>' +
      '<path d="M90 48 V30 L110 16 L130 30 V48 M190 48 V30 L210 16 L230 30 V48"/>' +
      '<path d="M104 30 h12 v12 h-12 Z M204 30 h12 v12 h-12 Z M152 36 h16 v12 h-16 Z"/>' +
      '<path d="M88 60 h44 v96 h-44 Z M188 60 h44 v96 h-44 Z" opacity=".75"/>' +
      '<path d="M96 66 h12 v18 h-12 Z M112 66 h12 v18 h-12 Z M96 94 h12 v18 h-12 Z M112 94 h12 v18 h-12 Z M96 122 h12 v18 h-12 Z M112 122 h12 v18 h-12 Z"/>' +
      '<path d="M196 66 h12 v18 h-12 Z M212 66 h12 v18 h-12 Z M196 94 h12 v18 h-12 Z M212 94 h12 v18 h-12 Z M196 122 h12 v18 h-12 Z M212 122 h12 v18 h-12 Z"/>' +
      '<path d="M146 66 h28 v18 h-28 Z M146 94 h28 v18 h-28 Z"/>' +
      '<path d="M148 164 V128 a12 12 0 0 1 24 0 V164"/><path d="M140 122 h40" opacity=".6"/></svg>'
  };

  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }

  function card(h) {
    var facts = (h.facts || []).concat(h.kind === "rent" ? ["To let"] : []);
    return '<article class="pc-card">' +
      '<div class="pc-draw">' + (DRAW[h.drawing] || DRAW.townhouse) + '<span class="pc-ref">' + esc(h.ref) + "</span></div>" +
      '<div class="pc-body"><p class="pc-area">' + esc(h.area) + "</p>" +
      "<h3>" + esc(h.title) + "</h3>" +
      '<p class="pc-price">' + esc(h.price) + "</p>" +
      (facts.length ? '<ul class="pc-facts">' + facts.map(function (f) { return "<li>" + esc(f) + "</li>"; }).join("") + "</ul>" : '<ul class="pc-facts"><li>Details on request</li></ul>') +
      ((h.notes || []).length ? '<ul class="pc-notes">' + h.notes.map(function (n) { return "<li>" + esc(n) + "</li>"; }).join("") + "</ul>" : "") +
      '<button type="button" class="pc-req" data-ref="' + esc(h.ref) + '">Request the private brochure</button></div></article>';
  }

  var homes = [], PAGE = 6, shown = PAGE;
  var more = document.createElement("button");
  more.type = "button"; more.className = "btn dark"; more.id = "pc-more"; more.style.marginTop = "26px";
  root.insertAdjacentElement("afterend", more);
  // Same as "For sale & to let": first six homes, then a button to show the rest.
  function render() {
    root.innerHTML = homes.slice(0, shown).map(card).join("");
    more.style.display = homes.length <= shown ? "none" : "";
    more.textContent = "Show all " + homes.length;
  }
  more.addEventListener("click", function () { shown = 1e6; render(); });
  fetch("offmarket.json", { cache: "no-cache" })
    .then(function (r) { return r.ok ? r.json() : []; })
    .then(function (list) {
      homes = Array.isArray(list) ? list : [];
      if (!homes.length) return; // the section stays hidden until there is something to show
      render();
      section.hidden = false;
      var link = document.querySelector("[data-pc-link]");
      if (link) link.hidden = false;
    })
    .catch(function () {});

  // Brochure request dialog
  var dlg = document.getElementById("pc-dialog");
  var form = dlg && dlg.querySelector("form");
  var current = null;
  root.addEventListener("click", function (e) {
    var b = e.target.closest(".pc-req");
    if (!b || !dlg) return;
    current = homes.filter(function (h) { return h.ref === b.dataset.ref; })[0];
    if (!current) return;
    dlg.querySelector(".pc-d-title").textContent = current.title;
    dlg.querySelector(".pc-d-meta").textContent = current.area + " · " + current.ref;
    form.hidden = false; form.reset();
    var done = dlg.querySelector(".pc-done"); if (done) done.hidden = true;
    dlg.querySelector(".pc-msg").textContent = "";
    if (dlg.showModal) dlg.showModal(); else dlg.setAttribute("open", "");
    var n = form.elements.namedItem("name"); if (n) n.focus();
  });
  if (dlg) {
    dlg.querySelector(".pc-close").addEventListener("click", function () { dlg.close ? dlg.close() : dlg.removeAttribute("open"); });
    dlg.addEventListener("click", function (e) { if (e.target === dlg) dlg.close(); });
  }
  if (form) form.addEventListener("submit", function (e) {
    e.preventDefault();
    var f = form.elements, msg = dlg.querySelector(".pc-msg"), btn = form.querySelector("button[type=submit]");
    var name = f.namedItem("name").value.trim(), email = f.namedItem("email").value.trim();
    msg.className = "pc-msg err";
    if (!name) { msg.textContent = "Please enter your name."; f.namedItem("name").focus(); return; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) { msg.textContent = "Please enter a valid email address."; f.namedItem("email").focus(); return; }
    var phone = f.namedItem("phone").value.trim();
    if (phone.replace(/\D/g, "").length < 7) { msg.textContent = "Please enter a telephone number so a broker can call you."; f.namedItem("phone").focus(); return; }
    var role = form.querySelector("input[name=role]:checked");
    var body = new URLSearchParams();
    body.set("type", "brochure");
    body.set("name", name); body.set("email", email);
    body.set("phone", phone);
    body.set("role", role ? role.value : "");
    body.set("message", f.namedItem("message").value.trim());
    body.set("consent", f.namedItem("consent").checked ? "yes" : "");
    body.set("ref", current.ref); body.set("title", current.title); body.set("rex", current.rex || "");
    body.set("site", location.hostname.replace(/^www\./, "")); body.set("page", location.origin + location.pathname);
    body.set("company", f.namedItem("company").value);
    btn.disabled = true; msg.className = "pc-msg"; msg.textContent = "Sending…";
    fetch(HOOK, { method: "POST", mode: "no-cors", body: body })
      .then(function () {
        form.hidden = true;
        var d = dlg.querySelector(".pc-done"); d.hidden = false;
        var h = d.querySelector("h3"); if (h) h.focus();
        if (window.plausible) window.plausible("Brochure request", { props: { ref: current.ref } });
      })
      .catch(function () { msg.className = "pc-msg err"; msg.innerHTML = 'That did not send. Please email <a href="mailto:ae@areteandco.com">ae@areteandco.com</a>.'; })
      .then(function () { btn.disabled = false; });
  });
})();
