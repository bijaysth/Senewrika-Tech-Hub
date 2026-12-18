(() => {
  const apps = window.ANDROID_APPS || [];
  const grid = document.getElementById("miniPhonesGrid");
  const viewport = document.getElementById("masterViewport");
  const urlForm = document.getElementById("urlLoaderForm");
  const urlInput = document.getElementById("targetUrlInput");
  const searchInput = document.getElementById("androidAppSearch");
  const countEl = document.getElementById("androidAppCount");
  const emptyEl = document.getElementById("androidAppEmpty");
  const clockEl = document.getElementById("masterClock");
  const btnSquare = document.getElementById("phoneBtnRecent");
  const btnCircle = document.getElementById("phoneBtnHome");
  const btnBack = document.getElementById("phoneBtnBack");

  if (!grid || !viewport || !apps.length) return;

  let activeIndex = -1;

  function faviconUrls(domain) {
    const host = new URL("https://" + domain).hostname;
    return [
      "https://www.google.com/s2/favicons?domain_url=" + encodeURIComponent("https://" + host) + "&sz=128",
      "https://icons.duckduckgo.com/ip3/" + host + ".ico"
    ];
  }

  function makeAppIcon(app) {
    const img = document.createElement("img");
    img.alt = app.name + " icon";
    img.loading = "lazy";
    const srcs = faviconUrls(app.domain);
    let idx = 0;
    img.onerror = () => {
      idx++;
      if (idx < srcs.length) {
        img.src = srcs[idx];
      } else {
        const parent = img.parentElement;
        img.remove();
        if (parent) parent.textContent = app.name.charAt(0).toUpperCase();
      }
    };
    img.src = srcs[idx];
    return img;
  }

  function formatTime() {
    const d = new Date();
    return String(d.getHours()).padStart(2, "0") + ":" + String(d.getMinutes()).padStart(2, "0");
  }

  function updateClocks() {
    const nowStr = formatTime();
    if (clockEl) clockEl.textContent = nowStr;
    const heroClock = viewport.querySelector(".phone-clock-time");
    if (heroClock) heroClock.textContent = nowStr;
  }

  function showHomeScreen() {
    activeIndex = -1;
    viewport.className = "master-viewport";
    viewport.style.background = "linear-gradient(165deg,#0b2347 0%,#0e4a8c 45%,#071b38 100%)";
    if (urlInput) urlInput.value = "";
    highlightActive();

    const now = new Date();
    const dateStr = now.toLocaleDateString("en-US", { weekday: "long", month: "short", day: "numeric" });

    viewport.innerHTML = "";
    const clockHero = document.createElement("div");
    clockHero.className = "phone-clock-hero";
    const t = document.createElement("div");
    t.className = "phone-clock-time";
    t.textContent = formatTime();
    const dt = document.createElement("div");
    dt.className = "phone-clock-date";
    dt.textContent = dateStr + " · Android App Studio";
    clockHero.append(t, dt);

    const hint = document.createElement("p");
    hint.className = "master-app-desc";
    hint.textContent = "Tap any of the 24 Android phones on the right to preview apps, or enter any URL link below.";

    const dock = document.createElement("div");
    dock.className = "phone-home-shortcuts";
    apps.slice(0, 8).forEach((app, i) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "phone-shortcut-btn";
      const ico = document.createElement("span");
      ico.className = "phone-shortcut-ico";
      ico.append(makeAppIcon(app));
      const lbl = document.createElement("span");
      lbl.textContent = app.name;
      btn.append(ico, lbl);
      btn.addEventListener("click", () => selectApp(i));
      dock.append(btn);
    });

    viewport.append(clockHero, hint, dock);
  }

  function selectApp(idx) {
    const app = apps[idx];
    if (!app) return;
    activeIndex = idx;
    highlightActive();
    if (urlInput) urlInput.value = app.url;

    viewport.className = "master-viewport";
    viewport.style.background = app.bg || "linear-gradient(155deg,#0b2347,#071b38)";
    viewport.innerHTML = "";

    const card = document.createElement("div");
    card.className = "master-app-card";

    const top = document.createElement("div");
    top.className = "master-app-top";
    const ico = document.createElement("span");
    ico.className = "master-app-icon";
    ico.append(makeAppIcon(app));
    const meta = document.createElement("div");
    meta.className = "master-app-meta";
    const h2 = document.createElement("h2");
    h2.textContent = app.name;
    const sub = document.createElement("small");
    sub.textContent = app.publisher;
    meta.append(h2, sub);
    top.append(ico, meta);

    const pills = document.createElement("div");
    pills.className = "master-app-pills";
    [app.category, app.rating, app.size].forEach(label => {
      const s = document.createElement("span");
      s.textContent = label;
      pills.append(s);
    });

    const desc = document.createElement("p");
    desc.className = "master-app-desc";
    desc.textContent = app.summary;

    const list = document.createElement("ul");
    list.className = "master-app-features";
    app.features.forEach(feat => {
      const li = document.createElement("li");
      li.textContent = feat;
      list.append(li);
    });

    const actions = document.createElement("div");
    actions.className = "master-app-actions";
    const dl = document.createElement("a");
    dl.className = "master-app-btn";
    dl.href = app.url;
    dl.target = "_blank";
    dl.rel = "noopener noreferrer";
    dl.textContent = "Download / Open App ↗";

    const homeBtn = document.createElement("button");
    homeBtn.type = "button";
    homeBtn.className = "master-app-home-btn";
    homeBtn.textContent = "← Phone Home Screen";
    homeBtn.addEventListener("click", showHomeScreen);

    actions.append(dl, homeBtn);
    card.append(top, pills, desc, list, actions);
    viewport.append(card);
  }

  function loadTargetUrl(rawValue) {
    const raw = (rawValue || "").trim();
    if (!raw) {
      showHomeScreen();
      return;
    }

    const qLower = raw.toLowerCase();
    const matchedIdx = apps.findIndex(
      a => a.name.toLowerCase() === qLower || a.id === qLower || a.url.toLowerCase() === qLower
    );
    if (matchedIdx >= 0) {
      selectApp(matchedIdx);
      return;
    }

    let fullUrl = raw;
    if (!/^https?:\/\//i.test(fullUrl) && !fullUrl.startsWith("/")) {
      if (fullUrl.includes(".") && !fullUrl.includes(" ")) {
        fullUrl = "https://" + fullUrl;
      } else {
        const fuzzyIdx = apps.findIndex(a => a.name.toLowerCase().includes(qLower));
        if (fuzzyIdx >= 0) {
          selectApp(fuzzyIdx);
          return;
        }
        fullUrl = "https://www.google.com/search?q=" + encodeURIComponent(raw);
      }
    }

    let isSameSite = false;
    let parsed;
    try {
      parsed = new URL(fullUrl, location.origin);
      isSameSite = parsed.origin === location.origin || /senewrikatechhub\.com\.np$/i.test(parsed.hostname);
    } catch (_) {
      return;
    }

    activeIndex = -1;
    highlightActive();

    if (isSameSite && parsed.origin === location.origin) {
      viewport.className = "master-viewport iframe-mode";
      viewport.innerHTML = "";
      const frame = document.createElement("iframe");
      frame.className = "master-iframe";
      frame.src = parsed.pathname + parsed.search;
      frame.title = "Android mobile preview";
      viewport.append(frame);
      return;
    }

    viewport.className = "master-viewport";
    viewport.style.background = "linear-gradient(155deg,#0b2347,#071b38)";
    viewport.innerHTML = "";

    const card = document.createElement("div");
    card.className = "master-app-card";
    const host = parsed.hostname;
    const previewApp = { name: host, domain: host };

    const top = document.createElement("div");
    top.className = "master-app-top";
    const ico = document.createElement("span");
    ico.className = "master-app-icon";
    ico.append(makeAppIcon(previewApp));
    const meta = document.createElement("div");
    meta.className = "master-app-meta";
    const h2 = document.createElement("h2");
    h2.textContent = host;
    const sub = document.createElement("small");
    sub.textContent = "Target URL Ready";
    meta.append(h2, sub);
    top.append(ico, meta);

    const desc = document.createElement("p");
    desc.className = "master-app-desc";
    desc.textContent = "Target link: " + parsed.href;

    const note = document.createElement("p");
    note.className = "master-app-features";
    note.textContent = "Tap the button below to launch this URL directly in a secure mobile browser tab.";

    const actions = document.createElement("div");
    actions.className = "master-app-actions";
    const go = document.createElement("a");
    go.className = "master-app-btn";
    go.href = parsed.href;
    go.target = "_blank";
    go.rel = "noopener noreferrer";
    go.textContent = "Open Target URL ↗";

    const homeBtn = document.createElement("button");
    homeBtn.type = "button";
    homeBtn.className = "master-app-home-btn";
    homeBtn.textContent = "← Phone Home Screen";
    homeBtn.addEventListener("click", showHomeScreen);

    actions.append(go, homeBtn);
    card.append(top, desc, note, actions);
    viewport.append(card);
  }

  function highlightActive() {
    grid.querySelectorAll(".mini-phone-btn").forEach(btn => {
      btn.classList.toggle("active", Number(btn.dataset.idx) === activeIndex);
    });
  }

  function renderMiniPhones() {
    const q = searchInput ? searchInput.value.trim().toLowerCase() : "";
    const filtered = apps
      .map((app, idx) => ({ app, idx }))
      .filter(({ app }) => !q || (app.name + " " + app.category + " " + app.publisher).toLowerCase().includes(q));

    grid.innerHTML = "";
    if (countEl) countEl.textContent = filtered.length + " Android Phones / Apps";
    if (emptyEl) emptyEl.hidden = filtered.length > 0;

    const frag = document.createDocumentFragment();
    const nowTime = formatTime();
    filtered.forEach(({ app, idx }) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "mini-phone-btn" + (idx === activeIndex ? " active" : "");
      btn.dataset.idx = String(idx);
      btn.setAttribute("aria-label", "Preview " + app.name);

      const notch = document.createElement("span");
      notch.className = "mini-phone-notch";

      const scr = document.createElement("div");
      scr.className = "mini-phone-screen";
      scr.style.background = app.bg || "linear-gradient(155deg,#0b2347,#0e4a8c)";

      const sTop = document.createElement("div");
      sTop.className = "mini-screen-top";
      sTop.innerHTML = "<span>" + nowTime + "</span><span>5G</span>";

      const center = document.createElement("div");
      center.className = "mini-screen-center";
      const ico = document.createElement("span");
      ico.className = "mini-app-ico";
      ico.append(makeAppIcon(app));
      const nm = document.createElement("span");
      nm.className = "mini-app-name";
      nm.textContent = app.name;
      const cat = document.createElement("span");
      cat.className = "mini-app-cat";
      cat.textContent = app.category;
      center.append(ico, nm, cat);

      const sNav = document.createElement("div");
      sNav.className = "mini-screen-nav";
      sNav.innerHTML = "<span>□</span><span>○</span><span>◁</span>";

      scr.append(sTop, center, sNav);
      btn.append(notch, scr);
      btn.addEventListener("click", () => selectApp(idx));
      frag.append(btn);
    });
    grid.append(frag);
  }

  if (urlForm && urlInput) {
    urlForm.addEventListener("submit", e => {
      e.preventDefault();
      loadTargetUrl(urlInput.value);
    });
  }

  if (searchInput) searchInput.addEventListener("input", renderMiniPhones);
  if (btnCircle) btnCircle.addEventListener("click", showHomeScreen);
  if (btnBack) btnBack.addEventListener("click", showHomeScreen);
  if (btnSquare) btnSquare.addEventListener("click", () => selectApp((activeIndex + 1) % apps.length));

  renderMiniPhones();
  showHomeScreen();
  setInterval(updateClocks, 30000);
})();
