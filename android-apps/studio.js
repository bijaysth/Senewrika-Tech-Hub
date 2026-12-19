(() => {
  const STORAGE_KEY = "senewrika_unified_os_apps_v2";
  const masterDevice = window.MASTER_DEVICE || {
    id: "master-00",
    label: "Master Mobile",
    imei: "354892108470001",
    ip: "103.145.72.100",
    gmail: "master.senewrika00@gmail.com"
  };
  const syncedPhones = window.SYNCED_PHONES || [];
  const catalog = window.PLAYSTORE_CATALOG || [];
  const defaultPkgs = window.DEFAULT_INSTALLED_PKGS || [];
  const gameEngine = window.VirtualGameEngine || null;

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
  const btnSampleYt = document.getElementById("quickSampleYt");
  const btnSampleGame = document.getElementById("quickSamplePlay");
  const btnManageApps = document.getElementById("quickManageApps");

  if (!grid || !viewport || !syncedPhones.length) return;

  function loadInstalledApps() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch (_) {
      // Fallback to seeded starter apps below
    }
    const seeded = defaultPkgs
      .map(pkg => catalog.find(item => item.pkg === pkg))
      .filter(Boolean)
      .map(item => ({ ...item, installedAt: Date.now() }));
    saveInstalledApps(seeded);
    return seeded;
  }

  function saveInstalledApps(list) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
    } catch (_) {
      // Ignore storage quota errors safely
    }
  }

  let installedApps = loadInstalledApps();
  let downloadTimer = null;

  const masterState = {
    mode: "home", // "home" | "youtube" | "store" | "downloading" | "game" | "app" | "manage" | "devices" | "url"
    activity: "Unified Home OS",
    bg: "linear-gradient(165deg,#0b2347 0%,#0e4a8c 45%,#071b38 100%)",
    ytVideoId: "",
    ytTitle: "",
    activeApp: null,
    downloadProgress: 0,
    gameScore: 0,
    gameStatus: "",
    urlData: null,
    inspectedPhone: null
  };

  function stopMediaAndGames() {
    if (downloadTimer) {
      clearInterval(downloadTimer);
      downloadTimer = null;
    }
    if (gameEngine && typeof gameEngine.unmount === "function") {
      gameEngine.unmount();
    }
  }

  function faviconUrls(domain) {
    try {
      const host = new URL("https://" + (domain || "play.google.com")).hostname;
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
    const srcs = faviconUrls(domain);
    let idx = 0;
    img.onerror = () => {
      idx++;
      if (idx < srcs.length) {
        img.src = srcs[idx];
      } else {
        const p = img.parentElement;
        img.remove();
        if (p) p.textContent = (label || "A").charAt(0).toUpperCase();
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
    const dev = masterState.inspectedPhone || masterDevice;
    const tag = masterState.inspectedPhone ? dev.deviceNumber + " (Synced)" : "Master Mobile";

    const row1 = document.createElement("div");
    row1.className = "master-id-row";
    row1.textContent = tag + " · IMEI: " + dev.imei;

    const row2 = document.createElement("div");
    row2.className = "master-id-sub";
    row2.textContent = "IP: " + dev.ip + " · " + dev.gmail;

    masterIdStrip.append(row1, row2);
  }

  function broadcastTo50Phones(pulse) {
    renderMasterIdentityStrip();
    if (masterStateLabel) masterStateLabel.textContent = masterState.activity;
    if (centralSyncBadge) {
      centralSyncBadge.textContent = "● Synced (1 Master + 50 Phones): " + masterState.activity;
    }
    renderMiniPhones(pulse);
  }

  function extractYoutubeId(raw) {
    try {
      const u = new URL(raw.startsWith("http") ? raw : "https://" + raw);
      const host = u.hostname.replace(/^www\.|^m\./i, "").toLowerCase();
      if (host === "youtu.be") {
        const id = u.pathname.split("/").filter(Boolean)[0];
        return id && /^[a-zA-Z0-9_-]{6,20}$/.test(id) ? id : "";
      }
      if (host === "youtube.com" || host === "youtube-nocookie.com") {
        const v = u.searchParams.get("v");
        if (v && /^[a-zA-Z0-9_-]{6,20}$/.test(v)) return v;
        const parts = u.pathname.split("/").filter(Boolean);
        if (parts.length >= 2 && ["shorts", "embed", "live", "v"].includes(parts[0])) {
          return /^[a-zA-Z0-9_-]{6,20}$/.test(parts[1]) ? parts[1] : "";
        }
      }
    } catch (_) {
      return "";
    }
    return "";
  }

  function extractPlayStorePkg(raw) {
    try {
      const u = new URL(raw.startsWith("http") ? raw : "https://" + raw);
      if (/play\.google\.com$/i.test(u.hostname)) {
        const id = u.searchParams.get("id");
        if (id) return id.trim();
      }
    } catch (_) {
      return "";
    }
    return "";
  }

  function inferGameEngineFromPkg(pkg, title) {
    const t = (pkg + " " + title).toLowerCase();
    if (/race|asphalt|car|moto|drive|speed/.test(t)) return "racer";
    if (/run|subway|temple|dash|surf|jetpack/.test(t)) return "runner";
    if (/candy|match|crush|puzzle|jewel|bubble|ludo/.test(t)) return "match";
    if (/craft|mine|block|roblox|brick/.test(t)) return "blocks";
    return "shooter";
  }

  function resolvePlayStoreEntry(pkg) {
    const installedMatch = installedApps.find(a => a.pkg === pkg);
    if (installedMatch) return installedMatch;
    const catMatch = catalog.find(a => a.pkg === pkg);
    if (catMatch) return { ...catMatch };

    const parts = pkg.split(".");
    const rawName = parts[parts.length - 1] || pkg;
    const prettyName = rawName
      .replace(/[_-]+/g, " ")
      .replace(/\b\w/g, ch => ch.toUpperCase());

    return {
      pkg,
      name: prettyName,
      publisher: parts.slice(0, 2).join("."),
      category: "Play Store Game",
      kind: "game",
      gameEngine: inferGameEngineFromPkg(pkg, prettyName),
      size: "125 MB",
      rating: "4.5 ★",
      domain: "play.google.com",
      playUrl: "https://play.google.com/store/apps/details?id=" + encodeURIComponent(pkg),
      bg: "linear-gradient(155deg,#0f3d7a,#1e1b4b)",
      summary: "Downloaded Play Store package (" + pkg + ") ready for the Virtual Android Engine."
    };
  }

  function isAppInstalled(pkg) {
    return installedApps.some(a => a.pkg === pkg);
  }

  function uninstallApp(pkg) {
    installedApps = installedApps.filter(a => a.pkg !== pkg);
    saveInstalledApps(installedApps);
    if (masterState.mode === "manage") {
      showManageApps();
    } else if (masterState.mode === "store" && masterState.activeApp && masterState.activeApp.pkg === pkg) {
      openStorePreview(masterState.activeApp);
    } else {
      showHomeScreen();
    }
  }

  function startDownloadApp(app) {
    stopMediaAndGames();
    masterState.mode = "downloading";
    masterState.activeApp = app;
    masterState.downloadProgress = 0;
    masterState.activity = "Downloading " + app.name + " (0%)";
    masterState.bg = app.bg || "linear-gradient(155deg,#0b2347,#1e3a8a)";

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
    sub.textContent = "Installing to Master + 50 Synced Mobiles…";
    meta.append(h2, sub);
    top.append(ico, meta);

    const progBox = document.createElement("div");
    progBox.className = "download-progress-box";
    const progText = document.createElement("div");
    progText.className = "download-progress-label";
    progText.textContent = "Downloading package (" + app.size + ")… 0%";
    const track = document.createElement("div");
    track.className = "download-progress-track";
    const fill = document.createElement("div");
    fill.className = "download-progress-fill";
    track.append(fill);
    progBox.append(progText, track);

    const note = document.createElement("p");
    note.className = "master-app-desc";
    note.textContent = "Once installed, this " + (app.kind === "game" ? "game" : "app") + " stays saved permanently in your Unified Mobile System until you delete it.";

    card.append(top, progBox, note);
    viewport.append(card);
    broadcastTo50Phones(true);

    let pct = 0;
    downloadTimer = setInterval(() => {
      pct = Math.min(100, pct + 20);
      masterState.downloadProgress = pct;
      masterState.activity = "Installing " + app.name + " (" + pct + "%)";
      fill.style.width = pct + "%";
      progText.textContent = pct < 100
        ? "Downloading package (" + app.size + ")… " + pct + "%"
        : "Installation Complete (100%)";

      // Update mini screens efficiently during progress
      grid.querySelectorAll(".mini-dl-pct").forEach(el => {
        el.textContent = pct + "%";
      });
      if (masterStateLabel) masterStateLabel.textContent = masterState.activity;
      if (centralSyncBadge) {
        centralSyncBadge.textContent = "● Synced (1 Master + 50 Phones): " + masterState.activity;
      }

      if (pct >= 100) {
        clearInterval(downloadTimer);
        downloadTimer = null;
        if (!isAppInstalled(app.pkg)) {
          installedApps.unshift({ ...app, installedAt: Date.now() });
          saveInstalledApps(installedApps);
        }
        setTimeout(() => {
          openStorePreview(app);
        }, 350);
      }
    }, 240);
  }

  function playVirtualGame(app) {
    stopMediaAndGames();
    masterState.mode = "game";
    masterState.activeApp = app;
    masterState.gameScore = 0;
    masterState.gameStatus = "Playing (0 pts)";
    masterState.activity = "Playing " + app.name;
    masterState.bg = app.bg || "linear-gradient(155deg,#081c36,#1e293b)";

    viewport.className = "master-viewport";
    viewport.style.background = masterState.bg;
    viewport.innerHTML = "";

    const container = document.createElement("div");
    container.className = "master-game-host";
    viewport.append(container);

    if (gameEngine && typeof gameEngine.mount === "function") {
      gameEngine.mount(container, app, state => {
        masterState.gameScore = state.score;
        masterState.gameStatus = state.status;
        masterState.activity = app.name + " · " + state.score + " pts";
        if (masterStateLabel) masterStateLabel.textContent = masterState.activity;
        if (centralSyncBadge) {
          centralSyncBadge.textContent = "● Synced (1 Master + 50 Phones): " + masterState.activity;
        }
        grid.querySelectorAll(".mini-live-stat").forEach(el => {
          el.textContent = "🎮 " + state.score + " PTS";
        });
      });
    }

    const backRow = document.createElement("div");
    backRow.className = "master-game-footer";
    const exitBtn = document.createElement("button");
    exitBtn.type = "button";
    exitBtn.className = "master-app-home-btn";
    exitBtn.textContent = "← Exit Game to Home";
    exitBtn.addEventListener("click", showHomeScreen);
    backRow.append(exitBtn);
    viewport.append(backRow);

    broadcastTo50Phones(true);
  }

  function openInstalledItem(app) {
    if (!app) return;
    if (app.actionType === "youtube" || app.pkg === "com.google.android.youtube") {
      // Prompt YouTube launcher view inside Master Mobile
      playYoutubeVideo("jfKfPfyJRdk", "YouTube Player Ready · Enter Any YouTube Link");
      return;
    }
    if (app.kind === "game") {
      playVirtualGame(app);
      return;
    }
    openStorePreview(app);
  }

  function openStorePreview(app) {
    stopMediaAndGames();
    masterState.mode = "store";
    masterState.activeApp = app;
    masterState.activity = "Store: " + app.name;
    masterState.bg = app.bg || "linear-gradient(155deg,#0b2347,#071b38)";
    if (urlInput && app.playUrl) urlInput.value = app.playUrl;

    const installed = isAppInstalled(app.pkg);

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
    sub.textContent = (app.publisher || "Google Play") + " · " + (installed ? "Installed ✓" : "Available to Download");
    meta.append(h2, sub);
    top.append(ico, meta);

    const pills = document.createElement("div");
    pills.className = "master-app-pills";
    [app.category, app.rating || "4.5 ★", app.size || "95 MB", installed ? "Saved Offline" : "Play Store"].forEach(txt => {
      const s = document.createElement("span");
      s.textContent = txt;
      pills.append(s);
    });

    const pkgBadge = document.createElement("div");
    pkgBadge.className = "master-node-preview";
    pkgBadge.textContent = "Package: " + app.pkg + " · Synced to Master + 50 Phones";

    const desc = document.createElement("p");
    desc.className = "master-app-desc";
    desc.textContent = app.summary || "Ready in Unified Android Control System.";

    const actions = document.createElement("div");
    actions.className = "master-app-actions";

    if (!installed) {
      const dlBtn = document.createElement("button");
      dlBtn.type = "button";
      dlBtn.className = "master-app-btn";
      dlBtn.textContent = "⬇ Download & Install (" + (app.size || "APK") + ")";
      dlBtn.addEventListener("click", () => startDownloadApp(app));
      actions.append(dlBtn);
    } else {
      const openBtn = document.createElement("button");
      openBtn.type = "button";
      openBtn.className = "master-app-btn";
      openBtn.textContent = app.kind === "game" ? "▶ Play Virtual Game Now" : "▶ Open App Now";
      openBtn.addEventListener("click", () => {
        if (app.kind === "game") {
          playVirtualGame(app);
        } else if (app.actionType === "youtube" || app.pkg === "com.google.android.youtube") {
          playYoutubeVideo("jfKfPfyJRdk", "YouTube Player Live");
        } else {
          window.open(app.playUrl || "https://" + app.domain, "_blank", "noopener,noreferrer");
        }
      });
      actions.append(openBtn);

      const delBtn = document.createElement("button");
      delBtn.type = "button";
      delBtn.className = "master-app-delete-btn";
      delBtn.textContent = "🗑 Delete Installed " + (app.kind === "game" ? "Game" : "App");
      delBtn.addEventListener("click", () => uninstallApp(app.pkg));
      actions.append(delBtn);
    }

    if (app.playUrl) {
      const storeLink = document.createElement("a");
      storeLink.className = "master-app-home-btn master-link-anchor";
      storeLink.href = app.playUrl;
      storeLink.target = "_blank";
      storeLink.rel = "noopener noreferrer";
      storeLink.textContent = "View on Google Play Store ↗";
      actions.append(storeLink);
    }

    const homeBtn = document.createElement("button");
    homeBtn.type = "button";
    homeBtn.className = "master-app-home-btn";
    homeBtn.textContent = "← Master Home OS";
    homeBtn.addEventListener("click", showHomeScreen);
    actions.append(homeBtn);

    card.append(top, pills, pkgBadge, desc, actions);
    viewport.append(card);
    broadcastTo50Phones(true);
  }

  function playYoutubeVideo(videoId, customTitle) {
    stopMediaAndGames();
    masterState.mode = "youtube";
    masterState.ytVideoId = videoId;
    masterState.ytTitle = customTitle || "YouTube Video (" + videoId + ")";
    masterState.activity = "YouTube: " + videoId;
    masterState.bg = "linear-gradient(155deg,#7f1d1d,#111827)";

    viewport.className = "master-viewport youtube-mode";
    viewport.style.background = masterState.bg;
    viewport.innerHTML = "";

    const ytBar = document.createElement("div");
    ytBar.className = "master-yt-bar";
    ytBar.innerHTML = "<span>▶ YouTube Live Sync (51 Phones)</span>";

    const frameWrap = document.createElement("div");
    frameWrap.className = "master-yt-frame-wrap";
    const iframe = document.createElement("iframe");
    iframe.className = "master-yt-iframe";
    iframe.src = "https://www.youtube-nocookie.com/embed/" + encodeURIComponent(videoId) + "?autoplay=1&rel=0";
    iframe.title = "YouTube video player";
    iframe.allow = "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share";
    iframe.allowFullscreen = true;
    frameWrap.append(iframe);

    const ytInfo = document.createElement("div");
    ytInfo.className = "master-yt-info";
    ytInfo.textContent = "Playing ID: " + videoId + " across Master Mobile & all 50 connected phones.";

    const ytActions = document.createElement("div");
    ytActions.className = "master-app-actions";
    const openExt = document.createElement("a");
    openExt.className = "master-app-home-btn master-link-anchor";
    openExt.href = "https://www.youtube.com/watch?v=" + encodeURIComponent(videoId);
    openExt.target = "_blank";
    openExt.rel = "noopener noreferrer";
    openExt.textContent = "Open on YouTube ↗";

    const homeBtn = document.createElement("button");
    homeBtn.type = "button";
    homeBtn.className = "master-app-home-btn";
    homeBtn.textContent = "← Stop & Master Home";
    homeBtn.addEventListener("click", showHomeScreen);

    ytActions.append(openExt, homeBtn);
    viewport.append(ytBar, frameWrap, ytInfo, ytActions);
    broadcastTo50Phones(true);
  }

  function showHomeScreen() {
    stopMediaAndGames();
    masterState.mode = "home";
    masterState.activeApp = null;
    masterState.urlData = null;
    masterState.activity = "Unified Home OS";
    masterState.bg = "linear-gradient(165deg,#0b2347 0%,#0e4a8c 45%,#071b38 100%)";

    viewport.className = "master-viewport";
    viewport.style.background = masterState.bg;
    viewport.innerHTML = "";

    const now = new Date();
    const dateStr = now.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });

    const clockHero = document.createElement("div");
    clockHero.className = "phone-clock-hero";
    const t = document.createElement("div");
    t.className = "phone-clock-time";
    t.textContent = formatTime();
    const dt = document.createElement("div");
    dt.className = "phone-clock-date";
    dt.textContent = dateStr + " · 1 Master + 50 Synced Mobiles";
    clockHero.append(t, dt);

    const banner = document.createElement("div");
    banner.className = "master-sync-banner";
    banner.textContent = "Installed Apps (" + installedApps.length + ") — Saved permanently until deleted. All 50 phones mirror Master Mobile.";

    const dock = document.createElement("div");
    dock.className = "phone-home-shortcuts";

    installedApps.forEach(app => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "phone-shortcut-btn";
      btn.title = app.name + " (" + (app.kind === "game" ? "Playable Game" : "App") + ")";
      const ico = document.createElement("span");
      ico.className = "phone-shortcut-ico";
      ico.append(makeAppIcon(app.domain, app.name));
      const lbl = document.createElement("span");
      lbl.textContent = app.name;
      btn.append(ico, lbl);
      btn.addEventListener("click", () => openInstalledItem(app));
      dock.append(btn);
    });

    // Built-in Store / Manage / Devices quick shortcuts inside phone
    const sysRow = document.createElement("div");
    sysRow.className = "master-sys-shortcuts";

    const storeBtn = document.createElement("button");
    storeBtn.type = "button";
    storeBtn.className = "master-sys-btn";
    storeBtn.textContent = "🛍 Play Store (" + catalog.length + ")";
    storeBtn.addEventListener("click", showManageApps);

    const devBtn = document.createElement("button");
    devBtn.type = "button";
    devBtn.className = "master-sys-btn";
    devBtn.textContent = "📱 51 Devices ID";
    devBtn.addEventListener("click", showDevicesMatrix);

    sysRow.append(storeBtn, devBtn);
    viewport.append(clockHero, banner, dock, sysRow);
    broadcastTo50Phones(true);
  }

  function showManageApps() {
    stopMediaAndGames();
    masterState.mode = "manage";
    masterState.activity = "Apps & Play Store Manager";
    masterState.bg = "linear-gradient(160deg,#08203e 0%,#123866 100%)";

    viewport.className = "master-viewport";
    viewport.style.background = masterState.bg;
    viewport.innerHTML = "";

    const wrap = document.createElement("div");
    wrap.className = "master-devices-view";

    const title = document.createElement("div");
    title.className = "master-devices-title";
    title.innerHTML =
      "<h2>Apps &amp; Play Store Games</h2>" +
      "<small>Download games to play inside virtual screen or delete anytime (" + installedApps.length + " installed)</small>";
    wrap.append(title);

    const list = document.createElement("div");
    list.className = "master-devices-list";

    // Merge installed custom apps + catalog cleanly
    const seen = new Set();
    const combined = [];
    installedApps.forEach(a => {
      if (!seen.has(a.pkg)) {
        seen.add(a.pkg);
        combined.push(a);
      }
    });
    catalog.forEach(a => {
      if (!seen.has(a.pkg)) {
        seen.add(a.pkg);
        combined.push(a);
      }
    });

    combined.forEach(app => {
      const installed = isAppInstalled(app.pkg);
      const row = document.createElement("div");
      row.className = "master-manage-row";

      const info = document.createElement("div");
      info.className = "master-manage-info";
      info.innerHTML =
        "<b>" + app.name + (installed ? " ✓" : "") + "</b>" +
        "<small>" + app.category + " · " + app.size + "</small>";

      const btns = document.createElement("div");
      btns.className = "master-manage-btns";

      if (installed) {
        const runBtn = document.createElement("button");
        runBtn.type = "button";
        runBtn.className = "mgr-open-btn";
        runBtn.textContent = app.kind === "game" ? "Play" : "Open";
        runBtn.addEventListener("click", () => openInstalledItem(app));

        const delBtn = document.createElement("button");
        delBtn.type = "button";
        delBtn.className = "mgr-del-btn";
        delBtn.textContent = "Delete";
        delBtn.addEventListener("click", () => uninstallApp(app.pkg));

        btns.append(runBtn, delBtn);
      } else {
        const getBtn = document.createElement("button");
        getBtn.type = "button";
        getBtn.className = "mgr-get-btn";
        getBtn.textContent = "Download";
        getBtn.addEventListener("click", () => startDownloadApp(app));
        btns.append(getBtn);
      }

      row.append(info, btns);
      list.append(row);
    });

    const homeBtn = document.createElement("button");
    homeBtn.type = "button";
    homeBtn.className = "master-app-home-btn";
    homeBtn.textContent = "← Master Home OS";
    homeBtn.addEventListener("click", showHomeScreen);

    wrap.append(list, homeBtn);
    viewport.append(wrap);
    broadcastTo50Phones(true);
  }

  function showDevicesMatrix() {
    stopMediaAndGames();
    masterState.mode = "devices";
    masterState.activity = "51 Devices Identity Matrix";
    masterState.bg = "linear-gradient(160deg,#08203e 0%,#123866 100%)";

    viewport.className = "master-viewport";
    viewport.style.background = masterState.bg;
    viewport.innerHTML = "";

    const wrap = document.createElement("div");
    wrap.className = "master-devices-view";

    const title = document.createElement("div");
    title.className = "master-devices-title";
    title.innerHTML = "<h2>51 Distinct Device Identities</h2><small>1 Master Mobile + 50 Synced Mobiles</small>";
    wrap.append(title);

    const list = document.createElement("div");
    list.className = "master-devices-list";

    const mRow = document.createElement("button");
    mRow.type = "button";
    mRow.className = "master-device-row is-master";
    mRow.innerHTML =
      "<b>★ " + masterDevice.label + " (Controller)</b>" +
      "<span>IMEI: " + masterDevice.imei + " · IP: " + masterDevice.ip + "</span>" +
      "<span>" + masterDevice.gmail + "</span>";
    mRow.addEventListener("click", () => {
      masterState.inspectedPhone = null;
      renderMasterIdentityStrip();
    });
    list.append(mRow);

    syncedPhones.forEach(phone => {
      const row = document.createElement("button");
      row.type = "button";
      row.className = "master-device-row";
      row.innerHTML =
        "<b>" + phone.deviceNumber + " (Synced OS)</b>" +
        "<span>IMEI: " + phone.imei + " · IP: " + phone.ip + "</span>" +
        "<span>" + phone.gmail + "</span>";
      row.addEventListener("click", () => {
        masterState.inspectedPhone = phone;
        renderMasterIdentityStrip();
        renderMiniPhones(false);
      });
      list.append(row);
    });

    const homeBtn = document.createElement("button");
    homeBtn.type = "button";
    homeBtn.className = "master-app-home-btn";
    homeBtn.textContent = "← Master Home OS";
    homeBtn.addEventListener("click", showHomeScreen);

    wrap.append(list, homeBtn);
    viewport.append(wrap);
    broadcastTo50Phones(true);
  }

  function loadTargetUrl(rawValue) {
    const raw = (rawValue || "").trim();
    if (!raw) {
      showHomeScreen();
      return;
    }

    // 1. Check YouTube link
    const ytId = extractYoutubeId(raw);
    if (ytId) {
      playYoutubeVideo(ytId);
      return;
    }

    // 2. Check Google Play Store link
    const pkg = extractPlayStorePkg(raw);
    if (pkg) {
      openStorePreview(resolvePlayStoreEntry(pkg));
      return;
    }

    // 3. Match installed or catalog game/app by name or package
    const qLower = raw.toLowerCase();
    const matchInstalled = installedApps.find(
      a => a.name.toLowerCase() === qLower || a.pkg.toLowerCase() === qLower
    );
    if (matchInstalled) {
      openInstalledItem(matchInstalled);
      return;
    }
    const matchCat = catalog.find(
      a => a.name.toLowerCase().includes(qLower) || a.pkg.toLowerCase() === qLower
    );
    if (matchCat) {
      openStorePreview(matchCat);
      return;
    }

    // 4. Generic URL or same-site preview
    stopMediaAndGames();
    let fullUrl = raw;
    let isSearch = false;
    if (!/^https?:\/\//i.test(fullUrl) && !fullUrl.startsWith("/")) {
      if (fullUrl.includes(".") && !fullUrl.includes(" ")) {
        fullUrl = "https://" + fullUrl;
      } else {
        isSearch = true;
        fullUrl = "https://www.google.com/search?q=" + encodeURIComponent(raw);
      }
    }

    let parsed;
    try {
      parsed = new URL(fullUrl, location.origin);
    } catch (_) {
      return;
    }

    masterState.mode = "url";
    masterState.urlData = {
      href: parsed.href,
      host: parsed.hostname,
      label: isSearch ? raw : parsed.hostname
    };
    masterState.activity = "Link: " + masterState.urlData.label;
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
    sub.textContent = "Mirrored across Master + 50 Synced Phones";
    meta.append(h2, sub);
    top.append(ico, meta);

    const desc = document.createElement("p");
    desc.className = "master-app-desc";
    desc.textContent = "Target URL: " + parsed.href;

    const actions = document.createElement("div");
    actions.className = "master-app-actions";
    const go = document.createElement("a");
    go.className = "master-app-btn";
    go.href = parsed.href;
    go.target = "_blank";
    go.rel = "noopener noreferrer";
    go.textContent = "Open Target Link ↗";

    const homeBtn = document.createElement("button");
    homeBtn.type = "button";
    homeBtn.className = "master-app-home-btn";
    homeBtn.textContent = "← Master Home OS";
    homeBtn.addEventListener("click", showHomeScreen);

    actions.append(go, homeBtn);
    card.append(top, desc, actions);
    viewport.append(card);
    broadcastTo50Phones(true);
  }

  function buildIdenticalMirroredScreen(nowTime) {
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

    if (masterState.mode === "youtube" && masterState.ytVideoId) {
      const thumb = document.createElement("img");
      thumb.className = "mini-yt-thumb";
      thumb.alt = "Synced YouTube video";
      thumb.src = "https://i.ytimg.com/vi/" + encodeURIComponent(masterState.ytVideoId) + "/mqdefault.jpg";
      const nm = document.createElement("span");
      nm.className = "mini-app-name";
      nm.textContent = "▶ YouTube Live";
      const cat = document.createElement("span");
      cat.className = "mini-app-cat";
      cat.textContent = masterState.ytVideoId;
      center.append(thumb, nm, cat);
    } else if (masterState.mode === "downloading" && masterState.activeApp) {
      const ico = document.createElement("span");
      ico.className = "mini-app-ico";
      ico.append(makeAppIcon(masterState.activeApp.domain, masterState.activeApp.name));
      const nm = document.createElement("span");
      nm.className = "mini-app-name";
      nm.textContent = masterState.activeApp.name;
      const cat = document.createElement("span");
      cat.className = "mini-app-cat mini-dl-pct";
      cat.textContent = masterState.downloadProgress + "%";
      center.append(ico, nm, cat);
    } else if (masterState.mode === "game" && masterState.activeApp) {
      const ico = document.createElement("span");
      ico.className = "mini-app-ico";
      ico.append(makeAppIcon(masterState.activeApp.domain, masterState.activeApp.name));
      const nm = document.createElement("span");
      nm.className = "mini-app-name";
      nm.textContent = masterState.activeApp.name;
      const cat = document.createElement("span");
      cat.className = "mini-app-cat mini-live-stat";
      cat.textContent = "🎮 " + masterState.gameScore + " PTS";
      center.append(ico, nm, cat);
    } else if (masterState.mode === "store" && masterState.activeApp) {
      const ico = document.createElement("span");
      ico.className = "mini-app-ico";
      ico.append(makeAppIcon(masterState.activeApp.domain, masterState.activeApp.name));
      const nm = document.createElement("span");
      nm.className = "mini-app-name";
      nm.textContent = masterState.activeApp.name;
      const cat = document.createElement("span");
      cat.className = "mini-app-cat";
      cat.textContent = isAppInstalled(masterState.activeApp.pkg) ? "INSTALLED ✓" : "PLAY STORE";
      center.append(ico, nm, cat);
    } else if (masterState.mode === "manage") {
      const nm = document.createElement("span");
      nm.className = "mini-app-name";
      nm.textContent = "App Manager";
      const cat = document.createElement("span");
      cat.className = "mini-app-cat";
      cat.textContent = installedApps.length + " APPS SAVED";
      center.append(nm, cat);
    } else if (masterState.mode === "devices") {
      const nm = document.createElement("span");
      nm.className = "mini-app-name";
      nm.textContent = "51 Device IDs";
      const cat = document.createElement("span");
      cat.className = "mini-app-cat";
      cat.textContent = "MASTER CONTROL";
      center.append(nm, cat);
    } else if (masterState.mode === "url" && masterState.urlData) {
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
    } else {
      // Exact identical Home OS UI on all 50 small mobiles matching Master Mobile
      const miniClock = document.createElement("div");
      miniClock.className = "mini-home-clock mini-clock-val";
      miniClock.textContent = nowTime;

      const miniIcons = document.createElement("div");
      miniIcons.className = "mini-home-app-grid";
      installedApps.slice(0, 4).forEach(app => {
        const dot = document.createElement("span");
        dot.className = "mini-home-dot";
        dot.append(makeAppIcon(app.domain, app.name));
        miniIcons.append(dot);
      });

      const cat = document.createElement("span");
      cat.className = "mini-app-cat";
      cat.textContent = "MASTER HOME OS";
      center.append(miniClock, miniIcons, cat);
    }

    const sNav = document.createElement("div");
    sNav.className = "mini-screen-nav";
    sNav.innerHTML = "<span>□</span><span>○</span><span>◁</span>";

    scr.append(sTop, center, sNav);
    return scr;
  }

  function renderMiniPhones(pulse) {
    const q = searchInput ? searchInput.value.trim().toLowerCase() : "";
    const filtered = syncedPhones.filter(
      p =>
        !q ||
        (p.deviceNumber + " " + p.imei + " " + p.ip + " " + p.gmail).toLowerCase().includes(q)
    );

    grid.innerHTML = "";
    if (countEl) countEl.textContent = filtered.length + " Synced Mobiles (of 50)";
    if (emptyEl) emptyEl.hidden = filtered.length > 0;

    const frag = document.createDocumentFragment();
    const nowTime = formatTime();

    filtered.forEach(phone => {
      const btn = document.createElement("button");
      btn.type = "button";
      const isInspected = masterState.inspectedPhone && masterState.inspectedPhone.id === phone.id;
      btn.className =
        "mini-phone-btn" +
        (isInspected ? " active" : "") +
        (pulse ? " sync-flash" : "");
      btn.title =
        phone.deviceNumber +
        " | IMEI: " + phone.imei +
        " | IP: " + phone.ip +
        " | Gmail: " + phone.gmail;

      const bezelTop = document.createElement("div");
      bezelTop.className = "mini-phone-bezel-top";
      const numTag = document.createElement("span");
      numTag.className = "mini-device-num";
      numTag.textContent = phone.deviceNumber;
      const notch = document.createElement("span");
      notch.className = "mini-phone-notch";
      bezelTop.append(numTag, notch);

      const scr = buildIdenticalMirroredScreen(nowTime);

      const idBox = document.createElement("div");
      idBox.className = "mini-device-id";
      const lineImei = document.createElement("span");
      lineImei.textContent = "IMEI:" + phone.imei;
      const lineIp = document.createElement("span");
      lineIp.textContent = "IP:" + phone.ip;
      const lineGmail = document.createElement("span");
      lineGmail.className = "mini-device-gmail";
      lineGmail.textContent = phone.gmail;
      idBox.append(lineImei, lineIp, lineGmail);

      btn.append(bezelTop, scr, idBox);
      btn.addEventListener("click", () => {
        masterState.inspectedPhone =
          masterState.inspectedPhone && masterState.inspectedPhone.id === phone.id ? null : phone;
        renderMasterIdentityStrip();
        renderMiniPhones(false);
      });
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

  if (btnSampleYt) {
    btnSampleYt.addEventListener("click", () => {
      const sampleUrl = "https://www.youtube.com/watch?v=jfKfPfyJRdk";
      if (urlInput) urlInput.value = sampleUrl;
      loadTargetUrl(sampleUrl);
    });
  }

  if (btnSampleGame) {
    btnSampleGame.addEventListener("click", () => {
      const samplePlay = "https://play.google.com/store/apps/details?id=com.gameloft.android.ANMP.GloftA9HM";
      if (urlInput) urlInput.value = samplePlay;
      loadTargetUrl(samplePlay);
    });
  }

  if (btnManageApps) {
    btnManageApps.addEventListener("click", showManageApps);
  }

  if (searchInput) searchInput.addEventListener("input", () => renderMiniPhones(false));
  if (btnCircle) btnCircle.addEventListener("click", showHomeScreen);
  if (btnBack) btnBack.addEventListener("click", showHomeScreen);
  if (btnSquare) {
    btnSquare.addEventListener("click", () => {
      if (masterState.mode === "devices") showHomeScreen();
      else showDevicesMatrix();
    });
  }

  showHomeScreen();
  setInterval(updateClocks, 30000);
})();
