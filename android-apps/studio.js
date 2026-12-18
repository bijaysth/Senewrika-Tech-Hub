(() => {
  const apps = window.ANDROID_APPS || [];
  const masterDevice = window.MASTER_DEVICE || {
    id: "master-00",
    label: "Master Mobile",
    imei: "354892108470001",
    ip: "103.145.72.100",
    gmail: "master.senewrika00@gmail.com"
  };

  const grid = document.getElementById("miniPhonesGrid");
  const viewport = document.getElementById("masterViewport");
  const masterIdStrip = document.getElementById("masterIdentityStrip");
  const masterStateLabel = document.getElementById("masterStateLabel");
  const centralSyncBadge = document.getElementById("centralSyncBadge");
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

  const masterState = {
    mode: "home", // "home" | "app" | "url" | "iframe" | "devices"
    appIndex: -1,
    inspectedPhoneIndex: -1,
    urlData: null,
    activity: "Home OS Ready",
    bg: "linear-gradient(165deg,#0b2347 0%,#0e4a8c 45%,#071b38 100%)"
  };

  function faviconUrls(domain) {
    try {
      const host = new URL("https://" + domain).hostname;
      return [
        "https://www.google.com/s2/favicons?domain_url=" + encodeURIComponent("https://" + host) + "&sz=128",
        "https://icons.duckduckgo.com/ip3/" + host + ".ico"
      ];
    } catch (_) {
      return [];
    }
  }

  function makeAppIcon(domain, label) {
    const img = document.createElement("img");
    img.alt = (label || "App") + " icon";
    img.loading = "lazy";
    const srcs = faviconUrls(domain || "google.com");
    let idx = 0;
    img.onerror = () => {
      idx++;
      if (idx < srcs.length) {
        img.src = srcs[idx];
      } else {
        const parent = img.parentElement;
        img.remove();
        if (parent) parent.textContent = (label || "A").charAt(0).toUpperCase();
      }
    };
    if (srcs.length) img.src = srcs[idx];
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
    grid.querySelectorAll(".mini-clock-val").forEach(el => {
      el.textContent = nowStr;
    });
  }

  function renderMasterIdentityStrip() {
    if (!masterIdStrip) return;
    masterIdStrip.innerHTML = "";
    const row1 = document.createElement("div");
    row1.className = "master-id-row";
    row1.innerHTML =
      "<span><b>IMEI:</b> " + masterDevice.imei + "</span>" +
      "<span><b>IP:</b> " + masterDevice.ip + "</span>";
    const row2 = document.createElement("div");
    row2.className = "master-id-gmail";
    row2.textContent = "Gmail: " + masterDevice.gmail;
    masterIdStrip.append(row1, row2);
  }

  function broadcastToCluster(pulse) {
    if (masterStateLabel) masterStateLabel.textContent = masterState.activity;
    if (centralSyncBadge) {
      centralSyncBadge.textContent = "● Synced (25/25): " + masterState.activity;
    }
    renderMiniPhones(pulse);
  }

  function showHomeScreen() {
    masterState.mode = "home";
    masterState.appIndex = -1;
    masterState.urlData = null;
    masterState.activity = "Unified Home OS";
    masterState.bg = "linear-gradient(165deg,#0b2347 0%,#0e4a8c 45%,#071b38 100%)";

    viewport.className = "master-viewport";
    viewport.style.background = masterState.bg;
    if (urlInput) urlInput.value = "";

    const now = new Date();
    const dateStr = now.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });

    viewport.innerHTML = "";

    const clockHero = document.createElement("div");
    clockHero.className = "phone-clock-hero";
    const t = document.createElement("div");
    t.className = "phone-clock-time";
    t.textContent = formatTime();
    const dt = document.createElement("div");
    dt.className = "phone-clock-date";
    dt.textContent = dateStr + " · Central OS Controlling 24 Phones";
    clockHero.append(t, dt);

    const syncBanner = document.createElement("div");
    syncBanner.className = "master-sync-banner";
    syncBanner.textContent = "Tap any app below or use Link Search — all 24 phones mirror Master Mobile live.";

    const dock = document.createElement("div");
    dock.className = "phone-home-shortcuts";
    apps.forEach((app, i) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "phone-shortcut-btn";
      btn.title = app.name + " (" + app.deviceNumber + ")";
      const ico = document.createElement("span");
      ico.className = "phone-shortcut-ico";
      ico.append(makeAppIcon(app.domain, app.name));
      const lbl = document.createElement("span");
      lbl.textContent = app.name;
      btn.append(ico, lbl);
      btn.addEventListener("click", () => selectApp(i, i));
      dock.append(btn);
    });

    viewport.append(clockHero, syncBanner, dock);
    broadcastToCluster(true);
  }

  function selectApp(idx, inspectedIdx) {
    const app = apps[idx];
    if (!app) return;

    masterState.mode = "app";
    masterState.appIndex = idx;
    masterState.inspectedPhoneIndex = typeof inspectedIdx === "number" ? inspectedIdx : idx;
    masterState.urlData = null;
    masterState.activity = "Running " + app.name;
    masterState.bg = app.bg || "linear-gradient(155deg,#0b2347,#071b38)";

    if (urlInput) urlInput.value = app.url;

    viewport.className = "master-viewport";
    viewport.style.background = masterState.bg;
    viewport.innerHTML = "";

    const card = document.createElement("div");
    card.className = "master-app-card";

    const top = document.createElement("div");
    top.className = "master-app-top";
    const ico = document.createElement("span");
    ico.className = "master-app-icon";
    ico.append(makeAppIcon(app.domain, app.name));
    const meta = document.createElement("div");
    meta.className = "master-app-meta";
    const h2 = document.createElement("h2");
    h2.textContent = app.name;
    const sub = document.createElement("small");
    sub.textContent = app.publisher + " · Synced to 24 Phones";
    meta.append(h2, sub);
    top.append(ico, meta);

    const pills = document.createElement("div");
    pills.className = "master-app-pills";
    [app.category, app.rating, app.size].forEach(label => {
      const s = document.createElement("span");
      s.textContent = label;
      pills.append(s);
    });

    const nodeCard = document.createElement("div");
    nodeCard.className = "master-node-preview";
    const activeNode = apps[masterState.inspectedPhoneIndex] || app;
    nodeCard.innerHTML =
      "<strong>Linked Node: " + activeNode.deviceNumber + "</strong>" +
      "<span>IMEI: " + activeNode.imei + " · IP: " + activeNode.ip + "</span>" +
      "<span>Gmail: " + activeNode.gmail + "</span>";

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
    dl.textContent = "Launch / Download App ↗";

    const homeBtn = document.createElement("button");
    homeBtn.type = "button";
    homeBtn.className = "master-app-home-btn";
    homeBtn.textContent = "← Master Home OS";
    homeBtn.addEventListener("click", showHomeScreen);

    actions.append(dl, homeBtn);
    card.append(top, pills, nodeCard, desc, list, actions);
    viewport.append(card);

    broadcastToCluster(true);
  }

  function showDevicesMatrix() {
    masterState.mode = "devices";
    masterState.appIndex = -1;
    masterState.urlData = null;
    masterState.activity = "Central Device Matrix (25)";
    masterState.bg = "linear-gradient(160deg,#08203e 0%,#123866 100%)";

    viewport.className = "master-viewport";
    viewport.style.background = masterState.bg;
    viewport.innerHTML = "";

    const wrap = document.createElement("div");
    wrap.className = "master-devices-view";

    const title = document.createElement("div");
    title.className = "master-devices-title";
    title.innerHTML = "<h2>Unified OS · 25 Distinct Identities</h2><small>1 Master Mobile + 24 Synced Phones</small>";
    wrap.append(title);

    const list = document.createElement("div");
    list.className = "master-devices-list";

    const mRow = document.createElement("div");
    mRow.className = "master-device-row is-master";
    mRow.innerHTML =
      "<b>★ " + masterDevice.label + " (Controller)</b>" +
      "<span>IMEI: " + masterDevice.imei + " · IP: " + masterDevice.ip + "</span>" +
      "<span>" + masterDevice.gmail + "</span>";
    list.append(mRow);

    apps.forEach((app, i) => {
      const row = document.createElement("button");
      row.type = "button";
      row.className = "master-device-row";
      row.innerHTML =
        "<b>" + app.deviceNumber + " · " + app.name + "</b>" +
        "<span>IMEI: " + app.imei + " · IP: " + app.ip + "</span>" +
        "<span>" + app.gmail + "</span>";
      row.addEventListener("click", () => selectApp(i, i));
      list.append(row);
    });

    const backBtn = document.createElement("button");
    backBtn.type = "button";
    backBtn.className = "master-app-home-btn";
    backBtn.textContent = "← Master Home OS";
    backBtn.addEventListener("click", showHomeScreen);

    wrap.append(list, backBtn);
    viewport.append(wrap);

    broadcastToCluster(true);
  }

  function loadTargetUrl(rawValue) {
    const raw = (rawValue || "").trim();
    if (!raw) {
      showHomeScreen();
      return;
    }

    const qLower = raw.toLowerCase();
    const matchedIdx = apps.findIndex(
      a =>
        a.name.toLowerCase() === qLower ||
        a.id === qLower ||
        a.url.toLowerCase() === qLower ||
        a.imei === raw ||
        a.ip === raw ||
        a.gmail.toLowerCase() === qLower
    );
    if (matchedIdx >= 0) {
      selectApp(matchedIdx, matchedIdx);
      return;
    }

    let fullUrl = raw;
    let isSearchQuery = false;
    if (!/^https?:\/\//i.test(fullUrl) && !fullUrl.startsWith("/")) {
      if (fullUrl.includes(".") && !fullUrl.includes(" ")) {
        fullUrl = "https://" + fullUrl;
      } else {
        const fuzzyIdx = apps.findIndex(
          a => (a.name + " " + a.deviceNumber + " " + a.category).toLowerCase().includes(qLower)
        );
        if (fuzzyIdx >= 0) {
          selectApp(fuzzyIdx, fuzzyIdx);
          return;
        }
        isSearchQuery = true;
        fullUrl = "https://www.google.com/search?q=" + encodeURIComponent(raw);
      }
    }

    let isSameSite = false;
    let parsed;
    try {
      parsed = new URL(fullUrl, location.origin);
      isSameSite = parsed.origin === location.origin;
    } catch (_) {
      return;
    }

    masterState.appIndex = -1;
    masterState.urlData = {
      raw,
      href: parsed.href,
      host: parsed.hostname,
      path: parsed.pathname + parsed.search,
      label: isSearchQuery ? raw : parsed.hostname,
      isSearchQuery
    };

    if (isSameSite) {
      masterState.mode = "iframe";
      masterState.activity = "Browsing " + parsed.pathname;
      masterState.bg = "linear-gradient(155deg,#0b2347,#0d5bc4)";
      viewport.className = "master-viewport iframe-mode";
      viewport.innerHTML = "";
      const frame = document.createElement("iframe");
      frame.className = "master-iframe";
      frame.src = parsed.pathname + parsed.search;
      frame.title = "Master Mobile Live Preview";
      viewport.append(frame);
      broadcastToCluster(true);
      return;
    }

    masterState.mode = "url";
    masterState.activity = isSearchQuery ? "Link Search: " + raw : "Link Ready: " + parsed.hostname;
    masterState.bg = "linear-gradient(155deg,#0b2347,#0f3d7a)";

    viewport.className = "master-viewport";
    viewport.style.background = masterState.bg;
    viewport.innerHTML = "";

    const card = document.createElement("div");
    card.className = "master-app-card";

    const top = document.createElement("div");
    top.className = "master-app-top";
    const ico = document.createElement("span");
    ico.className = "master-app-icon";
    ico.append(makeAppIcon(parsed.hostname, masterState.urlData.label));
    const meta = document.createElement("div");
    meta.className = "master-app-meta";
    const h2 = document.createElement("h2");
    h2.textContent = masterState.urlData.label;
    const sub = document.createElement("small");
    sub.textContent = "Master Link Search · Mirrored to 24 Phones";
    meta.append(h2, sub);
    top.append(ico, meta);

    const desc = document.createElement("p");
    desc.className = "master-app-desc";
    desc.textContent = "Synced Link Target: " + parsed.href;

    const note = document.createElement("p");
    note.className = "master-app-features";
    note.textContent = "All 24 connected Android phones have synchronized to this Master Mobile Link Search state with their own IMEI, IP & Gmail identities.";

    const actions = document.createElement("div");
    actions.className = "master-app-actions";
    const go = document.createElement("a");
    go.className = "master-app-btn";
    go.href = parsed.href;
    go.target = "_blank";
    go.rel = "noopener noreferrer";
    go.textContent = isSearchQuery ? "Open Search Result ↗" : "Open Target Link ↗";

    const homeBtn = document.createElement("button");
    homeBtn.type = "button";
    homeBtn.className = "master-app-home-btn";
    homeBtn.textContent = "← Master Home OS";
    homeBtn.addEventListener("click", showHomeScreen);

    actions.append(go, homeBtn);
    card.append(top, desc, note, actions);
    viewport.append(card);

    broadcastToCluster(true);
  }

  function buildMirroredMiniScreen(phone, nowTime) {
    const scr = document.createElement("div");
    scr.className = "mini-phone-screen";
    scr.style.background = masterState.bg;

    const sTop = document.createElement("div");
    sTop.className = "mini-screen-top";
    const leftTop = document.createElement("span");
    leftTop.className = "mini-clock-val";
    leftTop.textContent = nowTime;
    const rightTop = document.createElement("span");
    rightTop.className = "mini-sync-dot";
    rightTop.textContent = "● SYNC";
    sTop.append(leftTop, rightTop);

    const center = document.createElement("div");
    center.className = "mini-screen-center";

    if (masterState.mode === "app" && masterState.appIndex >= 0) {
      const runningApp = apps[masterState.appIndex];
      const ico = document.createElement("span");
      ico.className = "mini-app-ico";
      ico.append(makeAppIcon(runningApp.domain, runningApp.name));
      const nm = document.createElement("span");
      nm.className = "mini-app-name";
      nm.textContent = runningApp.name;
      const cat = document.createElement("span");
      cat.className = "mini-app-cat";
      cat.textContent = "LIVE · MASTER";
      center.append(ico, nm, cat);
    } else if ((masterState.mode === "url" || masterState.mode === "iframe") && masterState.urlData) {
      const ico = document.createElement("span");
      ico.className = "mini-app-ico";
      ico.append(makeAppIcon(masterState.urlData.host, masterState.urlData.label));
      const nm = document.createElement("span");
      nm.className = "mini-app-name";
      nm.textContent = masterState.urlData.label;
      const cat = document.createElement("span");
      cat.className = "mini-app-cat";
      cat.textContent = "LINK SYNC";
      center.append(ico, nm, cat);
    } else if (masterState.mode === "devices") {
      const ico = document.createElement("span");
      ico.className = "mini-app-ico";
      ico.textContent = "OS";
      const nm = document.createElement("span");
      nm.className = "mini-app-name";
      nm.textContent = phone.deviceNumber;
      const cat = document.createElement("span");
      cat.className = "mini-app-cat";
      cat.textContent = "ID VERIFIED";
      center.append(ico, nm, cat);
    } else {
      // Unified Home OS mirrored on all 24 phones
      const miniClock = document.createElement("div");
      miniClock.className = "mini-home-clock mini-clock-val";
      miniClock.textContent = nowTime;
      const ico = document.createElement("span");
      ico.className = "mini-app-ico";
      ico.append(makeAppIcon(phone.domain, phone.name));
      const nm = document.createElement("span");
      nm.className = "mini-app-name";
      nm.textContent = phone.name;
      const cat = document.createElement("span");
      cat.className = "mini-app-cat";
      cat.textContent = "HOME · SYNC";
      center.append(miniClock, ico, nm, cat);
    }

    const sNav = document.createElement("div");
    sNav.className = "mini-screen-nav";
    sNav.innerHTML = "<span>□</span><span>○</span><span>◁</span>";

    scr.append(sTop, center, sNav);
    return scr;
  }

  function renderMiniPhones(pulse) {
    const q = searchInput ? searchInput.value.trim().toLowerCase() : "";
    const filtered = apps
      .map((app, idx) => ({ app, idx }))
      .filter(({ app }) =>
        !q ||
        (app.name + " " + app.category + " " + app.deviceNumber + " " + app.imei + " " + app.ip + " " + app.gmail)
          .toLowerCase()
          .includes(q)
      );

    grid.innerHTML = "";
    if (countEl) countEl.textContent = filtered.length + " Synced Mobiles (Unique IMEI · IP · Gmail)";
    if (emptyEl) emptyEl.hidden = filtered.length > 0;

    const frag = document.createDocumentFragment();
    const nowTime = formatTime();

    filtered.forEach(({ app, idx }) => {
      const btn = document.createElement("button");
      btn.type = "button";
      const isInspected = idx === masterState.inspectedPhoneIndex && masterState.mode === "app";
      btn.className =
        "mini-phone-btn" +
        (isInspected ? " active" : "") +
        (pulse ? " sync-flash" : "");
      btn.dataset.idx = String(idx);
      btn.title =
        app.deviceNumber +
        " | App: " + app.name +
        " | IMEI: " + app.imei +
        " | IP: " + app.ip +
        " | Gmail: " + app.gmail;

      const bezelTop = document.createElement("div");
      bezelTop.className = "mini-phone-bezel-top";
      const numTag = document.createElement("span");
      numTag.className = "mini-device-num";
      numTag.textContent = app.deviceNumber;
      const notch = document.createElement("span");
      notch.className = "mini-phone-notch";
      bezelTop.append(numTag, notch);

      const scr = buildMirroredMiniScreen(app, nowTime);

      const idBox = document.createElement("div");
      idBox.className = "mini-device-id";
      const lineImei = document.createElement("span");
      lineImei.textContent = "IMEI: " + app.imei;
      const lineIp = document.createElement("span");
      lineIp.textContent = "IP: " + app.ip;
      const lineGmail = document.createElement("span");
      lineGmail.className = "mini-device-gmail";
      lineGmail.textContent = app.gmail;
      idBox.append(lineImei, lineIp, lineGmail);

      btn.append(bezelTop, scr, idBox);
      btn.addEventListener("click", () => selectApp(idx, idx));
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

  if (searchInput) searchInput.addEventListener("input", () => renderMiniPhones(false));
  if (btnCircle) btnCircle.addEventListener("click", showHomeScreen);
  if (btnBack) btnBack.addEventListener("click", showHomeScreen);
  if (btnSquare) {
    btnSquare.addEventListener("click", () => {
      if (masterState.mode === "devices") {
        showHomeScreen();
      } else {
        showDevicesMatrix();
      }
    });
  }

  renderMasterIdentityStrip();
  showHomeScreen();
  setInterval(updateClocks, 30000);
})();
