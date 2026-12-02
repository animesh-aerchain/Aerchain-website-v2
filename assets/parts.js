/* Aerchain shared parts (visual clarity plan §1, S4, 2 Dec 2026). Linked on every page by build/stamp.py, in the head, without defer,
   so AER.replay exists before kit.js, home3.js, spendos2.js and any inline script runs.

   AER.replay(host, restart, opts) adds the one replay button to a motion graphic.
     host    = the scene frame (the element that moves).
     restart = a function that clears the scene's timers, puts it back on its first frame and plays it once.
               It must never scroll the page or change a tab.
     opts.pos  = 'bl' puts the button bottom-left (only where the top-right corner holds content).
     opts.dark = true / false forces the dark or light look; left out, it follows .dark, .s-dark, .s-ink, .s-graphite, .s-steel.
   Returns the button, or null when reduced motion is on (the scene already shows its last frame), the host is missing,
   or the host already has one. */
(function () {
  var RM = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var ICON = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M4.5 12a7.5 7.5 0 1 0 2.2-5.3"/><path d="M4.5 4.5v4h4"/></svg>';
  var AER = window.AER = window.AER || {};
  AER.reduce = AER.reduce != null ? AER.reduce : !!RM;
  AER.replay = function (host, restart, opts) {
    opts = opts || {};
    if (!host || RM || host._axrp || typeof restart !== 'function') return null;
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'ax-rp'; b.setAttribute('aria-label', 'Replay'); b.title = 'Replay'; b.innerHTML = ICON;
    var dark = opts.dark != null ? !!opts.dark : !!(host.matches('.dark') || host.closest('.dark, .s-dark, .s-ink, .s-graphite, .s-steel'));
    if (dark) b.classList.add('ax-rp--dark');
    if (opts.pos === 'bl') b.classList.add('ax-rp--bl');
    /* A role="img" or aria-hidden frame hides its children from screen readers, so the button goes beside it, placed over its corner. */
    var box = host.getAttribute('role') === 'img' || host.getAttribute('aria-hidden') === 'true' ? host.parentNode : host;
    if (getComputedStyle(box).position === 'static') box.style.position = 'relative';
    box.appendChild(b);
    if (box !== host) {
      var place = function () {
        /* host's offset inside box (box is positioned, so it is host's offsetParent unless host itself sits deeper) */
        var hb = host.getBoundingClientRect(), bb = box.getBoundingClientRect();
        var top = hb.top - bb.top - box.clientTop, left = hb.left - bb.left - box.clientLeft;
        if (opts.pos === 'bl') { b.style.top = (top + hb.height - 48) + 'px'; b.style.left = (left + 4) + 'px'; b.style.right = 'auto'; }
        else { b.style.top = (top + 4) + 'px'; b.style.right = (box.clientWidth - left - hb.width + 4) + 'px'; b.style.left = 'auto'; }
        b.style.bottom = 'auto';
      };
      place();
      window.addEventListener('resize', place);
      window.addEventListener('load', place);
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(place);
      if ('ResizeObserver' in window) { var ro = new ResizeObserver(place); ro.observe(host); ro.observe(box); }
    }
    b.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); restart(); });
    host._axrp = b; return b;
  };
})();
