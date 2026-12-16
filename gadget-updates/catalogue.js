(() => {
  const rate = 147.58;
  const grid = document.getElementById('gadgetGrid');
  const upcomingGrid = document.getElementById('upcomingGrid');
  const slidesWrap = document.getElementById('heroSlides');
  const dotsWrap = document.getElementById('sliderDots');
  const prevBtn = document.getElementById('sliderPrev');
  const nextBtn = document.getElementById('sliderNext');

  const formatNPR = n => 'NPR ' + new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 }).format(n);

  function initSlider() {
    if (!slidesWrap) return;
    const slides = Array.from(slidesWrap.querySelectorAll('.gh-slide'));
    if (!slides.length) return;

    let current = 0;
    let timer = null;

    if (dotsWrap) {
      dotsWrap.innerHTML = slides
        .map((_, idx) => '<button type="button" class="gh-slider-dot' + (idx === 0 ? ' active' : '') + '" aria-label="Show slide ' + (idx + 1) + '"></button>')
        .join('');
    }
    const dots = dotsWrap ? Array.from(dotsWrap.querySelectorAll('.gh-slider-dot')) : [];

    function go(nextIdx) {
      slides[current].classList.remove('active');
      if (dots[current]) dots[current].classList.remove('active');
      current = (nextIdx + slides.length) % slides.length;
      slides[current].classList.add('active');
      if (dots[current]) dots[current].classList.add('active');
    }

    function restart() {
      if (timer) clearInterval(timer);
      timer = setInterval(() => go(current + 1), 3500);
    }

    if (prevBtn) prevBtn.addEventListener('click', () => { go(current - 1); restart(); });
    if (nextBtn) nextBtn.addEventListener('click', () => { go(current + 1); restart(); });
    dots.forEach((dot, idx) => dot.addEventListener('click', () => { go(idx); restart(); }));

    restart();
  }

  function renderCard(x) {
    const isUpcoming = x.status === 'Upcoming';
    const isStudio = isUpcoming || x.image.endsWith('.svg');
    const badgeLabel = isUpcoming ? ('UPCOMING · ' + (x.expectedShort || '2027')) : 'AVAILABLE';
    const statusText = isUpcoming ? 'UPCOMING GLOBAL LAUNCH' : 'AVAILABLE';
    const priceText = x.price
      ? (x.priceIsEstimate ? 'Est. ' : '') + '$' + x.price.toLocaleString('en-US') + ' · ' + formatNPR(x.price * rate)
      : 'Price not verified';

    return (
      '<a class="gh-card" href="gadget-updates/' + x.id + '.html">' +
        '<div class="gh-card-media' + (isStudio ? ' studio-media' : '') + '">' +
          '<img loading="lazy" src="' + x.image + '" alt="' + x.name + ' product photo">' +
          '<span class="gh-card-badge' + (isUpcoming ? ' upcoming' : '') + '">' + badgeLabel + '</span>' +
        '</div>' +
        '<div class="gh-card-body">' +
          '<small>' + x.category.toUpperCase() + ' · ' + statusText + '</small>' +
          '<h3>' + x.name + '</h3>' +
          '<p>' + x.summary + '</p>' +
          '<div class="gh-card-meta">' + x.launch + '</div>' +
          '<div class="gh-card-bottom">' +
            '<span class="gh-price">' + priceText + '</span>' +
            '<span class="gh-link">View details →</span>' +
          '</div>' +
        '</div>' +
      '</a>'
    );
  }

  function renderGrids() {
    if (typeof GADGETS === 'undefined') return;
    if (upcomingGrid) {
      const upcomingItems = GADGETS.filter(x => x.status === 'Upcoming');
      upcomingGrid.innerHTML = upcomingItems.map(renderCard).join('');
    }
    if (grid) {
      const releasedItems = GADGETS.filter(x => x.status !== 'Upcoming');
      grid.innerHTML = releasedItems.map(renderCard).join('');
    }
  }

  initSlider();
  renderGrids();
})();
