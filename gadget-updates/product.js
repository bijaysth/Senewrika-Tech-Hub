(() => {
  const rate = 147.58;
  const x = typeof GADGETS !== 'undefined' ? GADGETS.find(p => p.id === document.body.dataset.product) : null;
  if (!x) return;

  const resolveSrc = src => (src.startsWith('http') ? src : '../' + src);
  const formatNPR = v => 'NPR ' + new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 }).format(v);
  const isUpcoming = x.status === 'Upcoming';
  const isStudio = !x.image.startsWith('http');

  document.title = x.name + (isUpcoming ? ' Price, Launch Date, Specs & Photos' : '') + ' | Senewrika Tech Hub';
  const metaDesc = document.querySelector('meta[name="description"]');
  if (metaDesc) metaDesc.content = x.summary;

  const photos = (x.gallery && x.gallery.length ? x.gallery : [x.image]).map(resolveSrc);
  const captions = x.photoCaptions || [];

  const galleryHtml = photos.map((src, i) => {
    const caption = captions[i] || (x.name + ' view ' + (i + 1));
    return (
      '<div class="gallery-item">' +
        '<button type="button" class="gallery-thumb-btn' + (isStudio ? '' : ' contain-mode') + (i === 0 ? ' active' : '') + '" data-src="' + src + '" data-alt="' + caption + '" aria-label="Show ' + caption + '">' +
          '<img loading="lazy" src="' + src + '" alt="' + x.name + ' - ' + caption + '">' +
        '</button>' +
        '<span class="gallery-caption">' + caption + '</span>' +
      '</div>'
    );
  }).join('');

  const specRows = [
    ['Brand & Origin', x.brand + ' (' + x.origin + ')'],
    ['Launch Timeline', x.launch],
    ['Processor / Platform', x.processor],
    ['Display', x.display],
    ['Camera System', x.camera],
    ['Battery & Charging', x.battery],
    x.storage ? ['Memory & Storage', x.storage] : null,
    ['OS & Connectivity', x.os],
    ['Design & Build', x.design],
    ['Expected Availability', x.availability]
  ].filter(Boolean);

  const priceHtml = x.price
    ? (x.priceIsEstimate ? 'Estimated Price: ' : '') + '$' + x.price.toLocaleString('en-US') + ' USD · approx. ' + formatNPR(x.price * rate)
    : 'Price not verified';

  const heroSrc = resolveSrc(x.image);

  document.getElementById('productContent').innerHTML =
    '<a class="back" href="../gadgets.html">← Back to Gadget Updates</a>' +
    '<section class="product-hero">' +
      '<div class="product-hero-media' + (isStudio ? ' studio-media' : '') + '">' +
        '<img id="heroProductImg" src="' + heroSrc + '" alt="' + x.name + ' main product photo">' +
      '</div>' +
      '<div>' +
        '<span class="product-label">' + x.category.toUpperCase() + ' · ' + (isUpcoming ? 'UPCOMING GLOBAL LAUNCH' : 'AVAILABLE') + '</span>' +
        '<h1>' + x.name + '</h1>' +
        '<p>' + x.summary + '</p>' +
        '<div class="product-price">' + priceHtml +
          '<small>' + (isUpcoming ? 'Estimated global US launch price; ' : 'US launch price where confirmed; ') + 'NPR conversion uses NPR 147.58/USD.</small>' +
        '</div>' +
        '<div class="product-meta-pills">' +
          '<span class="product-meta-pill">' + x.brand + ' · ' + x.origin + '</span>' +
          '<span class="product-meta-pill">' + x.launch + '</span>' +
        '</div>' +
        '<div class="product-actions">' +
          '<a href="' + x.official + '" target="_blank" rel="noopener">Official brand portal ↗</a>' +
          '<a class="secondary" href="' + x.source + '" target="_blank" rel="noopener">News & updates ↗</a>' +
        '</div>' +
      '</div>' +
    '</section>' +
    '<section class="product-panel">' +
      '<h2>Product Photo Gallery (' + photos.length + ' Studio Views)</h2>' +
      '<div class="gallery-grid' + (photos.length >= 5 ? ' gallery-grid-5' : '') + '">' + galleryHtml + '</div>' +
      '<p class="product-disclaimer">' + (isStudio ? 'Click any photo above to preview it in the main viewer. All 4 studio renders are uniformly sized at 16:10 for crisp display across desktop and mobile.' : 'Verified manufacturer product photography.') + '</p>' +
    '</section>' +
    '<section class="product-grid">' +
      '<article class="product-panel">' +
        '<h2>Detailed Overview & Key Highlights</h2>' +
        '<p>' + (x.overview || x.summary) + '</p>' +
        '<p><b>Brand origin:</b> ' + x.origin + '</p>' +
        '<p><b>Manufacturing / Assembly:</b> ' + x.made + '</p>' +
        '<p><b>Design & build:</b> ' + x.design + '</p>' +
        '<p><b>Key innovations:</b> ' + x.features + '</p>' +
        '<p><b>Global availability:</b> ' + x.availability + '</p>' +
      '</article>' +
      '<article class="product-panel">' +
        '<h2>Expected & Confirmed Specifications</h2>' +
        '<table class="spec-table">' +
          specRows.map(v => '<tr><td>' + v[0] + '</td><td>' + v[1] + '</td></tr>').join('') +
        '</table>' +
      '</article>' +
      '<article class="product-panel"><h2>Advantages & Strengths</h2><ul>' + x.pros.map(v => '<li>' + v + '</li>').join('') + '</ul></article>' +
      '<article class="product-panel"><h2>Limitations & Things to Watch</h2><ul>' + x.cons.map(v => '<li>' + v + '</li>').join('') + '</ul></article>' +
    '</section>' +
    '<section class="product-panel">' +
      '<h2>Official Sources & References</h2>' +
      '<div class="source-list">' +
        '<a href="' + x.official + '" target="_blank" rel="noopener">Manufacturer product portal ↗</a>' +
        '<a href="' + x.source + '" target="_blank" rel="noopener">Official announcements & newsroom ↗</a>' +
        '<a href="' + x.specs + '" target="_blank" rel="noopener">Technical specifications & database ↗</a>' +
      '</div>' +
      '<p class="product-disclaimer">Pricing & Launch Disclaimer: Upcoming 2027 global launch dates, specifications, and prices are based on current industry leaks, supply-chain reporting, and manufacturer roadmaps. NPR conversions use the reference buying rate NPR 147.58 per USD and represent indicative conversions rather than official Nepal retail MRPs.</p>' +
    '</section>';

  const heroImg = document.getElementById('heroProductImg');
  document.querySelectorAll('.gallery-thumb-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      if (heroImg) {
        heroImg.src = btn.dataset.src;
        heroImg.alt = x.name + ' - ' + btn.dataset.alt;
      }
      document.querySelectorAll('.gallery-thumb-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
    });
  });
})();
