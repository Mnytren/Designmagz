/* ==========================================================================
   MAGZ case pan
   A tall image in a fixed window (.case-pan[data-autopan]) that glides slowly up
   and down on its own, easing and resting at each end.
   · While it plays the window does not scroll, so the wheel and swipes keep
     scrolling the page; nobody gets stuck in the image.
   · The pause button (.case-pan__toggle, next to the window) stops it and makes
     the window scrollable (.is-manual), from wherever it stopped. Scroll keys
     on the focused window do the same. Play picks up from there.
   · It only runs while on screen.
   · prefers-reduced-motion: starts paused and scrollable; Play is still offered.
   ========================================================================== */
(function () {
  'use strict';

  var panes = document.querySelectorAll('.case-pan[data-autopan]');
  if (!panes.length) return;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var SCROLL_KEYS = ['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', 'Home', 'End', ' '];

  Array.prototype.forEach.call(panes, function (pane) {
    var btn = pane.parentNode.querySelector('.case-pan__toggle');
    var pos = 0, dir = 1, hold = 1800, playing = !reduce, visible = false, last = 0, raf = 0;

    function max() { return pane.scrollHeight - pane.clientHeight; }

    function render() {
      pane.classList.toggle('is-manual', !playing);
      if (!btn) return;
      btn.hidden = false;
      btn.classList.toggle('is-paused', !playing);
      btn.setAttribute('aria-label', playing ? 'Pause the panning' : 'Play the panning');
    }

    function frame(now) {
      raf = 0;
      if (!playing || !visible) return;
      var dt = last ? Math.min(now - last, 64) : 16;
      last = now;
      var m = max();
      if (m > 0) {
        if (hold > 0) {
          hold -= dt;
        } else {
          /* Full speed covers the height in about 16 s; it slows near each end. */
          var edge = Math.min(pos, m - pos);
          var ease = Math.max(0.12, Math.min(1, edge / (m * 0.12)));
          pos += dir * (m / 16000) * ease * dt;
          if (pos >= m) { pos = m; dir = -1; hold = 2500; }
          else if (pos <= 0) { pos = 0; dir = 1; hold = 2500; }
          pane.scrollTop = pos;
        }
      }
      raf = requestAnimationFrame(frame);
    }

    function start() {
      if (raf || !playing || !visible) return;
      last = 0;
      raf = requestAnimationFrame(frame);
    }
    function stop() {
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
    }
    function pause() { playing = false; stop(); render(); }
    function play() {
      var m = max();
      pos = Math.min(pane.scrollTop, m);
      if (pos >= m) dir = -1; else if (pos <= 0) dir = 1;
      playing = true; hold = 500; render(); start();
    }

    if (btn) btn.addEventListener('click', function () { if (playing) pause(); else play(); });
    pane.addEventListener('keydown', function (e) {
      if (playing && SCROLL_KEYS.indexOf(e.key) !== -1) pause();
    });

    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (entries) {
        visible = entries[0].isIntersecting;
        if (visible) start(); else stop();
      }, { threshold: 0.1 }).observe(pane);
    } else {
      visible = true;
    }

    render();
    start();
  });
})();
