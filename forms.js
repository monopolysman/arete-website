/* Enquiry forms on the landlord, valuation and broker pages. Same route as the homepage form:
   Zapier, then Rex, then an email to us. Nothing is stored on this website. */
(function () {
  "use strict";
  var HOOK = "https://hooks.zapier.com/hooks/catch/29611551/uiifdNYJye65wx3M/";
  document.querySelectorAll("form[data-enquiry]").forEach(function (f) {
    var st = f.querySelector("[role=status]"), btn = f.querySelector("button[type=submit]");
    f.addEventListener("submit", function (e) {
      e.preventDefault();
      var d = Object.fromEntries(new FormData(f));
      if (!d.name.trim() || !/^\S+@\S+\.\S+$/.test(d.email.trim())) { st.textContent = "Please add your name and a valid email address so we can reply."; return; }
      var lines = [f.dataset.enquiry];
      f.querySelectorAll("[data-label]").forEach(function (i) { if (i.value.trim()) lines.push(i.dataset.label + ": " + i.value.trim()); });
      var topic = d.purpose === "Letting" ? "Letting a property" : f.dataset.topic;
      var body = new URLSearchParams({ type: "contact", name: d.name.trim(), email: d.email.trim(), phone: (d.tel || "").trim(), topic: topic, message: lines.join("\n"), company: d.company || "", site: "areteandco.com", page: location.origin + location.pathname });
      btn.disabled = true; st.textContent = "Sending…";
      fetch(HOOK, { method: "POST", mode: "no-cors", body: body }).then(function () {
        st.textContent = "Thank you, " + d.name.trim().split(/\s+/)[0] + ". Your message is with us and we will reply to you personally.";
        f.reset(); btn.disabled = false;
        if (window.plausible) window.plausible("Contact enquiry sent", { props: { topic: topic } });
      }).catch(function () { btn.disabled = false; st.textContent = "That did not send. Please try again, or email ae@areteandco.com."; });
    });
  });
})();
