// Animate supplied device photos without modifying their screens.
export function initHubMotion() {
  const button = document.getElementById('hub-motion');
  const banner = document.querySelector('.campaign-banner');
  const track = banner.querySelector('.banner-track');
  const group = track.querySelector('.banner-group');
  // Three equal groups keep the rotated viewport covered throughout the loop.
  // Start at the middle group so the loop always has a leading and trailing copy.
  track.append(group.cloneNode(true), group.cloneNode(true));
  track.classList.add('is-loop-ready');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const carousel = document.querySelector('.product-carousel');
  const slides = carousel.querySelector('.product-slides');
  const nav = carousel.querySelector('.carousel-nav');
  const position = nav.querySelector('.carousel-position');
  const count = slides.children.length;
  let paused = false;
  let visible = false;
  let hovering = false;
  let timer;

  function currentSlide() {
    return Math.round(slides.scrollLeft / slides.clientWidth);
  }

  function move(step) {
    const next = (currentSlide() + step + count) % count;
    slides.scrollTo({ left: next * slides.clientWidth, behavior: reduce.matches ? 'instant' : 'smooth' });
  }

  function schedule() {
    clearTimeout(timer);
    if (!paused && visible && !reduce.matches && !document.hidden && !hovering && !carousel.contains(document.activeElement)) {
      timer = setTimeout(() => move(1), 8000);
    }
  }

  function sync() {
    const stopped = paused || reduce.matches || document.hidden;
    document.body.classList.toggle('motion-paused', stopped);
    banner.classList.toggle('motion-idle', stopped || !visible);
    button.disabled = reduce.matches;
    button.setAttribute('aria-pressed', String(paused || reduce.matches));
    button.textContent = reduce.matches ? 'Reduced motion' : paused ? 'Resume motion ▷' : 'Pause motion Ⅱ';
    schedule();
  }

  for (const control of nav.querySelectorAll('[data-slide-step]')) {
    control.addEventListener('click', () => move(Number(control.dataset.slideStep)));
  }
  slides.addEventListener('scroll', () => {
    const number = currentSlide() + 1;
    position.textContent = number + ' / ' + count;
    position.setAttribute('aria-label', 'Product ' + number + ' of ' + count);
    schedule();
  }, { passive: true });
  carousel.addEventListener('pointerenter', event => { hovering = event.pointerType === 'mouse'; schedule(); });
  carousel.addEventListener('pointerleave', () => { hovering = false; schedule(); });
  carousel.addEventListener('focusin', schedule);
  carousel.addEventListener('focusout', () => queueMicrotask(schedule));
  button.addEventListener('click', () => { paused = !paused; sync(); });
  reduce.addEventListener('change', sync);
  document.addEventListener('visibilitychange', sync);
  new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; sync(); }).observe(carousel);
  nav.hidden = false;
  sync();
}
