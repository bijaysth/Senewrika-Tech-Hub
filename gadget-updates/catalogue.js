(() => {
  const rate = 147.58;
  const grid = document.getElementById('gadgetGrid');
  const upcomingGrid = document.getElementById('upcomingGrid');
  const searchInput = document.getElementById('gadgetSearch');
  const categorySelect = document.getElementById('categoryFilter');
  const statusSelect = document.getElementById('statusFilter');
  const emptyBox = document.getElementById('gadgetEmpty');

  const formatNPR = n => 'NPR ' + new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 }).format(n);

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

  function renderUpcomingSpotlight() {
    if (!upcomingGrid) return;
    const upcomingItems = GADGETS.filter(x => x.status === 'Upcoming');
    upcomingGrid.innerHTML = upcomingItems.map(renderCard).join('');
  }

  function draw() {
    if (!grid) return;
    const q = searchInput.value.trim().toLowerCase();
    const cat = categorySelect.value;
    const stat = statusSelect ? statusSelect.value : '';

    const filtered = GADGETS.filter(x => {
      const itemStatus = x.status || 'Available';
      const matchesQuery = !q || [x.name, x.brand, x.category, x.summary, x.launch].join(' ').toLowerCase().includes(q);
      const matchesCat = !cat || x.category === cat;
      const matchesStatus = !stat || itemStatus === stat;
      return matchesQuery && matchesCat && matchesStatus;
    });

    grid.innerHTML = filtered.map(renderCard).join('');
    if (emptyBox) {
      emptyBox.style.display = filtered.length ? 'none' : 'block';
    }
  }

  [searchInput, categorySelect, statusSelect].forEach(el => {
    if (el) el.addEventListener('input', draw);
    if (el && el.tagName === 'SELECT') el.addEventListener('change', draw);
  });

  document.querySelectorAll('[data-category]').forEach(btn => {
    btn.addEventListener('click', () => {
      if (categorySelect) categorySelect.value = btn.dataset.category;
      draw();
      if (grid) grid.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });

  renderUpcomingSpotlight();
  draw();
})();
