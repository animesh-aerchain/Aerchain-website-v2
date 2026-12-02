/* Narrated walkthroughs (lab.html). Owner: Engineer 4.
   Each [data-walk] holds a product panel (.panel-rows) and a list of frames (.wk-frames > li), all real HTML text.
   The script only highlights one frame at a time. Controls: Back, Play/Pause, Next. Nothing can be typed or sent.
   Frames advance every 4 s while the walkthrough is in view, pause on mouse hover or keyboard focus, and stop on the last frame.
   Launch fix (2 Dec): play starts only when 75% of the scene stage is in view (or it fills half the screen), so a
   visitor arrives on step 1; Play clears any hover hold; touch taps and mouse clicks never hold it.
   Under prefers-reduced-motion (or without JavaScript) every frame and every panel row is shown as a static list. */
(function () {
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var STEP = 4000;

  [].forEach.call(document.querySelectorAll("[data-walk]"), function (w) {
    var frames = [].slice.call(w.querySelectorAll(".wk-frames > li"));
    var rows = [].slice.call(w.querySelectorAll(".panel-rows > li"));
    var parts = [].slice.call(w.querySelectorAll("[data-f]"));
    var side = w.querySelector(".wk-side");
    if (!frames.length || !side) return;
    if (reduce) { w.classList.add("wk-static"); return; }
    w.classList.add("wk-js");

    var title = (w.closest("section") && w.closest("section").querySelector("h2")) || null;
    var name = title ? title.textContent.replace(/\.$/, "") : "Walkthrough";
    var ctl = document.createElement("div");
    ctl.className = "wk-ctl";
    ctl.setAttribute("role", "group");
    ctl.setAttribute("aria-label", "Walkthrough controls: " + name);
    ctl.innerHTML =
      '<button type="button" class="btn btn-out btn-s" data-a="back">Back</button>' +
      '<button type="button" class="btn btn-out btn-s" data-a="play">Pause</button>' +
      '<button type="button" class="btn btn-out btn-s" data-a="next">Next</button>' +
      '<span class="wk-pos"></span><span class="sr" aria-live="polite"></span>';
    var list = w.querySelector(".wk-frames");
    list.parentNode.insertBefore(ctl, list.nextSibling);
    var bBack = ctl.querySelector('[data-a="back"]'), bPlay = ctl.querySelector('[data-a="play"]'), bNext = ctl.querySelector('[data-a="next"]');
    var pos = ctl.querySelector(".wk-pos"), live = ctl.querySelector("[aria-live]");

    var i = 0, playing = true, hold = false, inView = false, timer = null, last = frames.length - 1;

    function render(announce) {
      frames.forEach(function (f, j) {
        f.classList.toggle("is-on", j === i);
        if (j === i) f.setAttribute("aria-current", "step"); else f.removeAttribute("aria-current");
      });
      rows.forEach(function (r, j) {
        // map frames onto panel rows (same count on every walkthrough; extra frames keep the last row lit)
        var k = Math.round(j * (frames.length - 1) / Math.max(1, rows.length - 1));
        r.classList.toggle("wk-later", k > i);
      });
      // scene parts (data-f="n", lab scenes) appear as their frame is reached
      parts.forEach(function (el) { el.classList.toggle("wk-later", +el.getAttribute("data-f") > i); });
      pos.textContent = "Step " + (i + 1) + " of " + frames.length;
      bBack.disabled = i === 0;
      bNext.disabled = i === last;
      bPlay.textContent = playing ? "Pause" : (i === last ? "Replay" : "Play");
      if (announce) live.textContent = "Step " + (i + 1) + " of " + frames.length + ". " + frames[i].textContent.trim();
    }
    function tick() {
      if (!playing || hold || !inView) return;
      if (i < last) { i++; if (i === last) playing = false; render(false); }
      else { playing = false; render(false); }
    }
    function start() { if (!timer) timer = setInterval(tick, STEP); }

    bBack.addEventListener("click", function () { if (i > 0) { i--; playing = false; render(true); } });
    bNext.addEventListener("click", function () { if (i < last) { i++; playing = false; render(true); } });
    bPlay.addEventListener("click", function () {
      if (playing) { playing = false; }
      else { if (i === last) i = 0; playing = true; hold = false; }
      render(false);
    });

    // pause on mouse hover or keyboard focus anywhere in the walkthrough (the buttons still work).
    // Touch: a tap fires no matching leave on iOS, so only a real mouse holds; a click's focus is not :focus-visible.
    w.addEventListener("pointerenter", function (e) { if (e.pointerType === "mouse") hold = true; });
    w.addEventListener("pointerleave", function () { hold = false; });
    w.addEventListener("focusin", function (e) {
      var kb = false;
      try { kb = e.target.matches(":focus-visible"); } catch (x) { kb = false; }
      if (kb) hold = true;
    });
    w.addEventListener("focusout", function (e) { if (!w.contains(e.relatedTarget)) hold = false; });

    if ("IntersectionObserver" in window) {
      // inView: any part of the walkthrough is on screen. Start: 75% of its scene stage, or half the screen.
      var stage = w.querySelector(".k-stage") || w;
      new IntersectionObserver(function (es) { inView = es[0].isIntersecting; }, { threshold: 0 }).observe(w);
      var so = new IntersectionObserver(function (es) {
        var e = es[0];
        if (e.isIntersecting && (e.intersectionRatio >= 0.75 || e.intersectionRect.height >= window.innerHeight * 0.5)) {
          inView = true; start(); so.disconnect();
        }
      }, { threshold: [0, 0.25, 0.5, 0.75, 1] });
      so.observe(stage);
    } else { inView = true; start(); }
    render(false);

    // visual clarity A13 (2 Dec): one replay button on the scene (parts.js AER.replay). It goes back to step 1, plays the
    // walkthrough again from there and replays the scene's own motion (kit.js AER.kplay). It never scrolls the page.
    // walk.js runs before kit.js on lab.html, so this call owns the button; if kit.js ever runs first, its button also restarts the steps.
    function restart() {
      clearInterval(timer); timer = null;
      i = 0; playing = true; hold = false;
      render(false);
      if (window.AER && window.AER.kplay && stageEl.hasAttribute("data-k")) window.AER.kplay(stageEl);
      start();
    }
    var stageEl = w.querySelector(".k-stage");
    if (stageEl && window.AER) {
      if (stageEl._axrp) stageEl._axrp.addEventListener("click", function () { clearInterval(timer); timer = null; i = 0; playing = true; hold = false; render(false); start(); });
      else if (window.AER.replay) window.AER.replay(stageEl, restart);
    }
  });
})();
