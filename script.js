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
  const isHome = path === '/' || /\/index\.html$/i.test(path);
  const header = document.querySelector('header');
  if (isHome || !header || document.querySelector('.site-back-wrap')) return;

  const isNested = /\/gadget-updates\//i.test(path);
  const fallbackUrl = isNested ? '../gadgets.html' : 'index.html';

  const wrap = document.createElement('div');
  wrap.className = 'site-back-wrap';
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'site-back-btn';
  btn.textContent = '← Back';
  btn.addEventListener('click', () => {
    let sameOriginRef = false;
    try {
      sameOriginRef = Boolean(document.referrer && new URL(document.referrer).origin === location.origin);
    } catch (_) {}
    if (window.history.length > 1 && sameOriginRef) {
      window.history.back();
    } else {
      location.href = fallbackUrl;
    }
  });
  wrap.appendChild(btn);
  header.insertAdjacentElement('afterend', wrap);
})();
