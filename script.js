const b = document.getElementById('menuBtn'), n = document.getElementById('nav');
if (b && n) b.addEventListener('click', () => n.classList.toggle('open'));

document.querySelectorAll('.year').forEach(x => x.textContent = new Date().getFullYear());

document.querySelectorAll('.demo-form').forEach(f => f.addEventListener('submit', e => {
  e.preventDefault();
  const m = f.querySelector('.msg');
  if (m) m.textContent = 'यो नमुना फाराम हो। वास्तविक सन्देश प्राप्त गर्न backend वा form service जोड्नुहोस्।';
  f.reset();
}));

(() => {
  const path = location.pathname.replace(/\\/g, '/');
  const currFull = path + location.search;

  try {
    const storedCurr = sessionStorage.getItem('sth_nav_curr');
    if (storedCurr && storedCurr !== currFull) {
      sessionStorage.setItem('sth_nav_prev', storedCurr);
    }
    sessionStorage.setItem('sth_nav_curr', currFull);
  } catch (_) {}

  const isHome = path === '/' || /\/index\.html$/i.test(path);
  const header = document.querySelector('header');
  if (isHome || !header || document.querySelector('.site-back-wrap')) return;

  function resolveParentFallback() {
    if (/\/gadget-updates\//i.test(path)) return '../gadgets.html';
    if (/\/printer-software\.html$/i.test(path)) return 'pc-software.html';
    if (/\/privacy-policy-view\.html$/i.test(path)) return 'privacy.html';
    if (/\/(post-pubg|post-mobile-gaming)\.html$/i.test(path)) return 'mobile-games.html';
    if (/\/(post-accessories|post-laptop)\.html$/i.test(path)) return 'gadgets.html';
    if (/\/(post-windows|post-install|post-app-safety)\.html$/i.test(path)) return 'pc-software.html';
    if (/\/(post-passwords|post-storage|post-iphone-duo|post-pc-setup)\.html$/i.test(path)) return 'tech-tips.html';
    return 'index.html';
  }

  const wrap = document.createElement('div');
  wrap.className = 'site-back-wrap';
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'site-back-btn';
  btn.setAttribute('aria-label', 'Go back to previous page');
  btn.textContent = '← Back';

  btn.addEventListener('click', () => {
    const params = new URLSearchParams(location.search);
    if (params.has('category')) {
      let prevSameBase = false;
      try {
        prevSameBase = sessionStorage.getItem('sth_nav_prev') === path;
      } catch (_) {}
      if (prevSameBase && window.history.length > 1) {
        window.history.back();
      } else {
        window.history.replaceState({}, '', path);
        window.dispatchEvent(new PopStateEvent('popstate'));
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
      return;
    }

    let sameOriginRef = false;
    try {
      sameOriginRef = Boolean(document.referrer && new URL(document.referrer).origin === location.origin && new URL(document.referrer).href !== location.href);
    } catch (_) {}

    let prevTracked = '';
    try {
      prevTracked = sessionStorage.getItem('sth_nav_prev') || '';
    } catch (_) {}

    if (window.history.length > 1 && (sameOriginRef || (prevTracked && prevTracked !== currFull))) {
      window.history.back();
    } else {
      location.href = resolveParentFallback();
    }
  });

  wrap.appendChild(btn);
  header.insertAdjacentElement('afterend', wrap);
})();

window.initAutoSlider = function initAutoSlider(slider) {
  if (!slider) return;
  if (slider._autoTimer) {
    clearInterval(slider._autoTimer);
    slider._autoTimer = null;
  }

  const slides = Array.from(slider.querySelectorAll('.dir-slide'));
  if (!slides.length) return;
  const dotsWrap = slider.querySelector('[data-slider-dots]');
  const prevBtn = slider.querySelector('[data-slider-prev]');
  const nextBtn = slider.querySelector('[data-slider-next]');
  const intervalMs = Number(slider.dataset.interval) || 3500;
  let current = slides.findIndex(s => s.classList.contains('active'));
  if (current < 0) current = 0;

  slides.forEach((s, i) => s.classList.toggle('active', i === current));

  if (dotsWrap) {
    dotsWrap.innerHTML = slides
      .map((_, i) => '<button type="button" class="dir-slider-dot' + (i === current ? ' active' : '') + '" aria-label="Slide ' + (i + 1) + '"></button>')
      .join('');
  }
  const dots = dotsWrap ? Array.from(dotsWrap.querySelectorAll('.dir-slider-dot')) : [];

  function go(nextIdx) {
    slides[current].classList.remove('active');
    if (dots[current]) dots[current].classList.remove('active');
    current = (nextIdx + slides.length) % slides.length;
    slides[current].classList.add('active');
    if (dots[current]) dots[current].classList.add('active');
  }

  function restart() {
    if (slider._autoTimer) clearInterval(slider._autoTimer);
    slider._autoTimer = setInterval(() => go(current + 1), intervalMs);
  }

  if (prevBtn) prevBtn.onclick = () => { go(current - 1); restart(); };
  if (nextBtn) nextBtn.onclick = () => { go(current + 1); restart(); };
  dots.forEach((d, i) => d.addEventListener('click', () => { go(i); restart(); }));

  restart();
};

window.updateDirSlider = function updateDirSlider(slider, cfg) {
  if (!slider || !cfg) return;
  const slidesBox = slider.querySelector('.dir-slides');
  const contentBox = slider.querySelector('.dir-slider-content');
  if (slidesBox && Array.isArray(cfg.slides) && cfg.slides.length) {
    slidesBox.innerHTML = cfg.slides
      .map((s, idx) => '<div class="dir-slide' + (idx === 0 ? ' active' : '') + '"><img src="' + s.src + '" alt="' + (s.alt || '') + '"></div>')
      .join('');
  }
  if (contentBox) {
    const eyebrow = contentBox.querySelector('.dir-eyebrow');
    const title = contentBox.querySelector('h1');
    const lead = contentBox.querySelector('.dir-lead');
    const stats = contentBox.querySelector('.dir-glass-stats');
    if (eyebrow && cfg.eyebrow) eyebrow.innerHTML = '<i></i>' + cfg.eyebrow;
    if (title && cfg.titleHtml) title.innerHTML = cfg.titleHtml;
    if (lead && cfg.lead) lead.textContent = cfg.lead;
    if (stats && cfg.statsHtml) stats.innerHTML = cfg.statsHtml;
  }
  window.initAutoSlider(slider);
};

document.querySelectorAll('[data-auto-slider]').forEach(s => window.initAutoSlider(s));
