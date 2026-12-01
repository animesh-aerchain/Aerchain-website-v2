/* Aerchain site · motion (plan 2.5). Only the seam light is left here: the reading-progress bar, the staggered card
   reveals, the count-ups and the pointer light on dark sections were removed, so every figure always shows its real value.
   Under prefers-reduced-motion the end state is applied at once. */
(function () {
  var seams = Array.prototype.slice.call(document.querySelectorAll('.bridge'));
  var RM = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (RM || !('IntersectionObserver' in window)) { seams.forEach(function (b) { b.classList.add('lit'); }); return; }
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('lit'); io.unobserve(e.target); } });
  }, { threshold: 0.15 });
  seams.forEach(function (b) { io.observe(b); });
})();
