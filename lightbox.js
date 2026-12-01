/* ==========================================================================
   MAGZ lightbox
   Makes case-study imagery clickable: opens full-screen, arrow or swipe through
   the set. Closes with Esc, the close button, Back (button or swipe gesture),
   swipe down on touch, and a backdrop click with a mouse. Collects every content
   image on the page: anything inside a link, nav, header or footer is left alone
   so navigation still wins. Opt an image out with data-no-zoom, and do that for
   heroes, covers and overview images, where enlarging adds little.
   ========================================================================== */
(function () {
  'use strict';

  var images = Array.prototype.filter.call(document.images, function (img) {
    if (img.hasAttribute('data-no-zoom')) return false;
    if (img.closest('a, nav, header, footer')) return false;
    return true;
  });
  if (!images.length) return;

  /* Caption: the figure's own caption, else the alt text, else the label of a
     wrapping role="img" group (used where one graphic is sliced into pieces). */
  function captionFor(img) {
    var fig = img.closest('figure');
    var cap = fig && fig.querySelector('figcaption');
    if (cap && cap.textContent.trim()) return cap.textContent.trim();
    if (img.alt && img.alt.trim()) return img.alt.trim();
    var group = img.closest('[role="img"][aria-label]');
    if (group) return group.getAttribute('aria-label').trim();
    return '';
  }

  var box = document.createElement('div');
  box.className = 'lightbox';
  box.setAttribute('role', 'dialog');
  box.setAttribute('aria-modal', 'true');
  box.setAttribute('aria-label', 'Image viewer');
  box.innerHTML =
    '<div class="lightbox-stage">' +
      '<figure class="lightbox-figure">' +
        '<img class="lightbox-img" alt="">' +
        '<figcaption class="lightbox-caption"></figcaption>' +
      '</figure>' +
    '</div>' +
    '<button class="lightbox-btn lightbox-close" type="button" aria-label="Close image viewer">&times;</button>' +
    '<div class="lightbox-controls">' +
      '<button class="lightbox-btn lightbox-prev" type="button" aria-label="Previous image">' +
        '<svg viewBox="0 0 179.61 258.61" style="height:18px;width:12.5px;transform:scaleX(-1)" fill="currentColor" aria-hidden="true"><path d="M179.22,140.79l.39.39-101.19,101.19c-21.66,21.65-56.77,21.65-78.42,0l101.57-101.58L0,39.21,39.21,0l140.4,140.4-.39.39Z"/></svg>' +
      '</button>' +
      '<p class="lightbox-counter" aria-hidden="true"></p>' +
      '<button class="lightbox-btn lightbox-next" type="button" aria-label="Next image">' +
        '<svg viewBox="0 0 179.61 258.61" style="height:18px;width:12.5px" fill="currentColor" aria-hidden="true"><path d="M179.22,140.79l.39.39-101.19,101.19c-21.66,21.65-56.77,21.65-78.42,0l101.57-101.58L0,39.21,39.21,0l140.4,140.4-.39.39Z"/></svg>' +
      '</button>' +
    '</div>';
  document.body.appendChild(box);

  var stage    = box.querySelector('.lightbox-stage');
  var full     = box.querySelector('.lightbox-img');
  var caption  = box.querySelector('.lightbox-caption');
  var btnClose = box.querySelector('.lightbox-close');
  var btnPrev  = box.querySelector('.lightbox-prev');
  var btnNext  = box.querySelector('.lightbox-next');
  var counter  = box.querySelector('.lightbox-counter');

  var single = images.length < 2;
  btnPrev.hidden = single;
  btnNext.hidden = single;

  var index = 0;
  var lastFocus = null;
  var isOpen = false;

  /* data-full names a bigger file for the viewer than the page itself needs.
     Inside a <picture>, a <source> that won (a mobile version, say) is a
     different image, so the viewer shows that one rather than data-full. */
  function fromSource(img) {
    if (!img.currentSrc || !img.parentNode || img.parentNode.nodeName !== 'PICTURE') return false;
    var own = [img.getAttribute('src') || ''].concat((img.getAttribute('srcset') || '').split(','));
    return !own.some(function (c) {
      var u = c.trim().split(/\s+/)[0];
      return u && img.currentSrc.indexOf(u.replace(/^\.?\//, '')) !== -1;
    });
  }
  function sourceFor(img) {
    if (fromSource(img)) return img.currentSrc;
    return img.getAttribute('data-full') || img.currentSrc || img.src;
  }

  /* A very tall image (a presentation board, say) would shrink to an unreadable
     strip if fitted to the screen, so it is shown at reading width and scrolls. */
  function isTall(img) {
    var w = img.naturalWidth || +img.getAttribute('width') || 0;
    var h = img.naturalHeight || +img.getAttribute('height') || 0;
    return w > 0 && h > 2 * w;
  }

  function preload(i) {
    var img = images[i];
    if (img) new Image().src = sourceFor(img);
  }

  function show(i) {
    index = (i + images.length) % images.length;
    var img = images[index];
    box.classList.toggle('is-tall', isTall(img));
    stage.scrollTop = 0;
    full.src = sourceFor(img);
    full.alt = img.alt || '';
    caption.textContent = captionFor(img);
    counter.textContent = single ? '' : (index + 1) + ' / ' + images.length;
    if (!single) { preload(index + 1 >= images.length ? 0 : index + 1); }
  }

  /* Opening adds a history entry, so Back (the button or the swipe gesture)
     closes the viewer instead of leaving the case study. */
  function open(i) {
    if (isOpen) { show(i); return; }   // one history entry per opening
    lastFocus = document.activeElement;
    show(i);
    isOpen = true;
    box.classList.add('is-open');
    document.body.style.overflow = 'hidden';
    history.pushState({ lightbox: true }, '');
    (single ? btnClose : btnNext).focus();
  }

  function hide() {
    isOpen = false;
    box.classList.remove('is-open');
    document.body.style.overflow = '';
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  /* Every other way of closing steps back over that entry; popstate then hides. */
  function close() {
    if (history.state && history.state.lightbox) history.back();
    else hide();
  }

  window.addEventListener('popstate', function () {
    if (isOpen) hide();
  });

  /* Make each image behave like a button, for mouse and keyboard alike. */
  images.forEach(function (img, i) {
    img.classList.add('zoomable');
    img.setAttribute('tabindex', '0');
    img.setAttribute('role', 'button');
    if (!img.alt || !img.alt.trim()) img.setAttribute('aria-label', 'Enlarge image');
    img.addEventListener('click', function () { open(i); });
    img.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ' || e.key === 'Spacebar') {
        e.preventDefault();
        open(i);
      }
    });
  });

  btnClose.addEventListener('click', close);
  btnPrev.addEventListener('click', function () { show(index - 1); });
  btnNext.addEventListener('click', function () { show(index + 1); });

  /* Click the backdrop to dismiss, with a mouse only. On a phone the picture fills
     just a band of the screen, so a stray thumb on the backdrop would close it;
     touch has the close button, swipe down and Back instead. The click's own
     pointerType decides where the browser reports it (a touchscreen laptop
     matches "hover: hover"); otherwise the media query does. */
  var hasMouse = window.matchMedia('(hover: hover)').matches;
  stage.addEventListener('click', function (e) {
    if (e.target !== stage) return;   // the backdrop itself, not the figure
    var mouse = e.pointerType ? e.pointerType === 'mouse' : hasMouse;
    if (mouse) close();
  });

  document.addEventListener('keydown', function (e) {
    if (!isOpen) return;
    if (e.key === 'Escape') { close(); return; }
    if (single) return;
    if (e.key === 'ArrowLeft')  { e.preventDefault(); show(index - 1); }
    if (e.key === 'ArrowRight') { e.preventDefault(); show(index + 1); }
  });

  /* Keep Tab inside the dialog while it is open. */
  box.addEventListener('keydown', function (e) {
    if (e.key !== 'Tab') return;
    var stops = [btnClose, btnPrev, btnNext].filter(function (b) { return !b.hidden; });
    var first = stops[0];
    var last = stops[stops.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  });

  /* Swipe sideways between images, or down to close. A pinch (two fingers) never
     counts as a swipe, and neither does a one-finger drag while the page is
     zoomed in, since that drag pans the picture. Swipe down is off for tall
     images, which scroll. */
  var touchX = null, touchY = null;
  function zoomedIn() {
    return !!window.visualViewport && window.visualViewport.scale > 1.01;
  }
  stage.addEventListener('touchstart', function (e) {
    if (e.touches.length > 1 || zoomedIn()) { touchX = null; return; }
    touchX = e.changedTouches[0].clientX;
    touchY = e.changedTouches[0].clientY;
  }, { passive: true });
  stage.addEventListener('touchend', function (e) {
    if (touchX === null || e.touches.length > 0) { touchX = null; return; }
    var dx = e.changedTouches[0].clientX - touchX;
    var dy = e.changedTouches[0].clientY - touchY;
    touchX = null;
    if (dy > 90 && Math.abs(dx) < 60 && !box.classList.contains('is-tall')) { close(); return; }
    if (single || Math.abs(dx) < 50 || Math.abs(dx) < Math.abs(dy)) return;
    show(dx < 0 ? index + 1 : index - 1);
  }, { passive: true });
  stage.addEventListener('touchcancel', function () { touchX = null; }, { passive: true });
})();
