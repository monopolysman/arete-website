/* Arete & Co property page: one page per listing, like Rightmove or Zoopla.
   URL: /property.html?id=<Rex listing id>. Reads listings.json (built from Rex) and agents.json
   (who looks after each listing). Roads and districts only, never house or flat numbers.
   The enquiry form opens a ready-written email or WhatsApp to the broker in charge;
   nothing is stored on this website. */
(function () {
  "use strict";
  var root = document.getElementById("pp");
  var bar = document.getElementById("ppbar");
  var id = new URLSearchParams(location.search).get("id");

  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function plural(n, w) { return n ? n + " " + w + (n > 1 ? "s" : "") : ""; }
  function missing() {
    root.innerHTML = '<div class="pp-missing"><h1>This home is no longer available</h1><p>It may have been sold or let. Please see what we are currently offering, or ask us about a private search.</p><p><a class="btn dark" href="/#listings">See current homes</a></p></div>';
  }

  Promise.all([
    fetch("/listings.json", { cache: "no-cache" }).then(function (r) { return r.ok ? r.json() : []; }),
    fetch("/agents.json", { cache: "no-cache" }).then(function (r) { return r.ok ? r.json() : {}; }).catch(function () { return {}; }),
    fetch("/details.json", { cache: "no-cache" }).then(function (r) { return r.ok ? r.json() : {}; }).catch(function () { return {}; })
  ]).then(function (res) { // if Rex is down, swap in our own copies of the photos (photos.js)
    var x = (res[0] || []).filter(function (l) { return String(l.id) === String(id); })[0];
    if (!x || !window.areteLocalPhotos) return res;
    return window.areteLocalPhotos(x).then(function (ours) { if (ours) { x.images = ours; x.imageAlts = null; } return res; });
  }).then(function (res) {
    var h = (res[0] || []).filter(function (x) { return String(x.id) === String(id); })[0];
    if (!h) return missing();
    var A = res[1] || {}, brokers = A.brokers || {};
    var bkey = (A.listings || {})[String(h.id)] || A.default || "alex";
    var b = brokers[bkey] || {
      name: "Alex Evagora", title: "Founder", email: "ae@areteandco.com", tel: "+447703624175", telShow: "+44 7703 624175", wa: "447888868473", photo: "team/alex.jpg"
    };
    var first = b.name.split(" ")[0];
    var sale = h.kind === "sale";
    var label = (sale ? "For sale" : h.term || "To let") + " · " + h.area + ", " + h.district;
    var title = h.road + ", " + h.area + " " + h.district;
    var about = h.road + ", " + h.area + " " + h.district + " (" + h.price + ")";
    var url = location.origin + "/property.html?id=" + h.id;
    var facts = [h.beds === 0 ? "Studio" : plural(h.beds, "bedroom"), plural(h.baths, "bathroom"), h.sqft ? h.sqft.toLocaleString("en-GB") + " sq ft" : "", h.tenure || "",
      h.available ? "Available " + new Date(h.available + "T12:00:00").toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" }) : ""].filter(Boolean);
    var imgs = h.images || [];
    // Key information: the same set on every home. Values come from details.json; anything not held yet says so.
    var k = (res[2] || {})[String(h.id)] || {};
    var ten = k.tenure || h.tenure, held = !ten || !/^freehold$/i.test(ten);
    var info = [[sale ? "Price" : "Rent", h.price]].concat(sale
      ? [["Tenure", ten]].concat(held ? [["Lease", k.lease], ["Service charge", k.serviceCharge], ["Ground rent", k.groundRent]] : [])
      : [["Deposit", k.deposit], ["Furnishing", k.furnishing]],
      [["Council tax band", k.councilTax], ["Energy rating (EPC)", k.epc], ["Parking", k.parking], ["Utilities and broadband", k.utilities]]);

    document.title = h.seoTitle || (h.road + ", " + h.area + " | " + h.price + " | Arete & Co");
    var md = document.querySelector('meta[name="description"]');
    var metaDesc = h.seoDescription || ((sale ? "For sale: " : "To let: ") + [h.beds === 0 ? "Studio" : plural(h.beds, "bedroom"), "home on " + h.road + ", " + h.area + ", " + h.price].filter(Boolean).join(" ") + ". Arete & Co.");
    if (md) md.setAttribute("content", metaDesc);
    // Search engines: canonical link and structured data for this listing (road and district only, never a house number)
    var canon = document.querySelector('link[rel="canonical"]') || document.head.appendChild(Object.assign(document.createElement("link"), { rel: "canonical" }));
    canon.href = "https://www.areteandco.com/property.html?id=" + h.id;
    var ld = document.createElement("script"); ld.type = "application/ld+json";
    ld.textContent = JSON.stringify({
      "@context": "https://schema.org", "@type": "RealEstateListing", name: document.title, description: metaDesc, url: canon.href,
      image: (h.images || []).slice(0, 6).map(function (u) { return new URL(u, location.origin).href; }),
      offers: { "@type": "Offer", price: String(h.price).replace(/[^0-9.]/g, "") || undefined, priceCurrency: "GBP",
        businessFunction: sale ? "http://purl.org/goodrelations/v1#Sell" : "http://purl.org/goodrelations/v1#LeaseOut",
        seller: { "@type": "RealEstateAgent", name: "Arete & Co", url: "https://www.areteandco.com" } },
      about: { "@type": "Accommodation", numberOfBedrooms: h.beds || undefined, numberOfBathroomsTotal: h.baths || undefined,
        floorSize: h.sqft ? { "@type": "QuantitativeValue", value: h.sqft, unitCode: "FTK" } : undefined,
        address: { "@type": "PostalAddress", streetAddress: h.road, addressLocality: h.area, postalCode: h.district, addressRegion: "London", addressCountry: "GB" } }
    });
    document.head.appendChild(ld);

    var waHello = "Hello " + first + ", I'm interested in " + about + " on the Arete & Co website: " + url;
    var mailHello = "mailto:" + b.email + "?cc=ae@areteandco.com&subject=" + encodeURIComponent("Enquiry: " + h.road + ", " + h.area) + "&body=" + encodeURIComponent("Hello " + first + ",\n\nI'm interested in " + about + ".\n" + url + "\n\n");

    root.innerHTML =
      '<a class="pp-back" href="/#listings">← All homes ' + (sale ? "for sale" : "to let") + "</a>" +
      '<div class="pp-gal">' +
        '<div class="pp-track" id="pptrack">' + imgs.map(function (u, i) { return '<img src="' + esc(u) + '" alt="' + esc((h.imageAlts || [])[i] || (h.road + ", photograph " + (i + 1))) + '"' + (i ? ' loading="lazy"' : "") + ' decoding="async">'; }).join("") + "</div>" +
        (imgs.length > 1 ? '<button type="button" class="pp-nav pp-prev" aria-label="Previous photograph">‹</button><button type="button" class="pp-nav pp-next" aria-label="Next photograph">›</button><span class="pp-count" id="ppcount">1 / ' + imgs.length + "</span>" : "") +
        '<span class="pp-staged" id="ppstaged" hidden style="position:absolute;left:12px;bottom:12px;background:rgba(46,19,24,.78);color:#fff;font-size:12px;letter-spacing:.04em;padding:4px 10px;border-radius:999px">Virtually staged</span>' +
      "</div>" +
      (imgs.length > 1 ? '<div class="pp-thumbs" id="ppthumbs">' + imgs.map(function (u, i) { return '<button type="button" aria-label="Photograph ' + (i + 1) + '"' + (i ? "" : ' aria-current="true"') + '><img src="' + esc(u) + '" alt="" loading="lazy"></button>'; }).join("") + "</div>" : "") +
      (h.imageNote ? '<p class="pp-imgnote" style="font-size:13px;line-height:1.5;opacity:.75;margin:10px 0 0">' + esc(h.imageNote) + "</p>" : "") +
      '<div class="pp-grid"><div>' +
        '<span class="kicker">' + esc(label) + "</span>" +
        "<h1>" + esc(h.road) + "</h1>" +
        '<p class="pc-price">' + esc(h.price) + "</p>" +
        '<ul class="pc-facts">' + facts.map(function (f) { return "<li>" + esc(f) + "</li>"; }).join("") + "</ul>" +
        (h.heading && h.description ? '<p style="font-size:19px;line-height:1.6;margin:22px 0 0">' + esc(h.heading) + "</p>" : "") +
        "<h2>About this home</h2>" +
        '<div class="pp-desc">' + esc(h.description || h.heading || "") + "</div>" +
        '<h2>Key information</h2><dl class="pp-key">' + info.map(function (r) { return "<div><dt>" + r[0] + "</dt><dd>" + (r[1] ? esc(r[1]) : '<a href="#ppform">Ask us</a>') + "</dd></div>"; }).join("") + "</dl>" +
        ((h.floorplans || []).length ? '<h2>Floorplan</h2><div class="pp-fp">' + h.floorplans.map(function (u) { return '<img src="' + esc(u) + '" alt="Floorplan, ' + esc(h.road) + '" loading="lazy">'; }).join("") + "</div>" : "") +
        '<p class="pc-foot" style="margin-top:28px">' + (sale ? "Asking price" : "Rent") + " as shown. Particulars are a guide only and do not form part of any contract. Exact address shared on enquiry.</p>" +
      "</div>" +
      '<aside class="pp-side">' +
        '<div class="pp-card">' +
          '<a class="pp-agent" href="/' + esc(bkey) + '/" style="text-decoration:none;color:inherit"><img src="/' + esc(b.photo) + '" alt=""><div><b>' + esc(b.name) + "</b><span>" + esc(b.title) + ", Arete &amp; Co · View profile</span></div></a>" +
          '<div class="pp-acts">' +
            '<a class="btn pp-wa" id="ppwa" href="https://wa.me/' + esc(b.wa) + "?text=" + encodeURIComponent(waHello) + '" target="_blank" rel="noopener">WhatsApp ' + esc(first) + "</a>" +
            '<a class="btn dark" id="ppmail" href="' + esc(mailHello) + '">Email ' + esc(first) + "</a>" +
            '<a class="btn" id="pptel" href="tel:' + esc(b.tel) + '" style="box-shadow:inset 0 0 0 1px var(--rule)">Call ' + esc(b.telShow) + "</a>" +
          "</div>" +
        "</div>" +
        '<div class="pp-card"><h3>' + (sale ? "Arrange a viewing" : "Arrange a viewing") + "</h3>" +
          '<form id="ppform" novalidate>' +
            '<label>Your name<input name="name" autocomplete="name" required></label>' +
            '<label>Email<input name="email" type="email" autocomplete="email" required></label>' +
            '<label>Telephone<input name="tel" type="tel" autocomplete="tel"></label>' +
            '<label>I would like to<select name="want"><option>Arrange a viewing</option><option>Receive more details</option><option>Make an offer</option><option>Ask a question</option></select></label>' +
            '<input name="company" tabindex="-1" autocomplete="off" aria-hidden="true" style="position:absolute;left:-9999px;width:1px;height:1px">' +
            '<label>Message (optional)<textarea name="msg" placeholder="' + (sale ? "Your position, timing, or any questions" : "Move-in date, length of let, or any questions") + '"></textarea></label>' +
            '<div class="pp-btns"><button class="btn dark" type="submit">Send enquiry</button><button class="btn pp-wa" type="button" id="ppformwa">Send on WhatsApp</button></div>' +
            '<p class="pp-note" id="ppstatus" role="status">Goes straight to ' + esc(first) + ' and is recorded in our client system so we can reply. <a href="/legal.html#privacy">Privacy</a>.</p>' +
          "</form>" +
        "</div>" +
      "</aside></div>";

    bar.innerHTML = '<a class="wa" href="' + root.querySelector("#ppwa").getAttribute("href") + '" target="_blank" rel="noopener">WhatsApp</a><a href="#ppform">Enquire</a><a href="tel:' + esc(b.tel) + '">Call</a>';
    bar.hidden = false;

    // Gallery
    var track = document.getElementById("pptrack"), count = document.getElementById("ppcount"), thumbs = document.getElementById("ppthumbs");
    function cur() { return Math.round(track.scrollLeft / Math.max(track.clientWidth, 1)); }
    function go(i) { track.scrollTo({ left: i * track.clientWidth, behavior: "smooth" }); }
    var stagedTag = document.getElementById("ppstaged");
    function markStaged(i) { if (stagedTag) stagedTag.hidden = !/virtually staged/i.test((h.imageAlts || [])[i] || ""); }
    markStaged(0);
    if (count) {
      root.querySelector(".pp-prev").addEventListener("click", function () { go(Math.max(0, cur() - 1)); });
      root.querySelector(".pp-next").addEventListener("click", function () { go(Math.min(imgs.length - 1, cur() + 1)); });
      track.addEventListener("scroll", function () {
        var i = cur(); count.textContent = (i + 1) + " / " + imgs.length;
        markStaged(i);
        Array.prototype.forEach.call(thumbs.children, function (t, j) { t.setAttribute("aria-current", j === i ? "true" : "false"); });
      }, { passive: true });
      Array.prototype.forEach.call(thumbs.children, function (t, j) { t.addEventListener("click", function () { go(j); }); });
      document.addEventListener("keydown", function (e) { if (e.target.closest && e.target.closest("form")) return; if (e.key === "ArrowLeft") go(Math.max(0, cur() - 1)); if (e.key === "ArrowRight") go(Math.min(imgs.length - 1, cur() + 1)); });
    }

    // Enquiry form
    var f = document.getElementById("ppform"), st = document.getElementById("ppstatus");
    function compose() {
      var d = Object.fromEntries(new FormData(f));
      if (!d.name.trim() || !/^\S+@\S+\.\S+$/.test(d.email.trim())) { st.textContent = "Please add your name and a valid email address so " + first + " can reply."; return null; }
      return {
        subject: (sale ? "Sales" : "Lettings") + " enquiry: " + h.road + ", " + h.area + " (" + d.want + ")",
        body: "Property: " + about + "\n" + url + "\n\nName: " + d.name + "\nEmail: " + d.email + "\nTelephone: " + (d.tel || "-") + "\nI would like to: " + d.want + "\n\n" + (d.msg || "")
      };
    }
    function ping(ev) { if (window.plausible) window.plausible(ev, { props: { listing: h.road, broker: first } }); }
    var HOOK = "https://hooks.zapier.com/hooks/catch/29611551/uiifdNYJye65wx3M/";
    f.addEventListener("submit", function (e) {
      e.preventDefault(); var m = compose(); if (!m) return;
      var d = Object.fromEntries(new FormData(f));
      var body = new URLSearchParams();
      body.set("type", "enquiry"); body.set("listing", String(h.id)); body.set("title", about);
      body.set("name", d.name.trim()); body.set("email", d.email.trim()); body.set("phone", (d.tel || "").trim());
      body.set("want", d.want); body.set("message", d.msg || ""); body.set("company", d.company || "");
      body.set("site", "areteandco.com"); body.set("page", url);
      var btn = f.querySelector("button[type=submit]"); btn.disabled = true; st.textContent = "Sending…";
      fetch(HOOK, { method: "POST", mode: "no-cors", body: body })
        .then(function () {
          f.innerHTML = '<p style="font-size:17px;line-height:1.6;margin:0">Thank you, ' + esc(d.name.trim().split(/\s+/)[0]) + ". " + esc(first) + " has your enquiry and will be in touch with you personally shortly.</p>" +
            '<p class="pp-note">Prefer to talk now? <a href="' + esc(document.getElementById("ppwa").getAttribute("href")) + '" target="_blank" rel="noopener">WhatsApp ' + esc(first) + '</a> or call <a href="tel:' + esc(b.tel) + '">' + esc(b.telShow) + "</a>.</p>";
          ping("Property enquiry sent");
        })
        .catch(function () {
          btn.disabled = false;
          st.innerHTML = 'That did not send. Please try again, or <a href="mailto:' + esc(b.email) + "?subject=" + encodeURIComponent(m.subject) + "&body=" + encodeURIComponent(m.body) + '">email ' + esc(first) + "</a>.";
        });
    });
    document.getElementById("ppformwa").addEventListener("click", function () {
      var m = compose(); if (!m) return;
      window.open("https://wa.me/" + b.wa + "?text=" + encodeURIComponent(m.subject + "\n" + m.body), "_blank", "noopener");
      ping("Property enquiry WhatsApp");
    });
    ["ppwa", "ppmail", "pptel"].forEach(function (k) { var a = document.getElementById(k); if (a) a.addEventListener("click", function () { ping("Property contact " + k.slice(2)); }); });
    ping("Property page");
  }).catch(missing);
})();
