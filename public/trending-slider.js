const slides = [
  ['Trending Women’s Fashion','A considered edit of the styles catching our eye.','photo-1749317776467-6dcf2bfbd26b','/trending','THE TRENDING EDIT'],
  ['Salwar Suit Collection','Discover graceful cuts, rich textiles and intricate details.','photo-1597983073493-88cd35cf93b0','/category/salwar-suits','THE ETHNIC EDIT'],
  ['Wedding and Festive Collection','Celebration pieces with an enduring sense of occasion.','photo-1610030469983-98e550d6193c','/category/wedding-wear','THE CELEBRATION EDIT'],
  ['Party Wear Dresses','From sculptural silhouettes to evening shimmer.','photo-1728403905706-ea497d26262c','/category/party-wear','AFTER DARK'],
  ['New Arrivals','Meet the latest additions to the atelier edit.','photo-1624214390234-2849d6a888c0','/new-arrivals','FRESH FROM THE ATELIER'],
  ['Premium Ethnic Wear','Modern Indian silhouettes inspired by timeless craft.','photo-1617627143750-d86bc21e42bb','/category-group/ethnic-wear','THE ETHNIC EDIT']
];

export function trendingSlider(url, image) {
  return '<section class="trending-slider" aria-label="Fashion highlights" aria-roledescription="carousel">' +
    '<div class="trending-window"><div class="trending-track">' +
    slides.map(([title, text, photo, route, label], index) =>
      '<article class="trending-slide slide-' + index + '" role="group" aria-roledescription="slide" aria-label="' +
      (index + 1) + ' of ' + slides.length + '" ' + (index ? 'aria-hidden="true" inert' : '') + '>' +
      '<img ' + (index ? 'loading="lazy" fetchpriority="low"' : 'fetchpriority="high"') +
      ' src="' + image(photo, 1800) + '" srcset="' + image(photo, 640) + ' 640w, ' +
      image(photo, 1000) + ' 1000w, ' + image(photo, 1800) + ' 1800w" sizes="100vw" alt="" width="1800" height="1000">' +
      '<div class="trending-shade"></div><div class="trending-copy"><span class="eyebrow">' + label + '</span>' +
      '<h1>' + title + '</h1><p>' + text + '</p><a class="btn" href="' + url(route) +
      '" data-go="' + route + '">SHOP NOW <span aria-hidden="true">↗</span></a></div></article>'
    ).join('') + '</div></div>' +
    '<div class="trending-controls"><div class="trending-dots" aria-label="Choose slide">' +
    slides.map(([title], index) => '<button type="button" data-slide="' + index +
      '" aria-label="Show ' + title + '" aria-current="' + (index === 0) + '"></button>').join('') +
    '</div><div class="trending-arrows"><button type="button" data-slide-prev aria-label="Previous slide">←</button>' +
    '<button type="button" data-slide-next aria-label="Next slide">→</button>' +
    '<button type="button" data-slide-pause aria-label="Pause autoplay">Ⅱ</button></div></div></section>';
}

let dispose = () => {};
export function initTrendingSlider() {
  dispose();
  const root = document.querySelector('.trending-slider');
  if (!root) return;
  const track = root.querySelector('.trending-track');
  const panels = [...root.querySelectorAll('.trending-slide')];
  const dots = [...root.querySelectorAll('[data-slide]')];
  const pause = root.querySelector('[data-slide-pause]');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const events = new AbortController();
  const on = (el, event, fn, options = {}) => el.addEventListener(event, fn, { ...options, signal: events.signal });
  let current = 0, timer, hovered = false, focused = false, paused = motion.matches, startX = null, startY = null;
  const schedule = () => {
    clearInterval(timer);
    if (!paused && !hovered && !focused && !document.hidden) timer = setInterval(() => show(current + 1), 5000);
  };
  const show = index => {
    current = (index + panels.length) % panels.length;
    track.style.transform = 'translateX(-' + (current * 100) + '%)';
    panels.forEach((panel, i) => {
      panel.inert = i !== current;
      panel.setAttribute('aria-hidden', String(i !== current));
    });
    dots.forEach((dot, i) => dot.setAttribute('aria-current', String(i === current)));
    schedule();
  };
  const updatePause = () => {
    pause.textContent = paused ? '▶' : 'Ⅱ';
    pause.setAttribute('aria-label', paused ? 'Resume autoplay' : 'Pause autoplay');
    schedule();
  };
  on(root.querySelector('[data-slide-prev]'), 'click', () => show(current - 1));
  on(root.querySelector('[data-slide-next]'), 'click', () => show(current + 1));
  dots.forEach(dot => on(dot, 'click', () => show(Number(dot.dataset.slide))));
  on(pause, 'click', () => { paused = !paused; updatePause(); });
  on(root, 'mouseenter', () => { hovered = true; schedule(); });
  on(root, 'mouseleave', () => { hovered = false; schedule(); });
  on(root, 'focusin', event => { focused = event.target.matches(':focus-visible'); schedule(); });
  on(root, 'focusout', event => { focused = !!event.relatedTarget && root.contains(event.relatedTarget) &&
    event.relatedTarget.matches(':focus-visible'); schedule(); });
  on(root, 'touchstart', event => { startX = event.changedTouches[0].clientX; startY = event.changedTouches[0].clientY; }, { passive: true });
  on(root, 'touchend', event => {
    if (startX === null) return;
    const dx = event.changedTouches[0].clientX - startX;
    const dy = event.changedTouches[0].clientY - startY;
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) show(current + (dx < 0 ? 1 : -1));
    startX = startY = null;
  }, { passive: true });
  on(document, 'visibilitychange', schedule);
  on(motion, 'change', () => { paused = motion.matches; updatePause(); });
  dispose = () => { clearInterval(timer); events.abort(); dispose = () => {}; };
  updatePause();
}
