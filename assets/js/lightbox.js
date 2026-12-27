// Opens an image full screen when it's clicked. Images in a .image-grid open as a
// set: swipe, use the arrow keys, or the previous and next buttons.
(function () {
  const chevron = function (d) {
    return `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
  };
  const overlay = document.createElement('div');
  overlay.id = 'lightbox';
  overlay.setAttribute('role', 'dialog');
  overlay.setAttribute('aria-modal', 'true');
  overlay.setAttribute('aria-label', 'Image preview');
  overlay.setAttribute('tabindex', '-1');
  overlay.innerHTML = `
    <button id="lightbox-close" aria-label="Close">
      <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
    </button>
    <div id="lightbox-track"></div>
    <div id="lightbox-footer">
      <button id="lightbox-prev" type="button" aria-label="Previous image">${chevron('m15 18-6-6 6-6')}</button>
      <p id="lightbox-caption" aria-live="polite"></p>
      <button id="lightbox-next" type="button" aria-label="Next image">${chevron('m9 18 6-6-6-6')}</button>
    </div>
  `;
  document.body.appendChild(overlay);

  const track = overlay.querySelector('#lightbox-track');
  const caption = overlay.querySelector('#lightbox-caption');
  const closeBtn = overlay.querySelector('#lightbox-close');
  const prevBtn = overlay.querySelector('#lightbox-prev');
  const nextBtn = overlay.querySelector('#lightbox-next');

  let savedScrollY = 0;
  let images = [];
  let index = 0;

  function showCaption() {
    const fig = images[index].closest('figure');
    const cap = fig ? fig.querySelector('figcaption') : null;
    const text = cap ? cap.textContent.trim() : '';
    const count = images.length > 1 ? `(${index + 1}/${images.length})` : '';
    caption.textContent = [text, count].filter(Boolean).join(' ');
    caption.hidden = !caption.textContent;
  }

  function goTo(i) {
    index = i;
    track.scrollTo({ left: i * track.clientWidth, behavior: 'instant' });
    showCaption();
  }

  // Wraps around from the last image to the first and back
  function step(side) {
    goTo((index + side + images.length) % images.length);
  }

  function open(set, start) {
    images = set;
    track.replaceChildren(...set.map(function (el) {
      const slide = document.createElement('div');
      slide.className = 'lightbox-slide';
      const img = document.createElement('img');
      img.src = el.src;
      img.alt = el.alt;
      slide.appendChild(img);
      return slide;
    }));
    overlay.classList.toggle('grouped', set.length > 1);
    goTo(start);
    savedScrollY = window.scrollY;
    const scrollbarWidth = window.innerWidth - document.documentElement.clientWidth;
    document.body.style.position = 'fixed';
    document.body.style.top = `-${savedScrollY}px`;
    document.body.style.width = '100%';
    document.body.style.paddingRight = `${scrollbarWidth}px`;
    overlay.classList.add('open');
    closeBtn.focus();
  }

  function close() {
    overlay.classList.remove('open');
    document.body.style.position = '';
    document.body.style.top = '';
    document.body.style.width = '';
    document.body.style.paddingRight = '';
    window.scrollTo(0, savedScrollY);
  }

  // Add class="no-zoom" to a figure to leave its image out
  document.querySelectorAll('figure:not(.no-zoom) img').forEach(function (el) {
    el.style.cursor = 'zoom-in';
    el.addEventListener('click', function () {
      const grid = el.closest('.image-grid');
      const set = grid ? Array.from(grid.querySelectorAll('figure:not(.no-zoom) img')) : [el];
      open(set, set.indexOf(el));
    });
  });

  // Swiping scrolls the track; the caption follows whichever image is mostly in view
  track.addEventListener('scroll', function () {
    const i = Math.round(track.scrollLeft / track.clientWidth);
    if (i === index || i < 0 || i >= images.length) return;
    index = i;
    showCaption();
  }, { passive: true });

  // Keep the same image in view when the window is resized or the phone is turned
  window.addEventListener('resize', function () {
    if (overlay.classList.contains('open')) goTo(index);
  });

  prevBtn.addEventListener('click', function () { step(-1); });
  nextBtn.addEventListener('click', function () { step(1); });

  // Anywhere but the controls closes it, the image included
  overlay.addEventListener('click', function (e) {
    if (!e.target.closest('#lightbox-footer') && !e.target.closest('#lightbox-close')) close();
  });
  closeBtn.addEventListener('click', close);

  document.addEventListener('keydown', function (e) {
    if (!overlay.classList.contains('open')) return;
    if (e.key === 'Escape') close();
    if (images.length < 2 || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    e.preventDefault();
    step(e.key === 'ArrowLeft' ? -1 : 1);
  });
})();
