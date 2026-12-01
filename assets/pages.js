/* Aerchain site library · small behaviors for tabs, bars, the live product-panel loop, filters and forms. */
(function () {
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Tabs (shifts, layers)
  document.querySelectorAll("[data-tabs]").forEach(function (t) {
    var btns = t.querySelectorAll(".list button"), panes = t.querySelectorAll(".pane > div");
    btns.forEach(function (b, i) {
      b.addEventListener("click", function () {
        btns.forEach(function (x, j) { x.setAttribute("aria-selected", i === j ? "true" : "false"); });
        panes.forEach(function (p, j) { p.classList.toggle("on", i === j); });
      });
    });
  });

  // Bars animate in when seen
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("go"); io.unobserve(e.target); } });
  }, { threshold: 0.3 });
  document.querySelectorAll(".mw").forEach(function (el) { if (reduce) el.classList.add("go"); else io.observe(el); });

  // Live card in hero: steps tick through, one stops at "Needs you", then resolves
  document.querySelectorAll("[data-live]").forEach(function (card) {
    var items = [].slice.call(card.querySelectorAll("li")), stat = card.querySelector("[data-stat]");
    if (reduce || !items.length) return;
    var needAt = items.findIndex(function (li) { return li.classList.contains("need"); });
    function run() {
      items.forEach(function (li) { li.classList.remove("done"); li.classList.add("wait"); });
      if (stat) stat.textContent = "Running";
      var i = 0;
      (function next() {
        if (i >= items.length) { setTimeout(run, 3200); return; }
        var li = items[i]; li.classList.remove("wait");
        if (i === needAt) {
          if (stat) stat.textContent = "Needs you";
          setTimeout(function () { li.classList.add("done"); if (stat) stat.textContent = "Approved"; i++; setTimeout(next, 700); }, 2600);
        } else { li.classList.add("done"); i++; setTimeout(next, 700); }
      })();
    }
    var o = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { o.disconnect(); run(); } }, { threshold: 0.3 });
    o.observe(card);
  });

  // Agent map filter
  document.querySelectorAll("[data-filter]").forEach(function (f) {
    var map = document.querySelector(f.dataset.filter);
    f.querySelectorAll("button").forEach(function (b) {
      b.addEventListener("click", function () {
        f.querySelectorAll("button").forEach(function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); });
        map.className = map.className.replace(/\bf-\w+/g, "").trim() + (b.dataset.k ? " f-" + b.dataset.k : "");
      });
    });
  });

  // Forms stay on the page
  document.querySelectorAll("form.form:not([data-own])").forEach(function (f) {
    var FREE = /@(gmail|googlemail|yahoo|ymail|hotmail|outlook|live|msn|icloud|me|aol|proton|protonmail|rediffmail|zoho|gmx|mail|yandex)\./i;
    var route = f.querySelector("#c-route"), mail = f.querySelector("#c-mail"), pack = f.querySelector(".pack");
    function sec() { return route && /Security/.test(route.value); }
    function syncPack() { if (pack) pack.hidden = !sec(); }
    if (route) { route.addEventListener("change", syncPack); syncPack(); }
    f.addEventListener("submit", function (e) {
      e.preventDefault();
      var err = f.querySelector(".err");
      if (mail && sec() && (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(mail.value) || FREE.test(mail.value))) {
        if (err) { err.hidden = false; err.textContent = "Use your work email. We send the security pack to a company domain, so it reaches the right team."; }
        mail.setAttribute("aria-invalid", "true"); mail.focus(); return;
      }
      if (err) err.hidden = true; if (mail) mail.removeAttribute("aria-invalid");
      f.classList.add("sent");
    });
  });

})();
