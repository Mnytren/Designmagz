/* ==========================================================================
   MAGZ case video
   Ambient clips in case studies:
   <video data-autoplay muted playsinline controls preload="none" poster>.
   · Starts loading (preload = auto) once it is within 300px of the screen, so
     it is ready to play the moment it is seen.
   · Plays when at least a quarter of it is on screen, pauses when it leaves, so
     nothing burns battery out of sight.
   · data-play-once: plays to the end once and stays on the last frame; it does
     not start again when scrolled back into view. Without it, add `loop`.
   · The browser's controls give way to a small pause/play button in the bottom
     right corner; the video is wrapped in .case-video-wrap to hold it. A clip
     the visitor paused stays paused.
   · prefers-reduced-motion (or no IntersectionObserver): none of the above.
     Nothing starts on its own; the poster and the browser's controls remain,
     so the clip can still be played on request.
   ========================================================================== */
(function () {
  'use strict';

  var videos = document.querySelectorAll('video[data-autoplay]');
  if (!videos.length) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if (!('IntersectionObserver' in window)) return;

  var ICONS =
    '<span class="case-video__disc" aria-hidden="true">' +
      '<svg class="icon-pause" viewBox="0 0 16 16" width="12" height="12" fill="currentColor"><rect x="3" y="2" width="3.5" height="12" rx="1"/><rect x="9.5" y="2" width="3.5" height="12" rx="1"/></svg>' +
      '<svg class="icon-play" viewBox="0 0 16 16" width="12" height="12" fill="currentColor"><path d="M4 2.5v11a1 1 0 0 0 1.5.86l9-5.5a1 1 0 0 0 0-1.72l-9-5.5A1 1 0 0 0 4 2.5Z"/></svg>' +
    '</span>';

  function autoPause(video) {
    video._autoPausing = true;
    video.pause();
  }

  /* Swap the browser's controls for the pause/play button. */
  function addToggle(video) {
    video.removeAttribute('controls');
    var wrap = document.createElement('div');
    wrap.className = 'case-video-wrap';
    video.parentNode.insertBefore(wrap, video);
    wrap.appendChild(video);

    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'case-video__toggle';
    btn.innerHTML = ICONS;
    wrap.appendChild(btn);

    function render() {
      btn.classList.toggle('is-paused', video.paused);
      btn.setAttribute('aria-label', video.paused ? 'Play animation' : 'Pause animation');
    }
    btn.addEventListener('click', function () {
      if (video.paused) {
        var p = video.play();
        if (p && p.catch) p.catch(function () {});
      } else {
        video.pause(); /* the pause listener below marks it as the visitor's pause */
      }
    });
    video.addEventListener('play', render);
    video.addEventListener('pause', render);
    render();
  }

  /* Load ahead. A separate observer, so the play threshold below is still
     measured against the screen itself, not the extended margin: a play-once
     clip must not start before it can be seen. */
  var loader = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (!entry.isIntersecting) return;
      entry.target.preload = 'auto';
      loader.unobserve(entry.target);
    });
  }, { rootMargin: '300px 0px' });

  var player = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      var video = entry.target;
      if (entry.isIntersecting) {
        if (video._userPaused) return;
        if (video.hasAttribute('data-play-once') && video._played) return;
        /* A browser may refuse to autoplay; the poster and the button cover that. */
        var p = video.play();
        if (p && p.catch) p.catch(function () {});
      } else if (!video.paused) {
        autoPause(video);
      }
    });
  }, { threshold: 0.25 });

  Array.prototype.forEach.call(videos, function (video) {
    addToggle(video);
    video.addEventListener('pause', function () {
      if (!video._autoPausing && !video.ended) video._userPaused = true;
      video._autoPausing = false;
    });
    video.addEventListener('play', function () { video._userPaused = false; });
    video.addEventListener('ended', function () { video._played = true; });
    loader.observe(video);
    player.observe(video);
  });
})();
