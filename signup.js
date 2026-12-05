/* Arete & Co private list sign-up.
   Sends name, email, interests and consent to Arete's Zapier hook, which adds the person
   to Rex (source: Internet (Our Website)) and emails Alex. No cookies, no browser storage.
   Options on the <script> tag:
     data-site     which site this is (areteandco.com, areteyachts.com, aretejets.com)
     data-preset   interest ticked by default (e.g. "yachting")
     data-slidein  "1" to offer the list in a quiet panel once the visitor has read most of the page
     data-dark     "1" for dark pages (the yachts and jets holding pages) */
(function () {
  "use strict";
  var HOOK = "https://hooks.zapier.com/hooks/catch/29611551/uiifdNYJye65wx3M/";
  var me = document.currentScript;
  var site = (me && me.dataset.site) || location.hostname.replace(/^www\./, "");
  var preset = (me && me.dataset.preset) || "";
  var dark = me && me.dataset.dark === "1";
  var privacy = "https://www.areteandco.com/legal.html#privacy";
  var INTERESTS = [
    ["buying", "Buying"], ["selling", "Selling"], ["renting", "Renting"], ["letting", "Letting"],
    ["asset-management", "Asset management"], ["yachting", "Yachting"], ["aviation", "Aviation"]
  ];

  var css =
    ".pl{--pl-ink:" + (dark ? "#f6f4ee" : "#2c2224") + ";--pl-muted:" + (dark ? "#c5c1b9" : "#74686a") + ";--pl-rule:" + (dark ? "rgba(246,244,238,.22)" : "#e0d9ce") +
    ";--pl-line:" + (dark ? "#3f8a86" : "#2f7471") + ";--pl-btn:" + (dark ? "#f6f4ee" : "#401c22") + ";--pl-btn-ink:" + (dark ? "#10293d" : "#f6f4ee") + ";color:var(--pl-ink);font-family:Outfit,'Helvetica Neue',Arial,sans-serif;font-weight:300}" +
    ".pl h2,.pl h3{font-family:'Cormorant Garamond',Georgia,serif;font-weight:500;line-height:1.1;margin:0 0 8px}" +
    ".pl p{margin:0 0 14px;color:var(--pl-muted);font-size:15px;line-height:1.6;max-width:52ch}" +
    ".pl form{display:grid;gap:12px}" +
    ".pl .r2{display:grid;grid-template-columns:1fr 1fr;gap:12px}@media(max-width:560px){.pl .r2{grid-template-columns:1fr}}" +
    ".pl label.f{display:grid;gap:5px;font-size:13px;color:var(--pl-muted)}" +
    ".pl input[type=text],.pl input[type=email]{font:300 16px Outfit,Arial,sans-serif;color:var(--pl-ink);background:transparent;border:0;border-bottom:1px solid var(--pl-rule);padding:8px 0;border-radius:0}" +
    ".pl input[type=text]:focus,.pl input[type=email]:focus{outline:none;border-color:var(--pl-line)}" +
    ".pl fieldset{border:0;padding:0;margin:4px 0 0}.pl legend{font-size:13px;color:var(--pl-muted);margin-bottom:8px;padding:0}" +
    ".pl .chips{display:flex;flex-wrap:wrap;gap:8px}" +
    ".pl .chips label{position:relative;cursor:pointer}.pl .chips input{position:absolute;opacity:0;inset:0;cursor:pointer}" +
    ".pl .chips span{display:inline-block;font-size:14px;padding:6px 14px;border-radius:999px;box-shadow:inset 0 0 0 1px var(--pl-rule);transition:box-shadow .15s,background .15s}" +
    ".pl .chips input:checked+span{box-shadow:inset 0 0 0 1px var(--pl-line);background:" + (dark ? "rgba(63,138,134,.18)" : "rgba(47,116,113,.08)") + "}" +
    ".pl .chips input:focus-visible+span{outline:2px solid var(--pl-line);outline-offset:2px}" +
    ".pl .consent{display:flex;gap:10px;align-items:flex-start;font-size:13px;line-height:1.5;color:var(--pl-muted)}.pl .consent input{-webkit-appearance:checkbox;appearance:auto;width:16px;height:16px;min-height:0;flex:none;margin:3px 0 0;padding:0;accent-color:var(--pl-line)}" +
    ".pl .consent a{color:inherit}" +
    ".pl .hp{position:absolute;left:-9999px;width:1px;height:1px;overflow:hidden}" +
    ".pl button.go{justify-self:start;min-height:46px;padding:11px 24px;border-radius:999px;border:0;background:var(--pl-btn);color:var(--pl-btn-ink);font:400 15px Outfit,Arial,sans-serif;letter-spacing:.02em;cursor:pointer}" +
    ".pl button.go[disabled]{opacity:.6;cursor:default}" +
    ".pl .msg{font-size:14px;min-height:1.4em;margin:0;color:var(--pl-muted)}.pl .msg.err{color:" + (dark ? "#f0b8b8" : "#8a2a2a") + "}" +
    ".pl .done h3{margin-bottom:6px}" +
    ".pl-panel{position:fixed;right:24px;bottom:24px;z-index:60;width:min(420px,calc(100vw - 32px));max-height:calc(100vh - 48px);overflow:auto;background:#fcfbf8;border:1px solid #e0d9ce;border-top:2px solid #2f7471;padding:26px 26px 22px;box-shadow:0 18px 50px rgba(44,34,36,.16);transform:translateY(16px);opacity:0;transition:transform .35s ease,opacity .35s ease}" +
    ".pl-panel.show{transform:none;opacity:1}" +
    ".pl-panel .x{position:absolute;top:10px;right:12px;background:none;border:0;font:300 26px/1 Outfit,Arial,sans-serif;color:#74686a;cursor:pointer;padding:4px 8px}" +
    ".pl-panel h3{font-size:28px}.pl-panel.mini{padding:18px 20px}.pl-panel.mini h3{font-size:22px;margin:0 0 4px}.pl-panel.mini p{font-size:14px;margin:0 0 12px}.pl-panel.mini .go{min-height:40px;padding:8px 18px}" +
    "@media(max-width:560px){.pl-panel{right:16px;left:16px;bottom:16px;width:auto;padding:22px 20px 18px}}" +
    "@media(prefers-reduced-motion:reduce){.pl-panel{transition:none}}";
  var st = document.createElement("style");
  st.textContent = css;
  document.head.appendChild(st);

  var uid = 0;
  function formHTML(heading, lede, level) {
    var id = "pl" + (++uid);
    var chips = INTERESTS.map(function (i) {
      return '<label><input type="checkbox" name="interests" value="' + i[0] + '"' + (i[0] === preset ? " checked" : "") + "><span>" + i[1] + "</span></label>";
    }).join("");
    return (
      "<" + level + ' id="' + id + 'h">' + heading + "</" + level + "><p>" + lede + "</p>" +
      '<form novalidate aria-labelledby="' + id + 'h">' +
      '<div class="r2"><label class="f">Your name<input type="text" name="name" autocomplete="name" required maxlength="120"></label>' +
      '<label class="f">Email<input type="email" name="email" autocomplete="email" required maxlength="160"></label></div>' +
      '<fieldset><legend>I\'m interested in</legend><div class="chips">' + chips + "</div></fieldset>" +
      '<label class="hp" aria-hidden="true">Company<input type="text" name="company" tabindex="-1" autocomplete="off"></label>' +
      '<label class="consent"><input type="checkbox" name="consent" value="yes"><span>I would like to receive occasional emails from Arete &amp; Co. I can unsubscribe at any time. See our <a href="' + privacy + '">privacy notice</a>.</span></label>' +
      '<button class="go" type="submit">Join the private list</button>' +
      '<p class="msg" role="status" aria-live="polite"></p></form>'
    );
  }

  function wire(root, onDone) {
    var form = root.querySelector("form");
    var msg = root.querySelector(".msg");
    var btn = root.querySelector("button.go");
    var f = form.elements;
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var name = f.namedItem("name").value.trim();
      var email = f.namedItem("email").value.trim();
      var interests = Array.prototype.map.call(form.querySelectorAll("input[name=interests]:checked"), function (c) { return c.value; });
      msg.className = "msg err";
      if (!name) { msg.textContent = "Please enter your name."; f.namedItem("name").focus(); return; }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) { msg.textContent = "Please enter a valid email address."; f.namedItem("email").focus(); return; }
      if (!f.namedItem("consent").checked) { msg.textContent = "Please tick the box to agree to receive our emails."; f.namedItem("consent").focus(); return; }
      var body = new URLSearchParams();
      body.set("name", name);
      body.set("email", email);
      body.set("interests", interests.join(","));
      body.set("consent", "yes");
      body.set("site", site);
      body.set("page", location.origin + location.pathname);
      body.set("company", f.namedItem("company").value);
      btn.disabled = true;
      msg.className = "msg";
      msg.textContent = "Sending…";
      fetch(HOOK, { method: "POST", mode: "no-cors", body: body })
        .then(function () {
          root.innerHTML = '<div class="done"><h3 tabindex="-1">Thank you, ' + name.split(/\s+/)[0].replace(/[<>&"]/g, "") + ".</h3><p>You are on the Arete &amp; Co private list. We write rarely, and only when we have something worth sharing.</p></div>";
          var h = root.querySelector("h3"); if (h) h.focus();
          if (window.plausible) window.plausible("Private list sign-up", { props: { site: site } });
          if (onDone) onDone();
        })
        .catch(function () {
          btn.disabled = false;
          msg.className = "msg err";
          msg.innerHTML = 'That did not send. Please try again, or email <a href="mailto:ae@areteandco.com">ae@areteandco.com</a>.';
        });
    });
  }

  // Inline sign-up wherever the page has a placeholder.
  Array.prototype.forEach.call(document.querySelectorAll("[data-private-list]"), function (el) {
    el.classList.add("pl");
    el.innerHTML = formHTML(el.dataset.heading || "The private list", el.dataset.lede || "Off-market homes, new instructions and market notes, sent rarely and only to those who ask.", el.dataset.level || "h3");
    wire(el);
  });

  // Quiet panel once the visitor has read most of the page. Shown at most once per visit,
  // never if they have already joined, and never while they are filling in another form.
  if (me && me.dataset.slidein === "1") {
    var shown = false, joined = false;
    var inline = document.querySelector("[data-private-list]");
    var onScroll = function () {
      if (shown || joined) return;
      var doc = document.documentElement;
      var depth = (window.scrollY + window.innerHeight) / Math.max(doc.scrollHeight, 1);
      var active = document.activeElement;
      if (depth < 0.55 || (active && /INPUT|TEXTAREA|SELECT/.test(active.tagName))) return;
      if (inline) {
        var r = inline.getBoundingClientRect();
        if (r.top < window.innerHeight && r.bottom > 0) return; // the inline form is already on screen
      }
      shown = true;
      window.removeEventListener("scroll", onScroll);
      var p = document.createElement("aside");
      p.className = "pl pl-panel";
      p.setAttribute("aria-label", "Join the Arete & Co private list");
      var mini = window.innerWidth < 600 && inline;
      if (mini) p.classList.add("mini");
      p.innerHTML = '<button class="x" type="button" aria-label="Close">×</button><div class="in">' + (mini
        ? '<h3>The private list</h3><p>Off-market homes, before they are seen anywhere else.</p><button class="go" type="button">Join the list</button>'
        : formHTML("The private list", "Off-market homes and new instructions, before they are seen anywhere else. Sent rarely.", "h3")) + "</div>";
      document.body.appendChild(p);
      requestAnimationFrame(function () { p.classList.add("show"); });
      var close = function () { p.classList.remove("show"); setTimeout(function () { p.remove(); }, 400); document.removeEventListener("keydown", esc); };
      var esc = function (e) { if (e.key === "Escape") close(); };
      p.querySelector(".x").addEventListener("click", close);
      document.addEventListener("keydown", esc);
      if (mini) {
        p.querySelector(".in .go").addEventListener("click", function () {
          close(); inline.scrollIntoView({ behavior: "smooth", block: "start" });
          setTimeout(function () { var n = inline.querySelector("input[name=name]"); if (n) n.focus({ preventScroll: true }); }, 600);
        });
      } else {
        wire(p.querySelector(".in"), function () { joined = true; setTimeout(close, 4000); });
      }
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    // If someone joins inline first, never show the panel.
    document.addEventListener("submit", function (e) { if (e.target.closest && e.target.closest("[data-private-list]")) joined = true; }, true);
  }
})();
